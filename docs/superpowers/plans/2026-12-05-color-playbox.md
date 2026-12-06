# Color Playbox Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy **Color Playbox**, a muted, 100%-offline 3-mode toddler iPad PWA (Rainbow Trace `A–Z`/`1–10`, Simple Coloring Pictures, and Count & Color) to GitHub Pages at `/color-playbox/`.

**Architecture:** Lightweight Vite + TypeScript + React SPA with zero external runtime dependencies. Mode 1 renders wide-track, direction-agnostic finger tracing on a high-DPI HTML5 Canvas; Mode 2 renders 12 chunky inline SVG scenes with tap-to-fill and glide-to-color; Mode 3 pairs visual Pop & Count balloons with magnetic Color Bucket Sort; `vite-plugin-pwa` (Workbox) precaches every asset for indefinite Airplane-Mode use on an 8-inch iPad.

**Tech Stack:** Vite, React 19, TypeScript, Vitest, `@testing-library/react`, `vite-plugin-pwa`, GitHub Pages (`gh` CLI + GitHub Actions).

**Spec:** `docs/superpowers/specs/2026-12-05-color-playbox-design.md`

---

## Global Constraints

- **Target device:** 8-inch iPad (~1133×744 CSS px landscape / ~744×1133 portrait); landscape-first responsive layout adapting gracefully to portrait, safe-area aware (`env(safe-area-inset-*)`).
- **Muted throughout:** Zero audio elements, Web Audio API calls, or `speechSynthesis` anywhere in the codebase; 100% visual cues and celebrations.
- **Offline-first & zero external runtime assets:** No remote fonts (use `ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", sans-serif`), no remote images, no CDN scripts. All assets precached by Workbox.
- **GitHub Pages subpath:** Deployed at `/color-playbox/` — Vite `base`, manifest `start_url`, manifest `scope`, and icon URLs must all align to `/color-playbox/` so iPadOS standalone Home Screen launches never 404 offline.
- **iPad touch lockdown:** `touch-action: none`, `overscroll-behavior: none`, `user-select: none`, `-webkit-user-select: none`, `-webkit-touch-callout: none`, `position: fixed; inset: 0; overflow: hidden`, and active `pointerId` tracking on drag/trace interactions.
- **Toddler ergonomics:** Touch targets ≥ 64px, zero text instructions required, zero failure states or red-X indicators, zero personal data.

## Review Focus

1. **Multi-touch palm/bezel rest during tracing or dragging** — a secondary pointer touching the screen while a primary stroke/drag is active must be ignored and must not jump the stroke or reset state *(pinned in Tasks 3 & 5)*.
2. **Backwards, mid-stroke, and out-of-order letter tracing** — tracing `I` bottom-to-top, `O` backwards, or `A` crossbar-first must fill checkpoints cleanly and complete at ≥ 85% coverage *(pinned in Task 2)*.
3. **Rapid/impatient taps during balloon pops or celebrations** — tapping an already-popped balloon or tapping repeatedly during a celebration must be idempotent and never double-count or skip rounds *(pinned in Tasks 3 & 5)*.
4. **Gliding across coloring outlines/background and re-coloring after completion** — dragging across non-region SVG areas must never throw, entering any region fills it, and re-coloring after the 100% celebration still works *(pinned in Task 4)*.
5. **Subpath `/color-playbox/` PWA offline launch** — Vite `base`, manifest `start_url`/`scope`, and icon paths must stay consistent with `/color-playbox/` with zero external network references *(pinned in Tasks 1 & 6)*.

---

## File Structure

