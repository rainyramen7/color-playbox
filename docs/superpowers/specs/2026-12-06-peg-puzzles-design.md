# Mode 4: Chunky Peg Puzzles — Short Design Document

**Date:** 2026-12-06
**Parent Project:** Color Playbox (`docs/superpowers/specs/2026-12-05-color-playbox-design.md`)
**Target Device:** 8-inch iPad (standalone offline PWA at `/color-playbox/`)

---

## Intent & Why
Add a 4th play mode focused on spatial shape-and-color matching — a different play muscle from Trace, Coloring, and Count & Color — while turning the Home Screen into a clean **2×2 grid** of four giant picture tiles.

## Goals, Non-Goals & Anti-Goals
- **Goals:** 10 chunky, forgiving 3–4 piece puzzles (3 wooden inset boards + 7 build-a-picture scenes), zero reading required, 100% visual/muted, buttery 60/120fps drag-and-drop with tap-to-place fallback, 100% offline.
- **Non-Goals:** No audio, no piece rotation, no timers/scores, no tiny jigsaw interlocking tabs.
- **Anti-Goals:** Strict pixel-perfect drop zones that frustrate a 2.5-year-old, React re-render lag during drag, multi-touch interference, or red-X error states.

## Constraints
Inherits all Color Playbox global constraints: 8-inch iPad landscape-first + portrait fallback, `>= 64px` touch targets, `touch-action: none`, active `pointerId` locking, GPU-composited `transform`/`opacity` animations only, zero external assets, Workbox precached under `/color-playbox/`.

## Approaches
There is one clear sensible approach for this codebase:
- **Inline SVG Puzzle Board + Direct GPU `translate3d` Drag Tray *(Selected)*:** Each puzzle defines its `0 0 600 480` board plus 3–4 chunky inline SVG pieces with exact cutout shapes and colors. Recessed slots render directly on the board with a soft pastel tint of the matching piece's color; unplaced pieces sit in a side tray (bottom tray in portrait). Dragging mutates `el.style.transform` directly on the GPU compositor (matching our optimized `CountMode`), magnetically snaps when released within a generous `56px` margin of the matching slot's bounding rect, and also supports **tap piece → tap slot**.
- *Why others don't fit:* Re-implementing multi-color puzzle graphics on HTML5 Canvas would duplicate SVG authoring and add hit-test complexity; third-party drag libraries (`dnd-kit`, etc.) add bundle weight and conflict with custom iPad multi-touch pointer capture.

## Decided Design & Our Calls
- **Home Screen (`src/App.tsx` + `src/styles/global.css`):** Update `.home-tiles` to a balanced **2×2 grid** (`grid-template-columns: repeat(2, minmax(0, 1fr))`) with a 4th giant tile (**Peg Puzzles**, showing chunky interlocking colored shapes).
- **10 Puzzles (Mix of Inset Boards + Build-a-Picture — *user chose Mix*):**
  - *3 Inset Boards (warm-ups):* Colorful Shapes (4), Rainbow Gems (4), Sky & Garden (3)
  - *7 Build-a-Picture Puzzles:* Rocket Ship (4), Cozy House (4), Ice Cream Cone (4), Toy Car (4), Rainbow Train (4), Happy Caterpillar (4), Sunny Sailboat (4)
- **Visual Guidance & Forgiveness *(our calls)*:**
  - Each empty cutout shows a recessed dashed silhouette tinted softly with the piece's `lightHex` so a 2.5-year-old can match by shape, color, or both.
  - Dropping near the matching slot (`magnetMargin = 56px`) snaps it into place with a joyful scale bounce and mini sparkle burst.
  - Dropping on the wrong slot gently springs the piece back to the tray while the true matching slot pulses warmly (zero red Xs).
  - Tap-piece-then-tap-slot works identically for toddlers who prefer tapping over dragging.
  - Snapping the final piece plays a celebratory scene animation + `CelebrationOverlay` + pulsing Next arrow (and optional Reset button in topbar to replay a favorite puzzle).

## Left to the Builder
- Exact SVG path geometry for the 10 puzzles (verified visually with our rasterizer + non-overlapping slot test).
- Exact spring/bounce keyframes and sparkle burst styling.
- Internal module layout (`src/modes/puzzles/puzzles.ts`, `src/modes/puzzles/puzzleLogic.ts`, `src/modes/PuzzleMode.tsx`) and unit/UI tests.
