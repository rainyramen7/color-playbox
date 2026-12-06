import { createElement, memo, useCallback, useEffect, useRef, useState } from 'react';
import { CelebrationOverlay } from '../components/CelebrationOverlay';
import { PUZZLES, type PuzzleDef, type PuzzlePieceDef, type PuzzleShape } from './puzzles/puzzles';
import {
  createPuzzleState,
  evaluateSlotDrop,
  placePuzzlePiece,
  type PuzzleState,
  type Rect,
} from './puzzles/puzzleLogic';

interface ActivePieceDrag {
  pieceId: string;
  pointerId: number;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  moved: boolean;
}

function renderShape(shape: PuzzleShape, key: string, extraProps: Record<string, unknown>) {
  return createElement(shape.tag, {
    key,
    ...extraProps,
    ...shape.attrs,
  });
}

const PiecePreviewSvg = memo(function PiecePreviewSvg({ piece }: { piece: PuzzlePieceDef }) {
  return (
    <svg className="puzzle-tray-svg" viewBox={piece.trayViewBox} aria-hidden="true">
      {renderShape(piece.shape, `${piece.id}-shape`, {
        fill: piece.color.hex,
        stroke: '#2D2A32',
        strokeWidth: 9,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      })}
      {piece.details?.map((detail, idx) =>
        renderShape(detail, `${piece.id}-det-${idx}`, {
          stroke: '#2D2A32',
          strokeWidth: 7,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      )}
    </svg>
  );
});

const PuzzleBoardSvg = memo(function PuzzleBoardSvg({
  puzzle,
  placedIds,
  hintSlotId,
  justPlacedId,
  complete,
  registerSlotEl,
  onSlotClick,
}: {
  puzzle: PuzzleDef;
  placedIds: readonly string[];
  hintSlotId: string | null;
  justPlacedId: string | null;
  complete: boolean;
  registerSlotEl: (id: string, el: SVGElement | null) => void;
  onSlotClick: (slotId: string) => void;
}) {
  const placedSet = new Set(placedIds);

  return (
    <svg
      data-testid="puzzle-board"
      data-puzzle={puzzle.id}
      viewBox={puzzle.viewBox}
      className={`puzzle-board-svg${complete ? ` coloring-svg--${puzzle.celebrationAnim}` : ''}`}
    >
      {/* Static board context decorations (e.g. rocket fins, train rails, waves) */}
      {puzzle.boardDecorations?.map((dec, idx) =>
        renderShape(dec, `bdec-${idx}`, {
          stroke: '#2D2A32',
          strokeWidth: 8,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          pointerEvents: 'none',
        }),
      )}

      {/* Render slots & placed pieces in single natural paint order so inner cutouts stay visible on top of placed parent pieces */}
      {puzzle.pieces.map((piece) => {
        if (placedSet.has(piece.id)) {
          const isFresh = justPlacedId === piece.id;
          return (
            <g
              key={`placed-${piece.id}`}
              data-placed-id={piece.id}
              className={isFresh ? 'puzzle-piece-snapped' : undefined}
            >
              {renderShape(piece.shape, `filled-${piece.id}`, {
                fill: piece.color.hex,
                stroke: '#2D2A32',
                strokeWidth: 9,
                strokeLinecap: 'round',
                strokeLinejoin: 'round',
              })}
              {piece.details?.map((detail, idx) =>
                renderShape(detail, `filled-det-${piece.id}-${idx}`, {
                  stroke: '#2D2A32',
                  strokeWidth: 7,
                  strokeLinecap: 'round',
                  strokeLinejoin: 'round',
                  pointerEvents: 'none',
                }),
              )}
            </g>
          );
        }

        const isHinted = hintSlotId === piece.id;
        return (
          <g
            key={`slot-${piece.id}`}
            ref={(el) => registerSlotEl(piece.id, el)}
            data-slot-id={piece.id}
            data-hinted={String(isHinted)}
            className={`puzzle-slot${isHinted ? ' puzzle-slot--hint' : ''}`}
            onClick={() => onSlotClick(piece.id)}
          >
            {renderShape(piece.shape, `cutout-${piece.id}`, {
              fill: piece.color.lightHex,
              stroke: isHinted ? piece.color.hex : '#C8BEA9',
              strokeWidth: isHinted ? 11 : 7,
              strokeDasharray: isHinted ? 'none' : '14 10',
              strokeLinecap: 'round',
              strokeLinejoin: 'round',
            })}
          </g>
        );
      })}
    </svg>
  );
});

export function PuzzleMode() {
  const [puzzleIndex, setPuzzleIndex] = useState(0);
  const [puzzleState, setPuzzleState] = useState<PuzzleState>(() => createPuzzleState(PUZZLES[0]));
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [draggingPieceId, setDraggingPieceId] = useState<string | null>(null);
  const [hintSlotId, setHintSlotId] = useState<string | null>(null);
  const [justPlacedId, setJustPlacedId] = useState<string | null>(null);

  const puzzleStateRef = useRef(puzzleState);
  puzzleStateRef.current = puzzleState;
  const activeDragRef = useRef<ActivePieceDrag | null>(null);
  const trayElsRef = useRef<Record<string, HTMLButtonElement | null>>({});
  const slotElsRef = useRef<Record<string, SVGElement | null>>({});
  const hintTimerRef = useRef<number | null>(null);
  const snapAnimTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
    if (snapAnimTimerRef.current !== null) {
      window.clearTimeout(snapAnimTimerRef.current);
      snapAnimTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const registerSlotEl = useCallback((id: string, el: SVGElement | null) => {
    slotElsRef.current[id] = el;
  }, []);

  const triggerSlotHint = useCallback((slotId: string) => {
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
    }
    setHintSlotId(slotId);
    hintTimerRef.current = window.setTimeout(() => {
      setHintSlotId((cur) => (cur === slotId ? null : cur));
      hintTimerRef.current = null;
    }, 1100);
  }, []);

  const commitPlacePiece = useCallback((pieceId: string) => {
    const res = placePuzzlePiece(puzzleStateRef.current, pieceId);
    if (!res.justPlaced) return;
    puzzleStateRef.current = res.state;
    setPuzzleState(res.state);
    setSelectedPieceId(null);
    setHintSlotId(null);
    setJustPlacedId(pieceId);
    if (snapAnimTimerRef.current !== null) {
      window.clearTimeout(snapAnimTimerRef.current);
    }
    snapAnimTimerRef.current = window.setTimeout(() => {
      setJustPlacedId((cur) => (cur === pieceId ? null : cur));
      snapAnimTimerRef.current = null;
    }, 420);
  }, []);

  const getUnplacedSlotRects = useCallback((): Record<string, Rect> => {
    const placedSet = new Set(puzzleStateRef.current.placedIds);
    const rects: Record<string, Rect> = {};
    for (const pc of puzzleStateRef.current.puzzle.pieces) {
      if (placedSet.has(pc.id)) continue;
      const el = slotElsRef.current[pc.id];
      if (el) {
        const r = el.getBoundingClientRect();
        rects[pc.id] = { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      }
    }
    return rects;
  }, []);

  const finishDrag = useCallback(
    (pointerId: number, clientX: number, clientY: number, cancelled: boolean) => {
      const drag = activeDragRef.current;
      if (!drag || drag.pointerId !== pointerId) return;
      activeDragRef.current = null;
      setDraggingPieceId(null);

      const el = trayElsRef.current[drag.pieceId];
      if (el) {
        el.style.transform = '';
      }

      if (cancelled) return;

      if (drag.moved) {
        const result = evaluateSlotDrop(
          drag.pieceId,
          { x: clientX, y: clientY },
          getUnplacedSlotRects(),
          56,
        );
        if (result.outcome === 'snap') {
          commitPlacePiece(drag.pieceId);
        } else if (result.outcome === 'boing' && result.hintSlotId) {
          triggerSlotHint(result.hintSlotId);
        }
      } else if (!puzzleStateRef.current.placedIds.includes(drag.pieceId)) {
        setSelectedPieceId(drag.pieceId);
      }
    },
    [commitPlacePiece, getUnplacedSlotRects, triggerSlotHint],
  );

  // Window safety net: guarantees drag never sticks if pointer ends outside the tray button
  useEffect(() => {
    const onWindowUp = (e: PointerEvent) => {
      finishDrag(e.pointerId, e.clientX, e.clientY, false);
    };
    const onWindowCancel = (e: PointerEvent) => {
      finishDrag(e.pointerId, e.clientX, e.clientY, true);
    };
    window.addEventListener('pointerup', onWindowUp);
    window.addEventListener('pointercancel', onWindowCancel);
    return () => {
      window.removeEventListener('pointerup', onWindowUp);
      window.removeEventListener('pointercancel', onWindowCancel);
    };
  }, [finishDrag]);

  const loadPuzzle = useCallback(
    (nextIndex: number) => {
      clearTimers();
      if (activeDragRef.current) {
        const draggedEl = trayElsRef.current[activeDragRef.current.pieceId];
        if (draggedEl) draggedEl.style.transform = '';
      }
      activeDragRef.current = null;
      slotElsRef.current = {};
      setDraggingPieceId(null);
      setSelectedPieceId(null);
      setHintSlotId(null);
      setJustPlacedId(null);
      const wrapped = ((nextIndex % PUZZLES.length) + PUZZLES.length) % PUZZLES.length;
      const fresh = createPuzzleState(PUZZLES[wrapped]);
      puzzleStateRef.current = fresh;
      setPuzzleIndex(wrapped);
      setPuzzleState(fresh);
    },
    [clearTimers],
  );

  const resetPuzzle = () => {
    loadPuzzle(puzzleIndex);
  };

  const handleTrayPointerDown = (
    pieceId: string,
    e: React.PointerEvent<HTMLButtonElement>,
  ) => {
    if (activeDragRef.current !== null) return;
    if (puzzleStateRef.current.placedIds.includes(pieceId)) return;
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore synthetic PointerEvents
    }
    activeDragRef.current = {
      pieceId,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      dx: 0,
      dy: 0,
      moved: false,
    };
    setDraggingPieceId(pieceId);
    setSelectedPieceId(pieceId);
  };

  const handleTrayPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = activeDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    drag.dx = dx;
    drag.dy = dy;
    if (!drag.moved && Math.hypot(dx, dy) > 10) {
      drag.moved = true;
    }
    const el = trayElsRef.current[drag.pieceId];
    if (el) {
      el.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.14)`;
    }
  };

  const handleTrayPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    }
    finishDrag(e.pointerId, e.clientX, e.clientY, false);
  };

  const handleTrayPointerCancel = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    }
    finishDrag(e.pointerId, e.clientX, e.clientY, true);
  };

  const handleSlotClick = useCallback(
    (slotId: string) => {
      if (activeDragRef.current !== null || !selectedPieceId) return;
      if (selectedPieceId === slotId) {
        commitPlacePiece(slotId);
      } else {
        triggerSlotHint(selectedPieceId);
      }
    },
    [selectedPieceId, commitPlacePiece, triggerSlotHint],
  );

  const puzzle = puzzleState.puzzle;
  const placedSet = new Set(puzzleState.placedIds);
  const unplacedPieces = puzzleState.trayOrder
    .filter((id) => !placedSet.has(id))
    .map((id) => puzzle.pieces.find((p) => p.id === id)!)
    .filter(Boolean);

  return (
    <section className="mode-shell" aria-label="Peg Puzzles">
      <div className="mode-topbar">
        <button
          type="button"
          className="circle-btn"
          aria-label="Previous puzzle"
          onClick={() => loadPuzzle(puzzleIndex - 1)}
        >
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path
              d="M20 7 L11 16 L20 25"
              stroke="#2D2A32"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <button
          type="button"
          className="circle-btn"
          aria-label="Reset puzzle"
          onClick={resetPuzzle}
        >
          <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
            <path
              d="M28 18 A10 10 0 1 1 25 10.5"
              stroke="#9B5DE5"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <polygon points="28,6 28,15 19,14" fill="#9B5DE5" />
          </svg>
        </button>

        <button
          type="button"
          className={`circle-btn${puzzleState.complete ? ' circle-btn--pulse' : ''}`}
          aria-label="Next puzzle"
          onClick={() => loadPuzzle(puzzleIndex + 1)}
        >
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path
              d="M12 7 L21 16 L12 25"
              stroke={puzzleState.complete ? '#FFFFFF' : '#2D2A32'}
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      <div className="puzzle-body">
        <div
          className={`puzzle-board-stage${
            puzzleState.complete && puzzle.celebrationAnim === 'shimmer'
              ? ' coloring-stage--shimmer'
              : ''
          }`}
        >
          <PuzzleBoardSvg
            puzzle={puzzle}
            placedIds={puzzleState.placedIds}
            hintSlotId={hintSlotId}
            justPlacedId={justPlacedId}
            complete={puzzleState.complete}
            registerSlotEl={registerSlotEl}
            onSlotClick={handleSlotClick}
          />
        </div>

        <div className="puzzle-tray" role="group" aria-label="Puzzle pieces">
          {unplacedPieces.map((piece) => {
            const isDragging = draggingPieceId === piece.id;
            const isSelected = selectedPieceId === piece.id && !isDragging;
            return (
              <button
                key={piece.id}
                ref={(el) => {
                  trayElsRef.current[piece.id] = el;
                }}
                type="button"
                data-testid={`tray-piece-${piece.id}`}
                data-dragging={String(isDragging)}
                aria-label={piece.label}
                className={`puzzle-tray-piece${
                  isSelected ? ' puzzle-tray-piece--selected' : ''
                }${isDragging ? ' puzzle-tray-piece--dragging' : ''}`}
                onPointerDown={(e) => handleTrayPointerDown(piece.id, e)}
                onPointerMove={handleTrayPointerMove}
                onPointerUp={handleTrayPointerUp}
                onPointerCancel={handleTrayPointerCancel}
                onLostPointerCapture={handleTrayPointerCancel}
              >
                <PiecePreviewSvg piece={piece} />
              </button>
            );
          })}
        </div>
      </div>

      <CelebrationOverlay active={puzzleState.complete} />
    </section>
  );
}
