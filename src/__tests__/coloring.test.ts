import { createElement } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TODDLER_PALETTE } from '../palette';
import { COLORING_SCENES } from '../modes/coloring/scenes';
import {
  RAINBOW_SWATCH_ID,
  createFillMap,
  resolveSwatchHex,
  applyRegionFill,
  isSceneComplete,
} from '../modes/coloring/coloringState';
import { ColoringMode } from '../modes/ColoringMode';

describe('coloring scenes and state', () => {
  it('provides all 12 chunky toddler scenes with unique region IDs', () => {
    expect(COLORING_SCENES).toHaveLength(12);
    const ids = COLORING_SCENES.map((s) => s.id);
    expect(new Set(ids).size).toBe(12);

    for (const scene of COLORING_SCENES) {
      expect(scene.regions.length).toBeGreaterThanOrEqual(4);
      const regionIds = scene.regions.map((r) => r.id);
      expect(new Set(regionIds).size).toBe(scene.regions.length);
    }
  });

  it('tracks region fills and reports complete only when every region is filled', () => {
    const scene = COLORING_SCENES[0];
    let fills = createFillMap();
    expect(isSceneComplete(scene, fills)).toBe(false);

    for (let i = 0; i < scene.regions.length - 1; i++) {
      fills = applyRegionFill(fills, scene.regions[i].id, TODDLER_PALETTE[0].hex);
      expect(isSceneComplete(scene, fills)).toBe(false);
    }

    const lastRegion = scene.regions[scene.regions.length - 1];
    fills = applyRegionFill(fills, lastRegion.id, TODDLER_PALETTE[1].hex);
    expect(isSceneComplete(scene, fills)).toBe(true);
  });

  it('resolves Rainbow Magic swatch to a vivid palette color without repeating previous', () => {
    const paletteHexes = new Set(TODDLER_PALETTE.map((c) => c.hex));
    for (const prev of TODDLER_PALETTE) {
      const { hex, nextRainbowHex } = resolveSwatchHex(RAINBOW_SWATCH_ID, prev.hex, () => 0);
      expect(paletteHexes.has(hex)).toBe(true);
      expect(hex).not.toBe(prev.hex);
      expect(nextRainbowHex).toBe(hex);
    }
  });
});

describe('ColoringMode UI', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('supports tap-to-fill, glide across regions/non-regions, celebration, re-coloring after completion, and reset', () => {
    render(createElement(ColoringMode));
    const svg = screen.getByTestId('coloring-svg');
    const firstScene = COLORING_SCENES[0];
    const regionEls = firstScene.regions.map(
      (r) => svg.querySelector(`[data-region-id="${r.id}"]`) as SVGElement,
    );
    expect(regionEls.every(Boolean)).toBe(true);

    // Tap first region with default active swatch
    fireEvent.pointerDown(regionEls[0], { pointerId: 1, clientX: 100, clientY: 100 });
    expect(regionEls[0].getAttribute('fill')).toBe(TODDLER_PALETTE[0].hex);

    // Glide over non-region (svg background) and then over remaining regions
    const origElementFromPoint = document.elementFromPoint;
    document.elementFromPoint = vi.fn().mockReturnValueOnce(svg);
    fireEvent.pointerMove(svg, { pointerId: 1, clientX: 5, clientY: 5 });

    for (let i = 1; i < regionEls.length; i++) {
      document.elementFromPoint = vi.fn().mockReturnValueOnce(regionEls[i]);
      fireEvent.pointerMove(svg, { pointerId: 1, clientX: 100 + i * 10, clientY: 120 });
    }
    fireEvent.pointerUp(svg, { pointerId: 1 });
    document.elementFromPoint = origElementFromPoint;

    // Celebration overlay appears once all regions are filled
    expect(screen.getByTestId('celebration-overlay')).toBeTruthy();

    // Select second color swatch and re-color region 0 even after completion
    const secondSwatchBtn = screen.getByRole('button', { name: TODDLER_PALETTE[1].name });
    fireEvent.click(secondSwatchBtn);
    fireEvent.pointerDown(regionEls[0], { pointerId: 2, clientX: 100, clientY: 100 });
    fireEvent.pointerUp(svg, { pointerId: 2 });
    expect(regionEls[0].getAttribute('fill')).toBe(TODDLER_PALETTE[1].hex);

    // Reset clears all regions back to white
    fireEvent.click(screen.getByRole('button', { name: 'Reset picture' }));
    for (const el of regionEls) {
      expect(el.getAttribute('fill')).toBe('#FFFFFF');
    }
  });
});
