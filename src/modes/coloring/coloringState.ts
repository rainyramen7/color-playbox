import { TODDLER_PALETTE, pickNextBrightColor } from '../../palette';
import type { ColoringScene } from './scenes';

export const RAINBOW_SWATCH_ID = 'rainbow';

export type FillMap = Record<string, string>;

export function createFillMap(): FillMap {
  return {};
}

export function resolveSwatchHex(
  selectedId: string,
  lastRainbowHex?: string,
  rng: () => number = Math.random,
): { hex: string; nextRainbowHex?: string } {
  if (selectedId === RAINBOW_SWATCH_ID) {
    const picked = pickNextBrightColor(lastRainbowHex, rng);
    return { hex: picked.hex, nextRainbowHex: picked.hex };
  }

  const found = TODDLER_PALETTE.find((c) => c.id === selectedId) ?? TODDLER_PALETTE[0];
  return { hex: found.hex, nextRainbowHex: lastRainbowHex };
}

export function applyRegionFill(fills: FillMap, regionId: string, hex: string): FillMap {
  if (fills[regionId] === hex) return fills;
  return { ...fills, [regionId]: hex };
}

export function isSceneComplete(scene: ColoringScene, fills: FillMap): boolean {
  return scene.regions.every((r) => Boolean(fills[r.id]));
}
