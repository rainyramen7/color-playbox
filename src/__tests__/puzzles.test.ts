import { createElement } from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PUZZLES } from '../modes/puzzles/puzzles';
import {
  createPuzzleState,
  evaluateSlotDrop,
  placePuzzlePiece,
} from '../modes/puzzles/puzzleLogic';
import { PuzzleMode } from '../modes/PuzzleMode';
import App from '../App';

describe('Peg Puzzles catalog and logic', () => {
  it('defines 10 puzzles (3 inset boards + 7 build-a-picture scenes) with 3-4 unique chunky pieces each', () => {
    expect(PUZZLES).toHaveLength(10);
    expect(PUZZLES.filter((p) => p.kind === 'inset')).toHaveLength(3);
    expect(PUZZLES.filter((p) => p.kind === 'picture')).toHaveLength(7);

    const puzzleIds = new Set(PUZZLES.map((p) => p.id));
    expect(puzzleIds.size).toBe(10);

    for (const puzzle of PUZZLES) {
      expect(puzzle.viewBox).toBe('0 0 600 480');
      expect(puzzle.pieces.length).toBeGreaterThanOrEqual(3);
      expect(puzzle.pieces.length).toBeLessThanOrEqual(4);

      const pieceIds = new Set(puzzle.pieces.map((pc) => pc.id));
      expect(pieceIds.size).toBe(puzzle.pieces.length);

      for (const pc of puzzle.pieces) {
        const vbParts = pc.trayViewBox.split(/\s+/).map(Number);
        expect(vbParts).toHaveLength(4);
        expect(vbParts[2]).toBeGreaterThan(0);
        expect(vbParts[3]).toBeGreaterThan(0);
      }

      // Every piece within a puzzle has a distinct color so toddlers never face identical twin pieces
      const colors = new Set(puzzle.pieces.map((pc) => pc.color.id));
      expect(colors.size, `duplicate piece color in ${puzzle.id}`).toBe(puzzle.pieces.length);
    }
  });

  it('snaps within 56px magnetic margin, returns boing + hintSlotId on wrong slot, and none in open space', () => {
    const slotRects = {
      heart: { left: 100, top: 100, right: 220, bottom: 220 },
      star: { left: 320, top: 100, right: 440, bottom: 220 },
    };

    // Released 40px outside tight edge (within 56px magnet margin) -> snap!
    const nearMatch = evaluateSlotDrop('heart', { x: 160, y: 60 }, slotRects, 56);
    expect(nearMatch).toEqual({ outcome: 'snap', slotId: 'heart' });

    // Released directly over another slot -> boing with hint pointing to matching slot
    const wrongSlot = evaluateSlotDrop('heart', { x: 380, y: 160 }, slotRects, 56);
    expect(wrongSlot).toEqual({ outcome: 'boing', slotId: 'star', hintSlotId: 'heart' });

    // Released in open space -> none
    const openSpace = evaluateSlotDrop('heart', { x: 20, y: 440 }, slotRects, 56);
    expect(openSpace).toEqual({ outcome: 'none' });
  });

  it('places pieces idempotently and marks puzzle complete on the final piece', () => {
    const puzzle = PUZZLES[0];
    let state = createPuzzleState(puzzle);
    expect(state.placedIds).toHaveLength(0);
    expect(state.complete).toBe(false);
    expect(state.trayOrder).toHaveLength(puzzle.pieces.length);

    const firstId = puzzle.pieces[0].id;
    const r1 = placePuzzlePiece(state, firstId);
    expect(r1.justPlaced).toBe(true);
    expect(r1.justCompleted).toBe(false);
    expect(r1.state.placedIds).toEqual([firstId]);
    state = r1.state;

    // Duplicate placement is a no-op
    const dup = placePuzzlePiece(state, firstId);
    expect(dup.justPlaced).toBe(false);
    expect(dup.state).toBe(state);

    // Place remaining pieces
    let lastRes = dup;
    for (const pc of puzzle.pieces.slice(1)) {
      lastRes = placePuzzlePiece(state, pc.id);
      state = lastRes.state;
    }
    expect(lastRes.justPlaced).toBe(true);
    expect(lastRes.justCompleted).toBe(true);
    expect(state.complete).toBe(true);
  });
});

