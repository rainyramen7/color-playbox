import { describe, it, expect } from 'vitest';
import { PUZZLES } from '../modes/puzzles/puzzles';
import {
  createPuzzleState,
  evaluateSlotDrop,
  placePuzzlePiece,
} from '../modes/puzzles/puzzleLogic';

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
