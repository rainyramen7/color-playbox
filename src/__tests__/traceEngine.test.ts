import { describe, it, expect } from 'vitest';
import {
  ABC_CHARACTERS,
  NUMBER_CHARACTERS,
  getCharactersForDeck,
  sampleStrokeCheckpoints,
} from '../trace/characters';
import {
  STROKE_COMPLETION_THRESHOLD,
  createTraceState,
  applyTracePoint,
  applyTracePoints,
  getActiveGuideStrokeIndex,
  getStrokeArcLength,
  getGuideDotPosition,
} from '../trace/traceEngine';

describe('trace character definitions', () => {
  it('defines uppercase A-Z (26) and numbers 1-10 (10) with bounded valid strokes', () => {
    expect(ABC_CHARACTERS).toHaveLength(26);
    expect(ABC_CHARACTERS.map((c) => c.label).join('')).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
    expect(NUMBER_CHARACTERS).toHaveLength(10);
    expect(NUMBER_CHARACTERS.map((c) => c.label)).toEqual([
      '1', '2', '3', '4', '5', '6', '7', '8', '9', '10',
    ]);
    expect(getCharactersForDeck('abc')).toBe(ABC_CHARACTERS);
    expect(getCharactersForDeck('123')).toBe(NUMBER_CHARACTERS);

    for (const ch of [...ABC_CHARACTERS, ...NUMBER_CHARACTERS]) {
      expect(ch.strokes.length).toBeGreaterThanOrEqual(1);
      for (const stroke of ch.strokes) {
        expect(stroke.length).toBeGreaterThanOrEqual(2);
        for (const pt of stroke) {
          expect(pt.x).toBeGreaterThanOrEqual(0.05);
          expect(pt.x).toBeLessThanOrEqual(0.95);
          expect(pt.y).toBeGreaterThanOrEqual(0.05);
          expect(pt.y).toBeLessThanOrEqual(0.95);
        }
        expect(sampleStrokeCheckpoints(stroke).length).toBeGreaterThanOrEqual(2);
      }
    }
  });
});

