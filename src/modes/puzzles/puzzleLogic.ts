import type { PuzzleDef } from './puzzles';

export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface PuzzleState {
  puzzle: PuzzleDef;
  placedIds: readonly string[];
  trayOrder: readonly string[];
  complete: boolean;
}

export function createPuzzleState(puzzle: PuzzleDef): PuzzleState {
  const count = puzzle.pieces.length;
  // Deterministic friendly scramble so tray pieces aren't in exact board order
  const trayOrder = puzzle.pieces
    .map((pc, idx) => ({ id: pc.id, key: (idx * 3 + 1) % count }))
    .sort((a, b) => a.key - b.key)
    .map((entry) => entry.id);

  return {
    puzzle,
    placedIds: [],
    trayOrder,
    complete: false,
  };
}

export function evaluateSlotDrop(
  pieceId: string,
  point: { x: number; y: number },
  slotRects: Record<string, Rect>,
  magnetMargin = 56,
): { outcome: 'snap' | 'boing' | 'none'; slotId?: string; hintSlotId?: string } {
  const entries = Object.entries(slotRects);
  if (entries.length === 0) return { outcome: 'none' };

  const matchRect = slotRects[pieceId];
  if (matchRect) {
    if (
      point.x >= matchRect.left - magnetMargin &&
      point.x <= matchRect.right + magnetMargin &&
      point.y >= matchRect.top - magnetMargin &&
      point.y <= matchRect.bottom + magnetMargin
    ) {
      return { outcome: 'snap', slotId: pieceId };
    }
  }

  for (const [slotId, rect] of entries) {
    if (slotId === pieceId) continue;
    if (
      point.x >= rect.left - 16 &&
      point.x <= rect.right + 16 &&
      point.y >= rect.top - 16 &&
      point.y <= rect.bottom + 16
    ) {
      return { outcome: 'boing', slotId, hintSlotId: pieceId };
    }
  }

  return { outcome: 'none' };
}

export function placePuzzlePiece(
  state: PuzzleState,
  pieceId: string,
): { state: PuzzleState; justPlaced: boolean; justCompleted: boolean } {
  const exists = state.puzzle.pieces.some((p) => p.id === pieceId);
  if (!exists || state.placedIds.includes(pieceId)) {
    return { state, justPlaced: false, justCompleted: false };
  }

  const nextPlaced = [...state.placedIds, pieceId];
  const complete = nextPlaced.length >= state.puzzle.pieces.length;

  return {
    state: {
      ...state,
      placedIds: nextPlaced,
      complete,
    },
    justPlaced: true,
    justCompleted: complete && !state.complete,
  };
}