- `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `public/icons/*` — Vite + React + TS + Vitest + PWA manifest & icons
- `src/styles/global.css` — iPad viewport/touch lockdown, soft-cream `#FFFBF2` theme, animations
- `src/palette.ts` — 10-color curated vivid toddler palette + non-repeating random color picker
- `src/components/HomeButton.tsx` — ≥ 64px top-left rounded House icon
- `src/components/CelebrationOverlay.tsx` — Visual-only confetti/star burst (tappable particles)
- `src/App.tsx` & `src/main.tsx` — Home Screen (3 huge picture tiles) + mode router
- `src/trace/characters.ts` — Normalized stroke definitions for uppercase `A–Z` (26) and `1–10` (10)
- `src/trace/traceEngine.ts` — Pure direction-agnostic checkpoint coverage engine
- `src/modes/TraceMode.tsx` — Mode 1 high-DPI Canvas tracing + glowing guide dot + celebration
- `src/modes/coloring/scenes.ts` — 12 chunky inline SVG toddler coloring scenes
- `src/modes/coloring/coloringState.ts` — Pure coloring state + Rainbow Magic + completion helpers
- `src/modes/ColoringMode.tsx` — Mode 2 tap-to-fill + glide-to-color + 10-color + Rainbow dock
- `src/modes/count/countLogic.ts` — Pure logic for Pop & Count Balloons (1–10) and Color Bucket Sort
- `src/modes/CountMode.tsx` — Mode 3 dual visual sub-games (Pop Balloons + Magnetic/Tap Bucket Sort)
- `.github/workflows/deploy.yml` & `README.md` — GitHub Pages CI deploy + 3-step flight prep guide

---

### Task 1: Project Scaffold, Offline PWA Config, Palette & Home Shell

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `public/icons/icon.svg`, `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/apple-touch-icon.png`
- Create: `src/styles/global.css`, `src/palette.ts`, `src/components/HomeButton.tsx`, `src/components/CelebrationOverlay.tsx`, `src/App.tsx`, `src/main.tsx`
- Test: `src/__tests__/palette.test.ts`, `src/__tests__/pwa-config.test.ts`

**Interfaces:**
- Produces:
  - `src/palette.ts`: `export interface ColorSwatch { id: string; name: string; hex: string; lightHex: string }`, `export const TODDLER_PALETTE: readonly ColorSwatch[]` (10 vivid colors), `export function pickNextBrightColor(previousHex?: string, rng?: () => number): ColorSwatch`
  - `src/components/HomeButton.tsx`: `export function HomeButton({ onHome }: { onHome: () => void }): JSX.Element`
  - `src/components/CelebrationOverlay.tsx`: `export function CelebrationOverlay({ active, onParticlePop }: { active: boolean; onParticlePop?: () => void }): JSX.Element | null`
  - `src/App.tsx`: `export type AppMode = 'home' | 'trace' | 'coloring' | 'count'`

- [ ] **Step 1: Initialize git repo and scaffold Vite + React + TS + Vitest + `vite-plugin-pwa`**

Run `git init` in `/Users/ganesh/.gemini/antigravity/scratch/color-playbox`, create `package.json` (with `react`, `react-dom`, `vite`, `@vitejs/plugin-react`, `vite-plugin-pwa`, `typescript`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`), `tsconfig.json`, `vite.config.ts` (`base: '/color-playbox/'`, `VitePWA` with `registerType: 'autoUpdate'`, `manifest` with `start_url: '/color-playbox/'`, `scope: '/color-playbox/'`, `display: 'standalone'`, `orientation: 'any'`, `background_color: '#FFFBF2'`, `theme_color: '#FFFBF2'`, `workbox.globPatterns: ['**/*.{js,css,html,svg,png,ico}']`), and generate clean local SVG + PNG app icons (`180×180`, `192×192`, `512×512`) under `public/icons/`. Run `npm install`.

- [ ] **Step 2: Write failing tests for palette and PWA/constraint invariants**

Create `src/__tests__/palette.test.ts`:
```ts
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
```

Create `src/__tests__/pwa-config.test.ts` asserting:
- `index.html` includes `apple-mobile-web-app-capable` (`yes`), `viewport-fit=cover`, `user-scalable=no`, `apple-touch-icon` under `/color-playbox/` or relative path, and zero `http://`/`https://` external URLs.
- `vite.config.ts` sets `base: '/color-playbox/'` and manifest `start_url` & `scope` equal to `'/color-playbox/'`.
- `src/styles/global.css` sets `touch-action: none`, `overscroll-behavior: none`, `-webkit-touch-callout: none`, `-webkit-user-select: none`, and uses no `@import` or remote `url(http...)`.

- [ ] **Step 3: Run tests to verify they fail**

Run: `npx vitest run src/__tests__/palette.test.ts src/__tests__/pwa-config.test.ts`
Expected: FAIL (modules/files not yet created).

