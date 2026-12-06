# Mode 4: Chunky Peg Puzzles Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (Native, chosen by user) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add **Mode 4 — Chunky Peg Puzzles** (10 forgiving 3–4 piece inset and build-a-picture puzzles), update the Home Screen to a clean 2×2 grid, verify visually and with a fresh branch review, and publish to GitHub Pages.

**Architecture:** Pure inline SVG puzzle definitions (`0 0 600 480` board) paired with a pure magnetic-snap state module (`puzzleLogic.ts`) and a GPU-composited `translate3d` drag-and-drop + tap-to-place UI (`PuzzleMode.tsx`). Zero external dependencies, zero audio, fully precached by Workbox under `/color-playbox/`.

**Tech Stack:** Vite, React 19, TypeScript, Vitest, `@testing-library/react`, `vite-plugin-pwa`, GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-06-peg-puzzles-design.md`

---

## Global Constraints

- Inherits all Color Playbox constraints: 8-inch iPad landscape-first + portrait fallback, muted throughout (zero audio APIs), zero external assets, `>= 64px` touch targets, `touch-action: none`, active `pointerId` locking, GPU-only `transform`/`opacity` animations, Workbox precached under `/color-playbox/`.
- Every puzzle has 3–4 chunky, distinct, unmistakable pieces with soft pastel-tinted recessed cutouts on the board and zero tiny slivers.

## Review Focus

1. **Multi-touch palm/bezel rest during piece drag** — a second pointer touching another piece while one piece is actively dragged must be ignored until the primary pointer ends *(pinned in Task 2)*.
2. **Drag ending outside board/window** — releasing or losing pointer capture anywhere must cleanly reset drag state so PuzzleMode never freezes *(pinned in Task 2)*.
3. **Rapid double-placement / tap-then-drag idempotency** — placing an already-placed piece must never double-count or break completion *(pinned in Task 1)*.
4. **Magnetic snap forgiveness & wrong-slot gentle hint** — releasing within `56px` of the matching slot snaps cleanly; releasing over another slot triggers a warm hint pulse on the true matching slot with zero red Xs *(pinned in Tasks 1 & 2)*.
5. **Visual clarity & non-overlapping piece cutouts** — all 10 puzzles must be visually verified so every piece silhouette is clear, balanced, and non-occluded *(pinned in Task 1 & visual PNG contact-sheet inspection)*.

---

## File Structure

- `src/modes/puzzles/puzzles.ts` — 10 chunky inline SVG puzzle definitions (3 Inset Boards + 7 Build-a-Picture scenes)
- `src/modes/puzzles/puzzleLogic.ts` — Pure state, deterministic tray ordering, magnetic `56px` slot evaluation, and idempotent placement
- `src/modes/PuzzleMode.tsx` — Mode 4 responsive board + side/bottom tray, direct GPU `translate3d` dragging, tap-to-place fallback, sparkle snap feedback, and completion celebration
- `src/App.tsx` & `src/styles/global.css` — 2×2 Home Screen grid with 4th Peg Puzzles tile + GPU-only puzzle board/tray styles
- `src/__tests__/puzzles.test.ts` — Unit tests for all 10 puzzles, snap/hint logic, and `PuzzleMode` / Home Screen UI interactions

---

### Task 1: 10 Chunky Puzzles & Pure Magnetic-Snap Logic

**Files:**
- Create: `src/modes/puzzles/puzzles.ts`
- Create: `src/modes/puzzles/puzzleLogic.ts`
- Test: `src/__tests__/puzzles.test.ts`

**Interfaces:**
- Consumes: `ColorSwatch`, `TODDLER_PALETTE` (`src/palette.ts`)
- Produces:
  - `src/modes/puzzles/puzzles.ts`:
    - `export interface PuzzleShape { tag: 'path' | 'circle' | 'ellipse' | 'rect' | 'polygon'; attrs: Record<string, string | number> }`
    - `export interface PuzzlePieceDef { id: string; label: string; color: ColorSwatch; shape: PuzzleShape; details?: PuzzleShape[]; trayViewBox: string }`
    - `export interface PuzzleDef { id: string; title: string; kind: 'inset' | 'picture'; viewBox: string; pieces: readonly PuzzlePieceDef[]; boardDecorations?: readonly PuzzleShape[]; celebrationAnim: 'bounce' | 'flutter' | 'shimmer' | 'rocket' }`
    - `export const PUZZLES: readonly PuzzleDef[]` (10 puzzles: 3 inset + 7 picture)
  - `src/modes/puzzles/puzzleLogic.ts`:
    - `export interface Rect { left: number; top: number; right: number; bottom: number }`
    - `export interface PuzzleState { puzzle: PuzzleDef; placedIds: readonly string[]; trayOrder: readonly string[]; complete: boolean }`
    - `export function createPuzzleState(puzzle: PuzzleDef): PuzzleState`
    - `export function evaluateSlotDrop(pieceId: string, point: { x: number; y: number }, slotRects: Record<string, Rect>, magnetMargin?: number): { outcome: 'snap' | 'boing' | 'none'; slotId?: string; hintSlotId?: string }`
    - `export function placePuzzlePiece(state: PuzzleState, pieceId: string): { state: PuzzleState; justPlaced: boolean; justCompleted: boolean }`

- [ ] **Step 1: Write failing tests in `src/__tests__/puzzles.test.ts`**
  - Verify `PUZZLES` has 10 puzzles (3 `'inset'`, 7 `'picture'`), each with 3–4 unique pieces and valid `trayViewBox` / `0 0 600 480` board `viewBox`.
  - Verify `evaluateSlotDrop` snaps within `56px` magnetic margin, returns `'boing'` + `hintSlotId: pieceId` when dropped on a different slot, and `'none'` in open space.
  - Verify `placePuzzlePiece` is idempotent on repeated calls and sets `complete: true` + `justCompleted: true` on the final piece.
- [ ] **Step 2: Run `npx vitest run src/__tests__/puzzles.test.ts` to verify RED**
- [ ] **Step 3: Implement `src/modes/puzzles/puzzles.ts` and `src/modes/puzzles/puzzleLogic.ts`**
- [ ] **Step 4: Run `npx vitest run src/__tests__/puzzles.test.ts` to verify GREEN**
- [ ] **Step 5: Commit**

---

### Task 2: Mode 4 `PuzzleMode` UI & 2×2 Home Screen Grid

**Files:**
- Create: `src/modes/PuzzleMode.tsx`
- Modify: `src/App.tsx`, `src/styles/global.css`
- Modify: `src/__tests__/puzzles.test.ts` (add UI & Home Screen tests)

**Interfaces:**
- Consumes: `PUZZLES`, `createPuzzleState`, `evaluateSlotDrop`, `placePuzzlePiece` (`src/modes/puzzles/*`), `CelebrationOverlay` (`src/components/CelebrationOverlay.tsx`)
- Produces: `export function PuzzleMode(): JSX.Element`, updated `AppMode = 'home' | 'trace' | 'coloring' | 'count' | 'puzzle'`

- [ ] **Step 1: Add failing UI tests in `src/__tests__/puzzles.test.ts`**
  - Renders board slots, tray pieces, Prev/Reset/Next controls.
  - Tap-piece → tap-slot places the piece; tapping a wrong slot hints the true matching slot without errors.
  - Multi-touch isolation: secondary `pointerId` on a second tray piece is ignored while primary `pointerId` is dragging.
  - Pointer recovery: releasing/cancelling drag outside the piece cleanly clears drag state so subsequent interactions work.
  - Completing all pieces renders `celebration-overlay`, and Reset clears placed pieces.
  - `App` renders 4 tiles on Home Screen and opens `PuzzleMode` when tapping the Peg Puzzles tile.
- [ ] **Step 2: Run `npx vitest run src/__tests__/puzzles.test.ts` to verify RED**
- [ ] **Step 3: Implement `src/modes/PuzzleMode.tsx`, update `src/App.tsx` (2×2 Home Screen + `'puzzle'` mode) and `src/styles/global.css`**
- [ ] **Step 4: Run `npx vitest run` to verify ALL tests GREEN**
- [ ] **Step 5: Commit**

---

### Task 3: Visual Verification, Whole-Branch Review, Build & Publish to GitHub Pages

- [ ] **Step 1:** Rasterize all 10 puzzles to a PNG contact sheet in scratch and visually inspect with `read_file`; polish any awkward proportions via TDD.
- [ ] **Step 2:** Run `review-package` and dispatch a fresh `pro` code reviewer on the whole `feat/peg-puzzles` diff; fix any Critical/Important findings via TDD.
- [ ] **Step 3:** Run full `npx vitest run && npm run build`, verify zero audio APIs and clean Workbox precache, clean SDD workspace, merge `feat/peg-puzzles` into `main`, push to GitHub, verify GitHub Pages deploy succeeds, and refresh the user's preview tab.
