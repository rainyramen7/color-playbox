import { createElement } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TODDLER_PALETTE } from '../palette';
import { COLORING_SCENES, type ColoringRegion } from '../modes/coloring/scenes';
import {
  RAINBOW_SWATCH_ID,
  createFillMap,
  resolveSwatchHex,
  applyRegionFill,
  isSceneComplete,
} from '../modes/coloring/coloringState';
import { ColoringMode } from '../modes/ColoringMode';

const EXTRA_ANIMAL_IDS = [
  'panda',
  'lion',
  'cardinal',
  'seal',
  'elephant',
  'penguin',
] as const;

type Point = [number, number];

function pointInPolygon(x: number, y: number, poly: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function samplePathToPolygon(d: string): Point[] {
  const tokens = d.match(/[a-zA-Z]|-?\d*\.?\d+/g) ?? [];
  const pts: Point[] = [];
  let i = 0;
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  let cmd = '';

  const nextNum = () => Number(tokens[i++]);

  while (i < tokens.length) {
    if (/^[a-zA-Z]$/.test(tokens[i])) {
      cmd = tokens[i++];
    }
    if (cmd === 'M') {
      cx = nextNum();
      cy = nextNum();
      sx = cx;
      sy = cy;
      pts.push([cx, cy]);
      cmd = 'L';
    } else if (cmd === 'L') {
      cx = nextNum();
      cy = nextNum();
      pts.push([cx, cy]);
    } else if (cmd === 'H') {
      cx = nextNum();
      pts.push([cx, cy]);
    } else if (cmd === 'V') {
      cy = nextNum();
      pts.push([cx, cy]);
    } else if (cmd === 'Q') {
      const x1 = nextNum();
      const y1 = nextNum();
      const x2 = nextNum();
      const y2 = nextNum();
      const steps = 16;
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const mt = 1 - t;
        pts.push([
          mt * mt * cx + 2 * mt * t * x1 + t * t * x2,
          mt * mt * cy + 2 * mt * t * y1 + t * t * y2,
        ]);
      }
      cx = x2;
      cy = y2;
    } else if (cmd === 'C') {
      const x1 = nextNum();
      const y1 = nextNum();
      const x2 = nextNum();
      const y2 = nextNum();
      const x3 = nextNum();
      const y3 = nextNum();
      const steps = 16;
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const mt = 1 - t;
        pts.push([
          mt * mt * mt * cx + 3 * mt * mt * t * x1 + 3 * mt * t * t * x2 + t * t * t * x3,
          mt * mt * mt * cy + 3 * mt * mt * t * y1 + 3 * mt * t * t * y2 + t * t * t * y3,
        ]);
      }
      cx = x3;
      cy = y3;
    } else if (cmd === 'Z' || cmd === 'z') {
      cx = sx;
      cy = sy;
      pts.push([cx, cy]);
      cmd = '';
    } else {
      throw new Error(`Unsupported SVG path command "${cmd}" in occlusion check`);
    }
  }
  return pts;
}