- [ ] **Step 4: Implement `index.html`, `src/styles/global.css`, `src/palette.ts`, `HomeButton`, `CelebrationOverlay`, and `App.tsx` shell**

- `src/palette.ts`: 10 vivid toddler-friendly colors (coral red, tangerine, marigold, lime green, emerald, turquoise, sky blue, royal indigo, purple, magenta) + `pickNextBrightColor`.
- `src/styles/global.css`: fixed viewport `100dvh`/`100vw`, `env(safe-area-inset-*)`, warm `#FFFBF2` cream backdrop, `ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", sans-serif`, bouncy keyframe animations, responsive landscape-first + portrait grid.
- `src/components/HomeButton.tsx`: 68×68px rounded friendly House SVG icon pinned top-left outside drawing areas.
- `src/components/CelebrationOverlay.tsx`: Renders 24 colorful floating stars/confetti shapes that can be tapped to burst into mini-sparkles (pure visual, zero audio).
- `src/App.tsx`: Home Screen with 3 giant animated picture tiles (`Trace`, `Coloring`, `Count & Color`), zero required text, plus placeholder slots for the 3 modes wired to `HomeButton`.

- [ ] **Step 5: Run tests to verify they pass**

Run: `npx vitest run src/__tests__/palette.test.ts src/__tests__/pwa-config.test.ts`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: scaffold offline iPad PWA shell, palette, and Home screen"
```

---

### Task 2: Direction-Agnostic Tracing Engine & Character Stroke Data (`A–Z`, `1–10`)

**Files:**
- Create: `src/trace/characters.ts`
- Create: `src/trace/traceEngine.ts`
- Test: `src/__tests__/traceEngine.test.ts`

**Interfaces:**
- Produces:
  - `src/trace/characters.ts`:
    - `export interface Point { x: number; y: number }`
    - `export type TraceDeck = 'abc' | '123'`
    - `export interface TraceCharacter { id: string; label: string; deck: TraceDeck; strokes: Point[][] }`
    - `export const ABC_CHARACTERS: readonly TraceCharacter[]` (26 items `A–Z`)
    - `export const NUMBER_CHARACTERS: readonly TraceCharacter[]` (10 items `1–10`)
    - `export function getCharactersForDeck(deck: TraceDeck): readonly TraceCharacter[]`
    - `export function sampleStrokeCheckpoints(stroke: readonly Point[], spacing?: number): Point[]`
  - `src/trace/traceEngine.ts`:
    - `export interface StrokeProgress { checkpoints: Point[]; filled: boolean[]; complete: boolean }`
    - `export interface TraceState { character: TraceCharacter; strokes: StrokeProgress[]; complete: boolean }`
    - `export interface TraceUpdateResult { state: TraceState; hitAny: boolean; newlyFilledCount: number; justCompletedStroke: boolean; justCompletedCharacter: boolean }`
    - `export const STROKE_COMPLETION_THRESHOLD = 0.85`
    - `export function createTraceState(character: TraceCharacter): TraceState`
    - `export function applyTracePoint(state: TraceState, x: number, y: number, hitRadius: number): TraceUpdateResult`
    - `export function getActiveGuideStrokeIndex(state: TraceState): number`

- [ ] **Step 1: Write failing unit tests for character data and direction-agnostic tracing**

Create `src/__tests__/traceEngine.test.ts` testing:
1. `ABC_CHARACTERS` has 26 items `A`..`Z`, `NUMBER_CHARACTERS` has 10 items `1`..`10`; every stroke has ≥ 2 points within `[0.05, 0.95]`.
2. **Backwards tracing (Review Focus #2):** Tracing `I` bottom-to-top fills checkpoints and marks the character complete at ≥ 85% coverage.
3. **Mid-stroke & out-of-order multi-stroke (Review Focus #2):** On `A` (3 strokes), starting directly on stroke 2 (the crossbar) fills stroke 2 without touching stroke 0, and finishing strokes in order `2 → 1 → 0` completes the character.
4. **Snapping at 85%:** Filling 85% of checkpoints on a stroke snaps `stroke.complete === true` and marks all checkpoints in that stroke filled.
5. **Off-track forgiveness:** Applying touches far outside `hitRadius` returns `hitAny: false` and leaves all previously filled checkpoints intact.
6. `getActiveGuideStrokeIndex` returns the first incomplete stroke index (or `-1` when complete).

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/__tests__/traceEngine.test.ts`
Expected: FAIL (modules missing).