describe('direction-agnostic traceEngine', () => {
  it('allows tracing I bottom-to-top (backwards) and completes cleanly', () => {
    const charI = ABC_CHARACTERS.find((c) => c.label === 'I')!;
    let state = createTraceState(charI);

    // Reverse every stroke's checkpoints and trace backwards
    for (const stroke of state.strokes) {
      const reversed = [...stroke.checkpoints].reverse();
      for (const pt of reversed) {
        const res = applyTracePoint(state, pt.x, pt.y, 0.08);
        state = res.state;
      }
    }

    expect(state.complete).toBe(true);
    expect(getActiveGuideStrokeIndex(state)).toBe(-1);
  });

  it('allows starting mid-stroke and tracing multi-stroke A out of order (2 -> 1 -> 0)', () => {
    const charA = ABC_CHARACTERS.find((c) => c.label === 'A')!;
    expect(charA.strokes.length).toBe(3);

    let state = createTraceState(charA);
    expect(getActiveGuideStrokeIndex(state)).toBe(0);

    // Start directly on stroke 2 (crossbar)
    for (const pt of state.strokes[2].checkpoints) {
      state = applyTracePoint(state, pt.x, pt.y, 0.06).state;
    }
    expect(state.strokes[2].complete).toBe(true);
    expect(state.strokes[0].complete).toBe(false);
    expect(getActiveGuideStrokeIndex(state)).toBe(0);

    // Next complete stroke 1 in reverse
    for (const pt of [...state.strokes[1].checkpoints].reverse()) {
      state = applyTracePoint(state, pt.x, pt.y, 0.06).state;
    }
    expect(state.strokes[1].complete).toBe(true);
    expect(state.complete).toBe(false);

    // Finally complete stroke 0
    for (const pt of state.strokes[0].checkpoints) {
      state = applyTracePoint(state, pt.x, pt.y, 0.06).state;
    }
    expect(state.complete).toBe(true);
    expect(getActiveGuideStrokeIndex(state)).toBe(-1);
  });

  it('snaps a stroke to 100% filled once coverage reaches STROKE_COMPLETION_THRESHOLD (0.85)', () => {
    const charI = ABC_CHARACTERS.find((c) => c.label === 'I')!;
    let state = createTraceState(charI);
    const checkpoints = state.strokes[0].checkpoints;
    const targetCount = Math.ceil(checkpoints.length * STROKE_COMPLETION_THRESHOLD);

    let lastRes = applyTracePoint(state, -1, -1, 0.05);
    for (let i = 0; i < targetCount; i++) {
      lastRes = applyTracePoint(state, checkpoints[i].x, checkpoints[i].y, 0.03);
      state = lastRes.state;
    }

    expect(state.strokes[0].complete).toBe(true);
    expect(state.strokes[0].filled.every(Boolean)).toBe(true);
  });

  it('ignores off-track touches without resetting previously filled checkpoints', () => {
    const charL = ABC_CHARACTERS.find((c) => c.label === 'L')!;
    let state = createTraceState(charL);
    const firstPt = state.strokes[0].checkpoints[0];

    const hitRes = applyTracePoint(state, firstPt.x, firstPt.y, 0.08);
    expect(hitRes.hitAny).toBe(true);
    expect(hitRes.newlyFilledCount).toBeGreaterThan(0);
    state = hitRes.state;
    const filledBefore = state.strokes[0].filled.filter(Boolean).length;

    const missRes = applyTracePoint(state, 0.99, 0.01, 0.04);
    expect(missRes.hitAny).toBe(false);
    expect(missRes.newlyFilledCount).toBe(0);
    expect(missRes.state.strokes[0].filled.filter(Boolean).length).toBe(filledBefore);
  });

  it('joins number 8 loops seamlessly at the waist without bisecting the top loop', () => {
    const char8 = NUMBER_CHARACTERS.find((c) => c.label === '8')!;
    const pts = char8.strokes[0];
    let maxStep = 0;
    for (let i = 1; i < pts.length; i++) {
      const step = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      if (step > maxStep) maxStep = step;
    }
    expect(maxStep).toBeLessThan(0.12);
  });

  it('moves the guide dot at a calm constant arc-length speed proportional to stroke length', () => {
    const charI = ABC_CHARACTERS.find((c) => c.label === 'I')!;
    const charW = ABC_CHARACTERS.find((c) => c.label === 'W')!;
    const stateI = createTraceState(charI);
    const stateW = createTraceState(charW);

    const shortStroke = stateI.strokes[1].checkpoints; // short top bar (~0.36)
    const longStroke = stateW.strokes[0].checkpoints;  // long W zig-zag (~2.4+)
    expect(getStrokeArcLength(longStroke)).toBeGreaterThan(getStrokeArcLength(shortStroke) * 3);

    // At 1200ms (just past start pause), the long W stroke should NOT be near the end yet
    const wEarly = getGuideDotPosition(longStroke, 1200);
    expect(wEarly.progress).toBeGreaterThan(0);
    expect(wEarly.progress).toBeLessThan(0.25);

    // During start pause (e.g. 200ms), dot rests cleanly at start point
    const wStart = getGuideDotPosition(longStroke, 200);
    expect(wStart.progress).toBe(0);
    expect(wStart.point).toEqual(longStroke[0]);

    // Check constant-ish speed: displacement over 500ms in the middle of W stays calm (<= 0.22 units)
    const p1 = getGuideDotPosition(longStroke, 2000).point;
    const p2 = getGuideDotPosition(longStroke, 2500).point;
    expect(Math.hypot(p2.x - p1.x, p2.y - p1.y)).toBeLessThan(0.22);
  });

  it('batches multiple trace points in applyTracePoints cleanly without extra mutation on misses', () => {
    const charI = ABC_CHARACTERS.find((c) => c.label === 'I')!;
    const initial = createTraceState(charI);

    const miss = applyTracePoints(initial, [{ x: 0.99, y: 0.99 }, { x: 0.01, y: 0.01 }], 0.03);
    expect(miss.state).toBe(initial);
    expect(miss.hitAny).toBe(false);

    const hit = applyTracePoints(initial, initial.strokes[0].checkpoints, 0.08);
    expect(hit.state.strokes[0].complete).toBe(true);
    expect(hit.newlyFilledCount).toBeGreaterThan(0);
  });
});