function buildRegionHitTester(region: ColoringRegion): (x: number, y: number) => boolean {
  if (region.tag === 'circle') {
    const cx = Number(region.attrs.cx);
    const cy = Number(region.attrs.cy);
    const r = Number(region.attrs.r);
    const r2 = r * r;
    return (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r2;
  }
  if (region.tag === 'ellipse') {
    const cx = Number(region.attrs.cx);
    const cy = Number(region.attrs.cy);
    const rx = Number(region.attrs.rx);
    const ry = Number(region.attrs.ry);
    return (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  }
  if (region.tag === 'rect') {
    const rx0 = Number(region.attrs.x);
    const ry0 = Number(region.attrs.y);
    const w = Number(region.attrs.width);
    const h = Number(region.attrs.height);
    return (x, y) => x >= rx0 && x <= rx0 + w && y >= ry0 && y <= ry0 + h;
  }
  if (region.tag === 'polygon') {
    const poly: Point[] = String(region.attrs.points)
      .trim()
      .split(/\s+/)
      .map((pair) => pair.split(',').map(Number) as Point);
    return (x, y) => pointInPolygon(x, y, poly);
  }
  const poly = samplePathToPolygon(String(region.attrs.d));
  return (x, y) => pointInPolygon(x, y, poly);
}

describe('coloring scenes and state', () => {
  it('provides all 18 chunky toddler scenes including the 6 animal scenes with unique region IDs', () => {
    expect(COLORING_SCENES).toHaveLength(18);
    expect(COLORING_SCENES[0].id).toBe('rainbow');
    const ids = COLORING_SCENES.map((s) => s.id);
    expect(new Set(ids).size).toBe(18);

    for (const animalId of EXTRA_ANIMAL_IDS) {
      expect(ids).toContain(animalId);
    }

    for (const scene of COLORING_SCENES) {
      expect(scene.viewBox).toBe('0 0 600 480');
      expect(scene.regions.length).toBeGreaterThanOrEqual(4);
      const regionIds = scene.regions.map((r) => r.id);
      expect(new Set(regionIds).size).toBe(scene.regions.length);
    }
  });

  it('ensures every region in all 6 animal scenes is chunky, simple (<= 8 regions), and non-occluded', () => {
    const step = 4;
    const cellArea = step * step;

    for (const sceneId of EXTRA_ANIMAL_IDS) {
      const scene = COLORING_SCENES.find((s) => s.id === sceneId);
      expect(scene, `missing scene ${sceneId}`).toBeDefined();
      if (!scene) continue;
      expect(scene.regions.length).toBeLessThanOrEqual(8);

      const testers = scene.regions.map((r) => ({ id: r.id, test: buildRegionHitTester(r) }));
      const exposedCounts = new Map<string, number>(scene.regions.map((r) => [r.id, 0]));

      for (let y = step / 2; y < 480; y += step) {
        for (let x = step / 2; x < 600; x += step) {
          // SVG paints later regions on top of earlier ones, so scan from last to first
          for (let k = testers.length - 1; k >= 0; k--) {
            if (testers[k].test(x, y)) {
              const id = testers[k].id;
              exposedCounts.set(id, (exposedCounts.get(id) ?? 0) + 1);
              break;
            }
          }
        }
      }

      for (const region of scene.regions) {
        const exposedArea = (exposedCounts.get(region.id) ?? 0) * cellArea;
        expect(
          exposedArea,
          `scene "${sceneId}" region "${region.id}" should not be occluded and must have a huge toddler-friendly area`,
        ).toBeGreaterThanOrEqual(1800);
      }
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

  it('recovers cleanly when a drag ends outside the coloring svg', () => {
    render(createElement(ColoringMode));
    const svg = screen.getByTestId('coloring-svg');
    const firstScene = COLORING_SCENES[0];
    const r0 = svg.querySelector(`[data-region-id="${firstScene.regions[0].id}"]`) as SVGElement;
    const r1 = svg.querySelector(`[data-region-id="${firstScene.regions[1].id}"]`) as SVGElement;

    // Start dragging inside svg, then release outside svg on window
    fireEvent.pointerDown(r0, { pointerId: 1, clientX: 100, clientY: 100 });
    fireEvent.pointerUp(window, { pointerId: 1, clientX: 5, clientY: 5 });

    // Next tap on another region must still paint
    fireEvent.pointerDown(r1, { pointerId: 2, clientX: 140, clientY: 140 });
    expect(r1.getAttribute('fill')).toBe(TODDLER_PALETTE[0].hex);
  });

  it('keeps Cute Dinosaur plate-1 exposed outside dino-head so the scene is completable', () => {
    const dino = COLORING_SCENES.find((s) => s.id === 'dinosaur')!;
    const plate1 = dino.regions.find((r) => r.id === 'plate-1')!;
    const head = dino.regions.find((r) => r.id === 'dino-head')!;
    const cx = Number(head.attrs.cx);
    const cy = Number(head.attrs.cy);
    const rx = Number(head.attrs.rx);
    const ry = Number(head.attrs.ry);
    const points = String(plate1.attrs.points)
      .trim()
      .split(/\s+/)
      .map((pair) => pair.split(',').map(Number));

    const maxNormDist = Math.max(
      ...points.map(([x, y]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2),
    );
    expect(maxNormDist).toBeGreaterThan(1.05);
  });
});