- [ ] **Step 3: Implement `src/trace/characters.ts` and `src/trace/traceEngine.ts`**

- `characters.ts`: Clean, visually balanced, toddler-friendly rounded vector polylines for all 26 uppercase letters `A–Z` and numbers `1–10` (with `10` having `1` on the left and `0` on the right), normalized to `[0.12, 0.88]` so wide ~64px strokes never clip at canvas edges. `sampleStrokeCheckpoints(stroke, spacing = 0.035)` resamples each polyline at uniform arc-length intervals.
- `traceEngine.ts`: `applyTracePoint` marks any unfilled checkpoint on any incomplete stroke within Euclidean distance `<= hitRadius` as filled; checks each touched stroke's filled ratio against `STROKE_COMPLETION_THRESHOLD` (`0.85`) and snaps remaining checkpoints filled when reached; sets `state.complete = true` once every stroke is complete. Pure immutable updates.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/__tests__/traceEngine.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/trace src/__tests__/traceEngine.test.ts && git commit -m "feat: add A-Z and 1-10 stroke definitions and direction-agnostic trace engine"
```

---

### Task 3: Mode 1 — Rainbow Trace Canvas UI

**Files:**
- Create: `src/modes/TraceMode.tsx`
- Modify: `src/App.tsx` (wire `'trace'` route to `TraceMode`)
- Test: `src/__tests__/TraceMode.test.tsx`

**Interfaces:**
- Consumes: `pickNextBrightColor` (`src/palette.ts`), `getCharactersForDeck` (`src/trace/characters.ts`), `createTraceState`, `applyTracePoint`, `getActiveGuideStrokeIndex` (`src/trace/traceEngine.ts`), `CelebrationOverlay` (`src/components/CelebrationOverlay.tsx`)
- Produces: `export function TraceMode(): JSX.Element`

- [ ] **Step 1: Write failing tests for `TraceMode`**

Create `src/__tests__/TraceMode.test.tsx` asserting:
1. Renders `ABC` and `123` deck toggle buttons, Previous and Next arrow buttons, and a `<canvas>` — and renders **no color picker** swatches.
2. Switching to `123` shows deck `1` (`data-character="1"`), clicking Next advances to `2`, switching back to `ABC` shows `A`.
3. **Multi-touch primary pointer isolation (Review Focus #1):** Dispatching `pointerdown` with `pointerId: 1`, then a second `pointerdown`/`pointermove` with `pointerId: 2` ignores pointer 2 until pointer 1 lifts.
4. **Rapid Next clicks during celebration (Review Focus #3):** Clicking Next rapidly advances cleanly by 1 per click without throwing or stalling.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/__tests__/TraceMode.test.tsx`
Expected: FAIL (`TraceMode` not implemented).

- [ ] **Step 3: Implement `src/modes/TraceMode.tsx` and wire it in `src/App.tsx`**

- High-DPI (`window.devicePixelRatio`) responsive `<canvas>` occupying the center play zone, recomputed on `ResizeObserver`.
- Renders:
  1. Recessed wide groove track (~64px visual width scaled to canvas min dimension, soft warm outline + light inner fill, `lineCap = 'round'`, `lineJoin = 'round'`).
  2. Filled paint segments rendered cleanly in the round's auto-selected random bright color (`pickNextBrightColor(prevColor)` — fresh color on every new letter/number) using smooth thick rounded strokes across contiguous filled checkpoints.
  3. Animated pulsing glowing guide dot gliding slowly along `getActiveGuideStrokeIndex(state)` to visually model standard direction (hidden once complete).
  4. Ephemeral finger sparkle particles along painted strokes and soft expanding harmless ripples on off-track taps.
