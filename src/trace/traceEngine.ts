import { Point, TraceCharacter, sampleStrokeCheckpoints } from './characters';

export interface StrokeProgress {
  checkpoints: Point[];
  filled: boolean[];
  complete: boolean;
}

export interface TraceState {
  character: TraceCharacter;
  strokes: StrokeProgress[];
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

export function createTraceState(character: TraceCharacter): TraceState {
  const strokes: StrokeProgress[] = character.strokes.map((stroke) => {
    const checkpoints = sampleStrokeCheckpoints(stroke);
    return {
      checkpoints,
      filled: new Array<boolean>(checkpoints.length).fill(false),
      complete: false,
    };
  });

  return {
    character,
    strokes,
    complete: false,
  };
}

export function applyTracePoint(
  state: TraceState,
  x: number,
  y: number,
  hitRadius: number,
): TraceUpdateResult {
  if (state.complete) {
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

  const nextStrokes = state.strokes.map((stroke) => {
    if (stroke.complete) return stroke;

    let strokeChanged = false;
    let nextFilled: boolean[] | null = null;

    for (let i = 0; i < stroke.checkpoints.length; i++) {
      const pt = stroke.checkpoints[i];
      const dx = pt.x - x;
      const dy = pt.y - y;
      if (dx * dx + dy * dy <= rSq) {
        hitAny = true;
        if (!stroke.filled[i]) {
          if (!nextFilled) nextFilled = [...stroke.filled];
          nextFilled[i] = true;
          newlyFilledCount += 1;
          strokeChanged = true;
        }
      }
    }

    if (!strokeChanged || !nextFilled) return stroke;

    const filledCount = nextFilled.filter(Boolean).length;
    const ratio = stroke.checkpoints.length > 0 ? filledCount / stroke.checkpoints.length : 1;

    if (ratio >= STROKE_COMPLETION_THRESHOLD) {
      justCompletedStroke = true;
      return {
        checkpoints: stroke.checkpoints,
        filled: new Array<boolean>(stroke.checkpoints.length).fill(true),
        complete: true,
      };
    }

    return {
      checkpoints: stroke.checkpoints,
      filled: nextFilled,
      complete: false,
    };
  });

  if (newlyFilledCount === 0) {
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
      complete: allComplete,
    },
    hitAny,
    newlyFilledCount,
    justCompletedStroke,
    justCompletedCharacter: allComplete && !state.complete,
  };
}

export function getActiveGuideStrokeIndex(state: TraceState): number {
  return state.strokes.findIndex((s) => !s.complete);
}