describe('PuzzleMode UI and Home Screen integration', () => {
  it('supports tap-piece then tap-slot placement, wrong-slot hint, celebration, reset, and next puzzle', () => {
    render(createElement(PuzzleMode));
    const firstPuzzle = PUZZLES[0];
    const board = screen.getByTestId('puzzle-board');
    expect(board.getAttribute('data-puzzle')).toBe(firstPuzzle.id);
    expect(screen.getAllByTestId(/^tray-piece-/)).toHaveLength(firstPuzzle.pieces.length);

    // Select first piece via short tap
    const piece0 = firstPuzzle.pieces[0];
    const piece1 = firstPuzzle.pieces[1];
    const trayBtn0 = screen.getByTestId(`tray-piece-${piece0.id}`);
    fireEvent.pointerDown(trayBtn0, { pointerId: 1, clientX: 500, clientY: 120 });
    fireEvent.pointerUp(trayBtn0, { pointerId: 1, clientX: 500, clientY: 120 });

    // Tap wrong slot -> hints matching slot, piece remains unplaced
    const wrongSlot = board.querySelector(`[data-slot-id="${piece1.id}"]`) as SVGElement;
    fireEvent.click(wrongSlot);
    const matchingSlot = board.querySelector(`[data-slot-id="${piece0.id}"]`) as SVGElement;
    expect(matchingSlot.getAttribute('data-hinted')).toBe('true');
    expect(screen.getAllByTestId(/^tray-piece-/)).toHaveLength(firstPuzzle.pieces.length);

    // Tap matching slot -> places piece0
    fireEvent.click(matchingSlot);
    expect(screen.queryByTestId(`tray-piece-${piece0.id}`)).toBeNull();
    expect(board.querySelector(`[data-placed-id="${piece0.id}"]`)).toBeTruthy();

    // Place remaining pieces to trigger celebration
    for (const pc of firstPuzzle.pieces.slice(1)) {
      const btn = screen.getByTestId(`tray-piece-${pc.id}`);
      fireEvent.pointerDown(btn, { pointerId: 2, clientX: 500, clientY: 200 });
      fireEvent.pointerUp(btn, { pointerId: 2, clientX: 500, clientY: 200 });
      const slot = board.querySelector(`[data-slot-id="${pc.id}"]`) as SVGElement;
      fireEvent.click(slot);
    }
    expect(screen.getByTestId('celebration-overlay')).toBeTruthy();

    // Reset clears all placed pieces
    fireEvent.click(screen.getByRole('button', { name: 'Reset puzzle' }));
    expect(screen.getAllByTestId(/^tray-piece-/)).toHaveLength(firstPuzzle.pieces.length);

    // Next advances to puzzle 2
    fireEvent.click(screen.getByRole('button', { name: 'Next puzzle' }));
    expect(board.getAttribute('data-puzzle')).toBe(PUZZLES[1].id);
  });

  it('ignores secondary pointers during drag and recovers if drag ends on window', () => {
    render(createElement(PuzzleMode));
    const [p0, p1] = PUZZLES[0].pieces;
    const btn0 = screen.getByTestId(`tray-piece-${p0.id}`);
    const btn1 = screen.getByTestId(`tray-piece-${p1.id}`);

    // Start dragging piece 0 with pointer 1; pointer 2 on piece 1 must be ignored
    fireEvent.pointerDown(btn0, { pointerId: 1, clientX: 500, clientY: 120 });
    fireEvent.pointerDown(btn1, { pointerId: 2, clientX: 500, clientY: 240 });
    expect(btn0.getAttribute('data-dragging')).toBe('true');
    expect(btn1.getAttribute('data-dragging')).toBe('false');

    // Release outside on window -> recovers cleanly so pointer 3 can pick up piece 1
    fireEvent.pointerUp(window, { pointerId: 1, clientX: 10, clientY: 10 });
    expect(btn0.getAttribute('data-dragging')).toBe('false');

    fireEvent.pointerDown(btn1, { pointerId: 3, clientX: 500, clientY: 240 });
    expect(btn1.getAttribute('data-dragging')).toBe('true');
    fireEvent.pointerUp(btn1, { pointerId: 3, clientX: 500, clientY: 240 });
  });

  it('shows 4 Home Screen tiles and navigates into Peg Puzzles', () => {
    render(createElement(App));
    expect(screen.getByRole('button', { name: 'Rainbow Trace' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Coloring Pictures' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Count and Color' })).toBeTruthy();
    const puzzleTile = screen.getByRole('button', { name: 'Peg Puzzles' });
    expect(puzzleTile).toBeTruthy();

    fireEvent.click(puzzleTile);
    expect(screen.getByTestId('puzzle-board')).toBeTruthy();
  });

  it('keeps inner unplaced slots painted on top of already-placed background pieces (e.g. Rocket window over body)', () => {
    render(createElement(PuzzleMode));
    const nextBtn = screen.getByRole('button', { name: 'Next puzzle' });
    // Advance to index 3 (rocket-puzzle)
    fireEvent.click(nextBtn);
    fireEvent.click(nextBtn);
    fireEvent.click(nextBtn);
    const board = screen.getByTestId('puzzle-board');
    expect(board.getAttribute('data-puzzle')).toBe('rocket-puzzle');

    // Place Rocket Body first while Window is still unplaced
    const bodyBtn = screen.getByTestId('tray-piece-body');
    fireEvent.pointerDown(bodyBtn, { pointerId: 1, clientX: 500, clientY: 120 });
    fireEvent.pointerUp(bodyBtn, { pointerId: 1, clientX: 500, clientY: 120 });
    fireEvent.click(board.querySelector('[data-slot-id="body"]') as SVGElement);

    const placedBody = board.querySelector('[data-placed-id="body"]')!;
    const unplacedWindow = board.querySelector('[data-slot-id="window"]')!;
    // In SVG paint order, unplacedWindow must follow placedBody in DOM order so it is visible on top
    expect(placedBody.compareDocumentPosition(unplacedWindow) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('uses a visible puzzleSlotHint animation instead of vanishing glowPulse', () => {
    const css = readFileSync(resolve(import.meta.dirname, '../styles/global.css'), 'utf8');
    expect(css).toMatch(/\.puzzle-slot--hint\s*\{[^}]*puzzleSlotHint/);
    expect(css).toContain('@keyframes puzzleSlotHint');
  });

  it('ignores board slot clicks while a tray piece drag is active', () => {
    render(createElement(PuzzleMode));
    const p0 = PUZZLES[0].pieces[0];
    const board = screen.getByTestId('puzzle-board');
    const btn0 = screen.getByTestId(`tray-piece-${p0.id}`);

    fireEvent.pointerDown(btn0, { pointerId: 1, clientX: 500, clientY: 120 });
    fireEvent.click(board.querySelector(`[data-slot-id="${p0.id}"]`) as SVGElement);

    // Piece must still remain unplaced while pointer 1 holds the drag
    expect(board.querySelector(`[data-placed-id="${p0.id}"]`)).toBeNull();
    expect(screen.getByTestId(`tray-piece-${p0.id}`)).toBeTruthy();
    fireEvent.pointerUp(btn0, { pointerId: 1, clientX: 500, clientY: 120 });
  });

  it('clears stale inline drag transform when Reset is tapped mid-drag', () => {
    render(createElement(PuzzleMode));
    const p0 = PUZZLES[0].pieces[0];
    const btn0 = screen.getByTestId(`tray-piece-${p0.id}`);

    fireEvent.pointerDown(btn0, { pointerId: 1, clientX: 500, clientY: 120 });
    fireEvent.pointerMove(btn0, { pointerId: 1, clientX: 580, clientY: 160 });
    expect(btn0.style.transform).toContain('translate3d(80px, 40px, 0)');

    fireEvent.click(screen.getByRole('button', { name: 'Reset puzzle' }));
    const resetBtn0 = screen.getByTestId(`tray-piece-${p0.id}`);
    expect(resetBtn0.style.transform).toBe('');
  });
});