- Hit radius = `1.5×` visual track radius, converted into normalized `[0..1]` space.
- Active `pointerId` ref ignores secondary palm/bezel touches while drawing.
- On completion: letter bounces with rainbow glow + `CelebrationOverlay` appears + big pulsing Next button; gentle 3.5s auto-advance timer resets whenever the child pops a celebration star so she can pop freely without getting cut off, and is cleaned up on manual Next/Prev/Deck change.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/__tests__/TraceMode.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/modes/TraceMode.tsx src/App.tsx src/__tests__/TraceMode.test.tsx && git commit -m "feat: add Mode 1 Rainbow Trace canvas view"
```

---

### Task 4: Mode 2 — Simple Coloring Pictures (12 Chunky Toddler Scenes)

**Files:**
- Create: `src/modes/coloring/scenes.ts`
- Create: `src/modes/coloring/coloringState.ts`
- Create: `src/modes/ColoringMode.tsx`
- Modify: `src/App.tsx` (wire `'coloring'` route to `ColoringMode`)
- Test: `src/__tests__/coloring.test.ts`

**Interfaces:**
- Consumes: `TODDLER_PALETTE`, `pickNextBrightColor` (`src/palette.ts`), `CelebrationOverlay` (`src/components/CelebrationOverlay.tsx`)
- Produces:
  - `src/modes/coloring/scenes.ts`:
    - `export interface ColoringRegion { id: string; tag: 'path' | 'circle' | 'ellipse' | 'rect' | 'polygon'; attrs: Record<string, string | number> }`
    - `export interface ColoringScene { id: string; title: string; viewBox: string; regions: ColoringRegion[]; decorations?: ColoringRegion[]; celebrationAnim: 'bounce' | 'flutter' | 'shimmer' | 'rocket' }`
    - `export const COLORING_SCENES: readonly ColoringScene[]` (12 scenes: Rainbow & Clouds, Butterfly, Friendly Cat, Rocket Ship, Smiling Sun & Flowers, Toy Car, Ice Cream Cone, Happy Fish & Bubbles, Cute Dinosaur, Hot Air Balloon, Cozy House, Cupcake)
  - `src/modes/coloring/coloringState.ts`:
    - `export const RAINBOW_SWATCH_ID = 'rainbow'`
    - `export type FillMap = Record<string, string>`
    - `export function createFillMap(): FillMap`
    - `export function resolveSwatchHex(selectedId: string, lastRainbowHex?: string, rng?: () => number): { hex: string; nextRainbowHex?: string }`
    - `export function applyRegionFill(fills: FillMap, regionId: string, hex: string): FillMap`
    - `export function isSceneComplete(scene: ColoringScene, fills: FillMap): boolean`
  - `src/modes/ColoringMode.tsx`: `export function ColoringMode(): JSX.Element`

- [ ] **Step 1: Write failing tests for coloring scenes, state, and interaction**

Create `src/__tests__/coloring.test.ts` testing:
1. `COLORING_SCENES` contains all 12 spec scenes; every scene has ≥ 4 large fillable regions with unique `id`s.
2. `applyRegionFill` colors a region; `isSceneComplete` turns `true` only once every region in the scene is filled.
3. `resolveSwatchHex(RAINBOW_SWATCH_ID, prev)` always returns a valid vivid hex from `TODDLER_PALETTE` different from `prev`.
4. **Re-coloring after completion & gliding over non-region elements (Review Focus #4):** In `ColoringMode`, tapping/gliding across a region fills it, gliding over background/SVG border does not throw, completing all regions shows celebration, and tapping a region after completion still updates its fill color. Reset button clears all regions back to white.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/__tests__/coloring.test.ts`
Expected: FAIL (modules missing).

- [ ] **Step 3: Implement `scenes.ts`, `coloringState.ts`, `ColoringMode.tsx`, and wire into `App.tsx`**

