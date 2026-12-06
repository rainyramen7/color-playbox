import { describe, it, expect } from 'vitest';
import { TODDLER_PALETTE, pickNextBrightColor } from '../palette';

describe('palette', () => {
  it('defines 10 distinct vivid colors', () => {
    expect(TODDLER_PALETTE).toHaveLength(10);
    expect(new Set(TODDLER_PALETTE.map((c) => c.hex)).size).toBe(10);
  });

  it('never repeats previousHex even if rng picks index 0', () => {
    for (const prev of TODDLER_PALETTE) {
      const next = pickNextBrightColor(prev.hex, () => 0);
      expect(next.hex).not.toBe(prev.hex);
    }
  });
});
