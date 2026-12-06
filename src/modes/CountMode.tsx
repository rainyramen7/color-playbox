import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { CelebrationOverlay } from '../components/CelebrationOverlay';
import {
  applySortMatch,
  createBalloonRound,
  createSortRound,
  evaluateBucketDrop,
  popBalloon,
  type BalloonRound,
  type Rect,
  type SortItem,
  type SortRound,
  type SortShape,
} from './count/countLogic';

type CountSubMode = 'balloons' | 'sort';

interface PopBadge {
  id: number;
  xPct: number;
  yPct: number;
  num: number;
  colorHex: string;
}

interface ActiveDrag {
  itemId: string;
  pointerId: number;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  moved: boolean;
}

const ShapeSvg = memo(function ShapeSvg({ shape, hex }: { shape: SortShape; hex: string }) {
  return (
    <svg width="86" height="86" viewBox="0 0 100 100" aria-hidden="true">
      {shape === 'star' && (
        <polygon
          points="50,8 62,36 92,38 69,58 76,88 50,72 24,88 31,58 8,38 38,36"
          fill={hex}
          stroke="#2D2A32"
          strokeWidth="6"
          strokeLinejoin="round"
        />
      )}
      {shape === 'heart' && (
        <path
          d="M50 86 C50 86 12 62 12 34 C12 20 23 11 35 11 C42 11 47 15 50 20 C53 15 58 11 65 11 C77 11 88 20 88 34 C88 62 50 86 50 86 Z"
          fill={hex}
          stroke="#2D2A32"
          strokeWidth="6"
          strokeLinejoin="round"
        />
      )}
      {shape === 'circle' && (
        <>
          <circle cx="50" cy="50" r="38" fill={hex} stroke="#2D2A32" strokeWidth="6" />
          <circle cx="36" cy="34" r="9" fill="rgba(255,255,255,0.45)" />
        </>
      )}
      {shape === 'square' && (
        <rect
          x="14"
          y="14"
          width="72"
          height="72"
          rx="18"
          fill={hex}
          stroke="#2D2A32"
          strokeWidth="6"
        />
      )}
    </svg>
  );
});