- `scenes.ts`: Craft 12 adorable, chunky, thick-outlined (`stroke="#2D2A32" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"`) vector illustrations in a `0 0 600 480` viewBox where every fillable region (`data-region-id={region.id}`) is big and easy for toddler fingers, plus cute non-fillable face details (eyes/smiles) rendered in `decorations` with `pointerEvents="none"` so they never block taps!
- `ColoringMode.tsx`:
  - Renders the SVG scene cleanly in a framed paper card with expanding radial paint-ripple visual feedback at the touch point whenever a region gets colored.
  - Supports **Tap-to-Fill** (`onPointerDown`) AND **Glide-to-Color** (`onPointerMove` tracking active `pointerId` and resolving `[data-region-id]` via `document.elementFromPoint(e.clientX, e.clientY)`).
  - Chunky dock along right edge (landscape) / bottom edge (portrait) with 10 ≥ 64px paint blobs + 1 animated Rainbow Magic blob.
  - Top bar has Prev/Next picture arrows and a friendly Sparkle Reset icon.
  - When `isSceneComplete` transitions from `false` → `true`, triggers `CelebrationOverlay` + lively CSS animation (`celebrationAnim`) on the illustration while keeping every region interactive for recoloring.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/__tests__/coloring.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/modes/coloring src/modes/ColoringMode.tsx src/App.tsx src/__tests__/coloring.test.ts && git commit -m "feat: add Mode 2 Simple Coloring Pictures with 12 toddler scenes"
```

---

### Task 5: Mode 3 — Count & Color (Pop & Count Balloons + Color Bucket Sort)

**Files:**
- Create: `src/modes/count/countLogic.ts`
- Create: `src/modes/CountMode.tsx`
- Modify: `src/App.tsx` (wire `'count'` route to `CountMode`)
- Test: `src/__tests__/countLogic.test.ts`

**Interfaces:**
- Consumes: `TODDLER_PALETTE`, `ColorSwatch` (`src/palette.ts`), `CelebrationOverlay` (`src/components/CelebrationOverlay.tsx`)
- Produces:
  - `src/modes/count/countLogic.ts`:
    - `export const BALLOON_ROUND_SEQUENCE: readonly number[]` (`[3, 4, 5, 6, 7, 8, 9, 10, 1, 2]`)
    - `export interface BalloonItem { id: string; xPct: number; yPct: number; color: ColorSwatch; popped: boolean; poppedNumber?: number }`
    - `export interface BalloonRound { targetCount: number; poppedCount: number; balloons: BalloonItem[]; complete: boolean }`
    - `export function createBalloonRound(roundIndex: number): BalloonRound`
    - `export function popBalloon(round: BalloonRound, balloonId: string): { round: BalloonRound; poppedNumber: number | null; justCompleted: boolean }`
    - `export type SortShape = 'star' | 'heart' | 'circle' | 'square'`
    - `export interface SortBucket { id: string; color: ColorSwatch; count: number }`
    - `export interface SortItem { id: string; shape: SortShape; color: ColorSwatch; xPct: number; yPct: number; sorted: boolean }`
    - `export interface SortRound { buckets: SortBucket[]; items: SortItem[]; complete: boolean }`
    - `export interface Rect { left: number; top: number; right: number; bottom: number }`
    - `export function createSortRound(roundIndex: number): SortRound`
    - `export function evaluateBucketDrop(item: SortItem, point: { x: number; y: number }, bucketRects: Record<string, Rect>, magnetMargin?: number): { outcome: 'match' | 'boing' | 'none'; bucketId?: string; hintBucketId?: string }`
    - `export function applySortMatch(round: SortRound, itemId: string, bucketId: string): { round: SortRound; justCompleted: boolean }`
  - `src/modes/CountMode.tsx`: `export function CountMode(): JSX.Element`

- [ ] **Step 1: Write failing tests for Count & Color logic and UI edge cases**

Create `src/__tests__/countLogic.test.ts` testing:
1. `createBalloonRound(0)` creates 3 well-spaced balloons (`xPct` in `[12, 88]`, `yPct` in `[18, 78]`); cycling `roundIndex` 0..9 hits every count `1..10`.
2. **Idempotent rapid balloon pops (Review Focus #3):** Popping a balloon increments `poppedCount` and assigns `poppedNumber`; tapping the same `balloonId` again returns `poppedNumber: null` and leaves `poppedCount` unchanged.
3. Popping the final balloon sets `complete: true` and `justCompleted: true`.
4. `createSortRound` generates 2–3 high-contrast buckets and 4–6 items whose colors match existing buckets.
5. `evaluateBucketDrop` with `magnetMargin = 48` returns `'match'` when dropped near (outside tight edge, within magnetic zone) the matching bucket, `'boing'` with `hintBucketId` equal to the true matching bucket when dropped on a different bucket, and `'none'` when released in open space.
6. `applySortMatch` is idempotent on already-sorted items and marks `complete: true` when all items are sorted.
7. **Dual input + multi-touch safety (Review Focus #1):** In `CountMode`, tab switching between Pop Balloons and Color Bucket Sort works; in Bucket Sort, tapping an item and tapping its matching bucket sorts it cleanly, and a secondary `pointerId` during drag is ignored.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/__tests__/countLogic.test.ts`
Expected: FAIL (modules missing).

