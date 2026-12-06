import { Point, TraceCharacter, sampleStrokeCheckpoints } from './characters';

export interface StrokeProgress {
  checkpoints: Point[];
  filled: boolean[];
  filledCount: number;
  complete: boolean;
}

export interface TraceState {
  character: TraceCharacter;
  strokes: StrokeProgress[];
  totalFilledCount: number;
  complete: boolean;
}

export interface TraceUpdateResult {
  state: TraceState;
  hitAny: boolean;
  newlyFilledCount: number;
  justCompletedStroke: boolean;
  justCompletedCharacter: boolean;
}

export const STROKE_COMPLETION_THRESHOLD = 0.85;
export const GUIDE_DOT_SPEED = 0.3; // normalized board units per second
export const GUIDE_DOT_START_PAUSE_MS = 550;
export const GUIDE_DOT_END_PAUSE_MS = 450;

export function createTraceState(character: TraceCharacter): TraceState {
  const strokes: StrokeProgress[] = character.strokes.map((stroke) => {
    const checkpoints = sampleStrokeCheckpoints(stroke);
    return {
      checkpoints,
      filled: new Array<boolean>(checkpoints.length).fill(false),
      filledCount: 0,
      complete: false,
    };
  });

  return {
    character,
    strokes,
    totalFilledCount: 0,
    complete: false,
  };
}

export function applyTracePoints(
  state: TraceState,
  points: readonly Point[],
  hitRadius: number,
): TraceUpdateResult {
  if (state.complete || points.length === 0) {
    return {
      state,
      hitAny: false,
      newlyFilledCount: 0,
      justCompletedStroke: false,
      justCompletedCharacter: false,
    };
  }

  const rSq = hitRadius * hitRadius;
  let hitAny = false;
  let newlyFilledCount = 0;
  let justCompletedStroke = false;
  let nextStrokes: StrokeProgress[] | null = null;
  let totalFilledCount = state.totalFilledCount;

  for (let sIdx = 0; sIdx < state.strokes.length; sIdx++) {
    const stroke = state.strokes[sIdx];
    if (stroke.complete) continue;

    let nextFilled: boolean[] | null = null;
    let strokeFilledCount = stroke.filledCount;
    const pts = stroke.checkpoints;

    for (let pIdx = 0; pIdx < points.length; pIdx++) {
      const px = points[pIdx].x;
      const py = points[pIdx].y;

      for (let i = 0; i < pts.length; i++) {
        const dx = pts[i].x - px;
        const dy = pts[i].y - py;
        if (dx * dx + dy * dy <= rSq) {
          hitAny = true;
          const alreadyFilled = nextFilled ? nextFilled[i] : stroke.filled[i];
          if (!alreadyFilled) {
            if (!nextFilled) nextFilled = [...stroke.filled];
            nextFilled[i] = true;
            strokeFilledCount += 1;
            newlyFilledCount += 1;
          }
        }
      }
    }

    if (!nextFilled) continue;

    if (!nextStrokes) {
      nextStrokes = [...state.strokes];
    }

    const ratio = pts.length > 0 ? strokeFilledCount / pts.length : 1;
    if (ratio >= STROKE_COMPLETION_THRESHOLD) {
      justCompletedStroke = true;
      totalFilledCount += pts.length - stroke.filledCount;
      nextStrokes[sIdx] = {
        checkpoints: pts,
        filled: new Array<boolean>(pts.length).fill(true),
        filledCount: pts.length,
        complete: true,
      };
    } else {
      totalFilledCount += strokeFilledCount - stroke.filledCount;
      nextStrokes[sIdx] = {
        checkpoints: pts,
        filled: nextFilled,
        filledCount: strokeFilledCount,
        complete: false,
      };
    }
  }

  if (!nextStrokes) {
    return {
      state,
      hitAny,
      newlyFilledCount: 0,
      justCompletedStroke: false,
      justCompletedCharacter: false,
    };
  }

  const allComplete = nextStrokes.every((s) => s.complete);
  return {
    state: {
      character: state.character,
      strokes: nextStrokes,
      totalFilledCount,
      complete: allComplete,
    },
    hitAny,
    newlyFilledCount,
    justCompletedStroke,
    justCompletedCharacter: allComplete && !state.complete,
  };
}

export function applyTracePoint(
  state: TraceState,
  x: number,
  y: number,
  hitRadius: number,
): TraceUpdateResult {
  return applyTracePoints(state, [{ x, y }], hitRadius);
}

export function getActiveGuideStrokeIndex(state: TraceState): number {
  return state.strokes.findIndex((s) => !s.complete);
}

export function getStrokeArcLength(checkpoints: readonly Point[]): number {
  let len = 0;
  for (let i = 1; i < checkpoints.length; i++) {
    len += Math.hypot(
      checkpoints[i].x - checkpoints[i - 1].x,
      checkpoints[i].y - checkpoints[i - 1].y,
    );
  }
  return len;
}

export function getGuideDotPosition(
  checkpoints: readonly Point[],
  elapsedMs: number,
  speedPerSec = GUIDE_DOT_SPEED,
  startPauseMs = GUIDE_DOT_START_PAUSE_MS,
  endPauseMs = GUIDE_DOT_END_PAUSE_MS,
): { point: Point; progress: number } {
  if (checkpoints.length === 0) {
    return { point: { x: 0.5, y: 0.5 }, progress: 0 };
  }
  if (checkpoints.length === 1) {
    return { point: checkpoints[0], progress: 0 };
  }

  const cumulative = new Float64Array(checkpoints.length);
  let totalLen = 0;
  for (let i = 1; i < checkpoints.length; i++) {
    totalLen += Math.hypot(
      checkpoints[i].x - checkpoints[i - 1].x,
      checkpoints[i].y - checkpoints[i - 1].y,
    );
    cumulative[i] = totalLen;
  }

  if (totalLen < 1e-6) {
    return { point: checkpoints[0], progress: 0 };
  }

  const travelMs = Math.max(1100, (totalLen / speedPerSec) * 1000);
  const cycleMs = startPauseMs + travelMs + endPauseMs;
  const tCycle = ((elapsedMs % cycleMs) + cycleMs) % cycleMs;

  if (tCycle <= startPauseMs) {
    return { point: checkpoints[0], progress: 0 };
  }
  if (tCycle >= startPauseMs + travelMs) {
    return { point: checkpoints[checkpoints.length - 1], progress: 1 };
  }

  const u = (tCycle - startPauseMs) / travelMs;
  // Gentle 25% smoothstep blend: soft start/stop while staying almost constant speed throughout
  const smoothstep = u * u * (3 - 2 * u);
  const eased = 0.75 * u + 0.25 * smoothstep;
  const targetDist = eased * totalLen;

  let idx = 1;
  while (idx < cumulative.length - 1 && cumulative[idx] < targetDist) {
    idx += 1;
  }

  const segStartDist = cumulative[idx - 1];
  const segLen = cumulative[idx] - segStartDist;
  const frac = segLen > 1e-6 ? (targetDist - segStartDist) / segLen : 0;
  const a = checkpoints[idx - 1];
  const b = checkpoints[idx];

  return {
    point: {
      x: a.x + (b.x - a.x) * frac,
      y: a.y + (b.y - a.y) * frac,
    },
    progress: eased,
  };
}