export function CountMode() {
  const [subMode, setSubMode] = useState<CountSubMode>('balloons');

  // Pop & Count Balloons state
  const [balloonRoundIdx, setBalloonRoundIdx] = useState(0);
  const balloonRoundIdxRef = useRef(0);
  const [balloonRound, setBalloonRound] = useState<BalloonRound>(() => createBalloonRound(0));
  const balloonRoundRef = useRef(balloonRound);
  balloonRoundRef.current = balloonRound;
  const [popBadges, setPopBadges] = useState<PopBadge[]>([]);
  const badgeIdRef = useRef(0);

  // Color Bucket Sort state
  const [sortRoundIdx, setSortRoundIdx] = useState(0);
  const sortRoundIdxRef = useRef(0);
  const [sortRound, setSortRound] = useState<SortRound>(() => createSortRound(0));
  const sortRoundRef = useRef(sortRound);
  sortRoundRef.current = sortRound;
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [draggingItemId, setDraggingItemId] = useState<string | null>(null);
  const [hintBucketId, setHintBucketId] = useState<string | null>(null);

  const activeDragRef = useRef<ActiveDrag | null>(null);
  const itemElsRef = useRef<Record<string, HTMLButtonElement | null>>({});
  const bucketElsRef = useRef<Record<string, HTMLButtonElement | null>>({});
  const nextTimerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);

  const clearNextTimer = useCallback(() => {
    if (nextTimerRef.current !== null) {
      window.clearTimeout(nextTimerRef.current);
      nextTimerRef.current = null;
    }
  }, []);

  const clearHintTimer = useCallback(() => {
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
  }, []);

  const advanceBalloonRound = useCallback(() => {
    clearNextTimer();
    const next = balloonRoundIdxRef.current + 1;
    balloonRoundIdxRef.current = next;
    const fresh = createBalloonRound(next);
    balloonRoundRef.current = fresh;
    setBalloonRoundIdx(next);
    setBalloonRound(fresh);
    setPopBadges([]);
  }, [clearNextTimer]);

  const advanceSortRound = useCallback(() => {
    clearNextTimer();
    clearHintTimer();
    activeDragRef.current = null;
    setDraggingItemId(null);
    setSelectedItemId(null);
    setHintBucketId(null);
    const next = sortRoundIdxRef.current + 1;
    sortRoundIdxRef.current = next;
    const fresh = createSortRound(next);
    sortRoundRef.current = fresh;
    setSortRoundIdx(next);
    setSortRound(fresh);
  }, [clearNextTimer, clearHintTimer]);

  useEffect(() => {
    return () => {
      clearNextTimer();
      clearHintTimer();
    };
  }, [clearNextTimer, clearHintTimer]);

  useEffect(() => {
    clearNextTimer();
    if (subMode === 'balloons' && balloonRound.complete) {
      nextTimerRef.current = window.setTimeout(advanceBalloonRound, 2500);
    } else if (subMode === 'sort' && sortRound.complete) {
      nextTimerRef.current = window.setTimeout(advanceSortRound, 2500);
    }
    return clearNextTimer;
  }, [
    subMode,
    balloonRound.complete,
    sortRound.complete,
    advanceBalloonRound,
    advanceSortRound,
    clearNextTimer,
  ]);

  const switchSubMode = (next: CountSubMode) => {
    clearNextTimer();
    clearHintTimer();
    activeDragRef.current = null;
    setDraggingItemId(null);
    setSelectedItemId(null);
    setHintBucketId(null);
    setSubMode(next);
  };

  const handlePopBalloon = (balloonId: string) => {
    const currentRound = balloonRoundRef.current;
    const target = currentRound.balloons.find((b) => b.id === balloonId);
    const { round: nextRound, poppedNumber } = popBalloon(currentRound, balloonId);
    if (poppedNumber === null || !target) return;

    balloonRoundRef.current = nextRound;
    setBalloonRound(nextRound);
    const id = ++badgeIdRef.current;
    setPopBadges((prev) => [
      ...prev.slice(-8),
      { id, xPct: target.xPct, yPct: target.yPct, num: poppedNumber, colorHex: target.color.hex },
    ]);
  };

  const triggerBucketHint = (bucketId: string) => {
    clearHintTimer();
    setHintBucketId(bucketId);
    hintTimerRef.current = window.setTimeout(() => {
      setHintBucketId((cur) => (cur === bucketId ? null : cur));
      hintTimerRef.current = null;
    }, 1100);
  };

  const getBucketRects = (): Record<string, Rect> => {
    const rects: Record<string, Rect> = {};
    for (const [id, el] of Object.entries(bucketElsRef.current)) {
      if (el) {
        const r = el.getBoundingClientRect();
        rects[id] = { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      }
    }
    return rects;
  };

  const handleSortItemPointerDown = (item: SortItem, e: React.PointerEvent<HTMLButtonElement>) => {
    if (item.sorted || activeDragRef.current !== null) return;
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore synthetic PointerEvents
    }
    activeDragRef.current = {
      itemId: item.id,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      dx: 0,
      dy: 0,
      moved: false,
    };
    setDraggingItemId(item.id);
    setSelectedItemId(item.id);
  };

  const handleSortItemPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = activeDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    drag.dx = dx;
    drag.dy = dy;
    if (!drag.moved && Math.hypot(dx, dy) > 10) {
      drag.moved = true;
    }
    // Direct GPU-composited transform mutation: zero React re-renders during drag!
    const el = itemElsRef.current[drag.itemId];
    if (el) {
      el.style.transform = `translate3d(-50%, -50%, 0) translate3d(${dx}px, ${dy}px, 0) scale(1.18)`;
    }
  };

  const handleSortItemPointerEnd = (item: SortItem, e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = activeDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    }
    activeDragRef.current = null;
    setDraggingItemId(null);

    if (drag.moved) {
      const result = evaluateBucketDrop(item, { x: e.clientX, y: e.clientY }, getBucketRects(), 48);
      if (result.outcome === 'match' && result.bucketId) {
        const applied = applySortMatch(sortRoundRef.current, item.id, result.bucketId);
        sortRoundRef.current = applied.round;
        setSortRound(applied.round);
        setSelectedItemId(null);
      } else {
        // Smoothly snap back to resting position
        const el = itemElsRef.current[item.id];
        if (el) {
          el.style.transform = 'translate3d(-50%, -50%, 0) scale(1)';
        }
        if (result.outcome === 'boing' && result.hintBucketId) {
          triggerBucketHint(result.hintBucketId);
        }
      }
    } else {
      setSelectedItemId(item.id);
    }
  };

  const handleBucketClick = (bucketId: string) => {
    if (!selectedItemId) return;
    const currentRound = sortRoundRef.current;
    const selected = currentRound.items.find((it) => it.id === selectedItemId && !it.sorted);
    if (!selected) return;

    if (selected.color.id === bucketId) {
      const applied = applySortMatch(currentRound, selected.id, bucketId);
      sortRoundRef.current = applied.round;
      setSortRound(applied.round);
      setSelectedItemId(null);
    } else {
      triggerBucketHint(selected.color.id);
    }
  };

  const isCelebrating = subMode === 'balloons' ? balloonRound.complete : sortRound.complete;

  return (
    <section className="mode-shell" aria-label="Count and Color">
      <div className="mode-topbar">
        <button
          type="button"
          className={`pill-btn${subMode === 'balloons' ? ' pill-btn--active' : ''}`}
          aria-label="Pop and Count Balloons"
          onClick={() => switchSubMode('balloons')}
        >
          <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
            <ellipse cx="18" cy="14" rx="10" ry="12" fill="#FF4D6D" stroke="#2D2A32" strokeWidth="2.8" />
            <path d="M18 26 Q16 31 20 34" stroke="#2D2A32" strokeWidth="2.5" strokeLinecap="round" />
            <text x="18" y="19" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="900">1</text>
          </svg>
        </button>

        <button
          type="button"
          className={`pill-btn${subMode === 'sort' ? ' pill-btn--active' : ''}`}
          aria-label="Color Bucket Sort"
          onClick={() => switchSubMode('sort')}
        >
          <svg width="36" height="34" viewBox="0 0 40 36" fill="none" aria-hidden="true">
            <polygon points="7,12 33,12 29,31 11,31" fill="#2EC4B6" stroke="#2D2A32" strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M12 12 C12 4 28 4 28 12" stroke="#2D2A32" strokeWidth="2.8" fill="none" />
          </svg>
        </button>

        <div style={{ width: 8 }} />

        <button
          type="button"
          className={`circle-btn${isCelebrating ? ' circle-btn--pulse' : ''}`}
          aria-label="Next round"
          onClick={subMode === 'balloons' ? advanceBalloonRound : advanceSortRound}
        >
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path
              d="M12 7 L21 16 L12 25"
              stroke={isCelebrating ? '#FFFFFF' : '#2D2A32'}
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {subMode === 'balloons' && (
        <div className="count-stage" data-testid="balloons-stage" data-round={balloonRoundIdx}>
          <div className="bead-bar" aria-label="Count progress">
            {balloonRound.balloons.map((b, idx) => {
              const lit = idx < balloonRound.poppedCount;
              const litBalloon = balloonRound.balloons.find((item) => item.poppedNumber === idx + 1);
              return (
                <span
                  key={b.id}
                  className={`bead-dot${lit ? ' bead-dot--lit' : ''}`}
                  style={lit && litBalloon ? { backgroundColor: litBalloon.color.hex } : undefined}
                />
              );
            })}
          </div>

          {balloonRound.balloons.map((balloon, idx) => {
            if (balloon.popped) return null;
            return (
              <button
                key={balloon.id}
                type="button"
                data-testid={`balloon-${balloon.id}`}
                aria-label="Pop balloon"
                className="balloon-btn"
                style={{
                  left: `${balloon.xPct}%`,
                  top: `${balloon.yPct}%`,
                }}
                onPointerDown={() => handlePopBalloon(balloon.id)}
              >
                <svg
                  className="balloon-svg"
                  style={{ animationDelay: `${(idx % 5) * 0.35}s` }}
                  viewBox="0 0 110 140"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M55 102 Q48 118 58 134"
                    stroke="#2D2A32"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  <polygon points="48,98 62,98 55,107" fill={balloon.color.hex} stroke="#2D2A32" strokeWidth="3.5" strokeLinejoin="round" />
                  <ellipse
                    cx="55"
                    cy="52"
                    rx="42"
                    ry="48"
                    fill={balloon.color.hex}
                    stroke="#2D2A32"
                    strokeWidth="5.5"
                  />
                  <ellipse cx="38" cy="34" rx="10" ry="16" fill="rgba(255,255,255,0.45)" transform="rotate(-18 38 34)" />
                </svg>
              </button>
            );
          })}

          {popBadges.map((badge) => (
            <div
              key={badge.id}
              className="number-pop"
              style={{
                left: `${badge.xPct}%`,
                top: `${badge.yPct}%`,
                color: badge.colorHex,
              }}
              onAnimationEnd={() => {
                setPopBadges((prev) => prev.filter((b) => b.id !== badge.id));
              }}
            >
              {badge.num}
            </div>
          ))}

          {balloonRound.complete && (
            <div
              data-testid="balloon-total-celebration"
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none',
              }}
            >
              <span className="balloon-total-num">{balloonRound.targetCount}</span>
            </div>
          )}
        </div>
      )}

      {subMode === 'sort' && (
        <div className="count-stage" data-testid="sort-stage" data-round={sortRoundIdx}>
          {sortRound.items.map((item) => {
            if (item.sorted) return null;
            const isDragging = draggingItemId === item.id;
            const isSelected = selectedItemId === item.id && !isDragging;
            const active = activeDragRef.current;
            const tx = isDragging && active ? active.dx : 0;
            const ty = isDragging && active ? active.dy : 0;

            return (
              <button
                key={item.id}
                ref={(el) => {
                  itemElsRef.current[item.id] = el;
                }}
                type="button"
                data-testid={`sort-item-${item.id}`}
                data-color-id={item.color.id}
                data-dragging={String(isDragging)}
                aria-label={`${item.color.name} ${item.shape}`}
                className={`sort-item-btn${isSelected ? ' sort-item-btn--selected' : ''}`}
                style={{
                  left: `${item.xPct}%`,
                  top: `${item.yPct}%`,
                  transform: `translate3d(-50%, -50%, 0) translate3d(${tx}px, ${ty}px, 0) scale(${
                    isDragging ? 1.18 : isSelected ? 1.12 : 1
                  })`,
                  zIndex: isDragging ? 30 : isSelected ? 12 : 5,
                  transition: isDragging ? 'none' : undefined,
                }}
                onPointerDown={(e) => handleSortItemPointerDown(item, e)}
                onPointerMove={handleSortItemPointerMove}
                onPointerUp={(e) => handleSortItemPointerEnd(item, e)}
                onPointerCancel={(e) => handleSortItemPointerEnd(item, e)}
                onLostPointerCapture={(e) => handleSortItemPointerEnd(item, e)}
              >
                <ShapeSvg shape={item.shape} hex={item.color.hex} />
              </button>
            );
          })}

          <div className="sort-buckets-row">
            {sortRound.buckets.map((bucket) => {
              const isHinted = hintBucketId === bucket.id;
              return (
                <button
                  key={bucket.id}
                  ref={(el) => {
                    bucketElsRef.current[bucket.id] = el;
                  }}
                  type="button"
                  data-testid={`sort-bucket-${bucket.id}`}
                  aria-label={`${bucket.color.name} bucket`}
                  className={`sort-bucket${isHinted ? ' sort-bucket--hint' : ''}${
                    sortRound.complete ? ' sort-bucket--dance' : ''
                  }`}
                  onClick={() => handleBucketClick(bucket.id)}
                >
                  <svg width="100%" height="100%" viewBox="0 0 170 145" fill="none" aria-hidden="true">
                    <path
                      d="M42 36 C42 6 128 6 128 36"
                      stroke="#2D2A32"
                      strokeWidth="7"
                      strokeLinecap="round"
                    />
                    <polygon
                      points="24,36 146,36 130,134 40,134"
                      fill={bucket.color.hex}
                      stroke="#2D2A32"
                      strokeWidth="7"
                      strokeLinejoin="round"
                    />
                    <rect
                      x="18"
                      y="28"
                      width="134"
                      height="20"
                      rx="10"
                      fill={bucket.color.lightHex}
                      stroke="#2D2A32"
                      strokeWidth="6"
                    />
                    <circle cx="64" cy="80" r="7" fill="#2D2A32" />
                    <circle cx="106" cy="80" r="7" fill="#2D2A32" />
                    <path
                      d="M66 98 Q85 114 104 98"
                      stroke="#2D2A32"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <CelebrationOverlay active={isCelebrating} />
    </section>
  );
}