- [ ] **Step 3: Implement `src/modes/count/countLogic.ts`, `src/modes/CountMode.tsx`, and wire into `App.tsx`**

- `countLogic.ts`: Pure deterministic layout grids with gentle jitter so balloons and sort items never overlap off-screen; generous magnetic bucket drop detection (`magnetMargin = 48px`).
- `CountMode.tsx`:
  - Top bar with two big picture toggle tabs (Balloon icon vs. Bucket icon).
  - **Pop & Count Balloons:** Glossy SVG balloons gently bobbing, top visual dot/bead counter bar lighting up as each pops, pop triggers colorful burst + giant bouncy number badge (`1`, `2`, `3`...) at pop point; completing shows huge bouncy final total + `CelebrationOverlay` + automatic next round after ~2.4s (or tap Next).
  - **Color Bucket Sort:** Smiling colorful SVG buckets at bottom, chunky SVG stars/hearts/circles/squares floating above; smooth pointer drag (locked to primary `pointerId`) + **tap-item then tap-bucket** fallback; wrong bucket gently boings the item back and pulses the matching bucket warmly (zero red Xs); completing bounces the buckets + `CelebrationOverlay` + automatic next round.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/__tests__/countLogic.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/modes/count src/modes/CountMode.tsx src/App.tsx src/__tests__/countLogic.test.ts && git commit -m "feat: add Mode 3 Count & Color (Pop Balloons + Color Bucket Sort)"
```

---

### Task 6: Offline Build Verification, GitHub Pages Deployment & Live Preview

**Files:**
- Create: `.github/workflows/deploy.yml`
- Create: `README.md`

**Interfaces:**
- Consumes: Complete app from Tasks 1–5
- Produces: Verified offline production bundle (`dist/`), live public GitHub Pages deployment at `https://rainyramen7.github.io/color-playbox/`, and local preview ready to open in the browser.

- [ ] **Step 1: Add GitHub Actions deployment workflow and `README.md`**

- `.github/workflows/deploy.yml`: Builds with Node 22 (`npm ci && npm run build`) and deploys `dist/` using `actions/upload-pages-artifact` + `actions/deploy-pages` on push to `main`.
- `README.md`: Concise overview + 3-step flight prep guide (open HTTPS link in iPad Safari → **Share → Add to Home Screen** → test in **Airplane Mode**, plus **Guided Access** tip to lock out Home swipe).

- [ ] **Step 2: Run full test suite and production build verification (Review Focus #5)**

Run:
```bash
npx vitest run
npm run build
```
Verify:
- All tests pass with zero warnings/errors.
- `dist/manifest.webmanifest` contains `"start_url":"/color-playbox/"`, `"scope":"/color-playbox/"`, and `"display":"standalone"`.
- `dist/sw.js` exists and precaches `index.html`, JS/CSS bundles, and icons.
- Zero occurrences of `new Audio`, `AudioContext`, or `speechSynthesis` in `src/`.

- [ ] **Step 3: Commit deployment workflow & README**

```bash
git add .github/workflows/deploy.yml README.md && git commit -m "chore: add GitHub Pages deploy workflow and flight prep README"
```

- [ ] **Step 4: Publish public GitHub Pages repo via `/Users/ganesh/.local/bin/gh` and verify live HTTPS URL**

- Create public repo `color-playbox` (`gh repo create color-playbox --public --source=. --remote=origin --push`), enable GitHub Pages with GitHub Actions source, wait for the deploy workflow to finish, and verify `https://rainyramen7.github.io/color-playbox/` returns HTTP 200 with valid manifest and service worker.
- Start a local preview (or open the live GitHub Pages URL) in the browser so the user can play with it immediately.
