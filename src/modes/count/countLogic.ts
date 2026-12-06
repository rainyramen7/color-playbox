import { TODDLER_PALETTE, type ColorSwatch } from '../../palette';

export const BALLOON_ROUND_SEQUENCE: readonly number[] = [3, 4, 5, 6, 7, 8, 9, 10, 1, 2];

export interface BalloonItem {
  id: string;
  xPct: number;
  yPct: number;
  color: ColorSwatch;
  popped: boolean;
  poppedNumber?: number;
}

export interface BalloonRound {
  targetCount: number;
  poppedCount: number;
  balloons: BalloonItem[];
  complete: boolean;
}

export function createBalloonRound(roundIndex: number): BalloonRound {
  const safeIndex = ((roundIndex % BALLOON_ROUND_SEQUENCE.length) + BALLOON_ROUND_SEQUENCE.length) % BALLOON_ROUND_SEQUENCE.length;
  const targetCount = BALLOON_ROUND_SEQUENCE[safeIndex];

  const cols = targetCount <= 3 ? targetCount : targetCount <= 6 ? Math.ceil(targetCount / 2) : Math.ceil(targetCount / 2);
  const rows = targetCount <= 3 ? 1 : 2;
  const balloons: BalloonItem[] = [];

  for (let i = 0; i < targetCount; i++) {
    const row = Math.floor(i / cols);
    const itemsInRow = row === rows - 1 ? targetCount - row * cols : cols;
    const col = i % cols;
    const xStep = itemsInRow === 1 ? 0 : 68 / (itemsInRow - 1);
    const baseX = itemsInRow === 1 ? 50 : 16 + col * xStep;
    const baseY = rows === 1 ? 48 : row === 0 ? 31 : 64;
    const jitterX = (((i * 17 + roundIndex * 7) % 7) - 3) * 1.1;
    const jitterY = (((i * 13 + roundIndex * 11) % 7) - 3) * 1.4;

    balloons.push({
      id: `r${roundIndex}-b${i}`,
      xPct: Math.max(14, Math.min(86, baseX + jitterX)),
      yPct: Math.max(20, Math.min(76, baseY + jitterY)),
      color: TODDLER_PALETTE[(i * 2 + roundIndex * 3) % TODDLER_PALETTE.length],
      popped: false,
    });
  }

  return {
    targetCount,
    poppedCount: 0,
    balloons,
    complete: false,
  };
}

export function popBalloon(
  round: BalloonRound,
  balloonId: string,
): { round: BalloonRound; poppedNumber: number | null; justCompleted: boolean } {
  const target = round.balloons.find((b) => b.id === balloonId);
  if (!target || target.popped) {
    return { round, poppedNumber: null, justCompleted: false };
  }

  const nextPoppedCount = round.poppedCount + 1;
  const nextBalloons = round.balloons.map((b) =>
    b.id === balloonId ? { ...b, popped: true, poppedNumber: nextPoppedCount } : b,
  );
  const complete = nextPoppedCount >= round.targetCount;

  return {
    round: {
      targetCount: round.targetCount,
      poppedCount: nextPoppedCount,
      balloons: nextBalloons,
      complete,
    },
    poppedNumber: nextPoppedCount,
    justCompleted: complete && !round.complete,
  };
}

export type SortShape = 'star' | 'heart' | 'circle' | 'square';

export interface SortBucket {
  id: string;
  color: ColorSwatch;
  count: number;
}

export interface SortItem {
  id: string;
  shape: SortShape;
  color: ColorSwatch;
  xPct: number;
  yPct: number;
  sorted: boolean;
}

export interface SortRound {
  buckets: SortBucket[];
  items: SortItem[];
  complete: boolean;
}

export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

const HIGH_CONTRAST_COMBOS: readonly (readonly string[])[] = [
  ['coral', 'royal'],
  ['coral', 'royal', 'marigold'],
  ['emerald', 'purple', 'tangerine'],
  ['magenta', 'sky', 'lime'],
  ['royal', 'tangerine'],
  ['purple', 'marigold', 'emerald'],
];

const SORT_SHAPES: readonly SortShape[] = ['star', 'heart', 'circle', 'square'];

export function createSortRound(roundIndex: number): SortRound {
  const safeIndex = ((roundIndex % HIGH_CONTRAST_COMBOS.length) + HIGH_CONTRAST_COMBOS.length) % HIGH_CONTRAST_COMBOS.length;
  const comboIds = HIGH_CONTRAST_COMBOS[safeIndex];

  const buckets: SortBucket[] = comboIds.map((colorId) => {
    const color = TODDLER_PALETTE.find((c) => c.id === colorId) ?? TODDLER_PALETTE[0];
    return {
      id: color.id,
      color,
      count: 0,
    };
  });

  const itemCount = buckets.length === 2 ? 4 : roundIndex % 2 === 0 ? 5 : 6;
  const rawColors: ColorSwatch[] = [];
  for (let i = 0; i < itemCount; i++) {
    rawColors.push(buckets[i % buckets.length].color);
  }
  // Deterministic shuffle so same colors aren't strictly grouped together
  const shuffledColors = rawColors
    .map((c, idx) => ({ c, key: (idx * 5 + roundIndex * 3) % itemCount }))
    .sort((a, b) => a.key - b.key)
    .map((entry) => entry.c);

  const items: SortItem[] = shuffledColors.map((color, i) => {
    const cols = Math.min(itemCount, 3);
    const row = Math.floor(i / cols);
    const itemsInRow = row === 1 ? itemCount - cols : cols;
    const col = i % cols;
    const xStep = itemsInRow === 1 ? 0 : 64 / (itemsInRow - 1);
    const xPct = itemsInRow === 1 ? 50 : 18 + col * xStep;
    const yPct = itemCount <= 3 ? 28 : row === 0 ? 22 : 46;

    return {
      id: `s${roundIndex}-i${i}`,
      shape: SORT_SHAPES[(i + roundIndex) % SORT_SHAPES.length],
      color,
      xPct,
      yPct,
      sorted: false,
    };
  });

  return {
    buckets,
    items,
    complete: false,
  };
}

export function evaluateBucketDrop(
  item: SortItem,
  point: { x: number; y: number },
  bucketRects: Record<string, Rect>,
  magnetMargin = 48,
): { outcome: 'match' | 'boing' | 'none'; bucketId?: string; hintBucketId?: string } {
  const entries = Object.entries(bucketRects);
  if (entries.length === 0) return { outcome: 'none' };

  // First check matching bucket with generous magnetic margin
  const matchRect = bucketRects[item.color.id];
  if (matchRect) {
    if (
      point.x >= matchRect.left - magnetMargin &&
      point.x <= matchRect.right + magnetMargin &&
      point.y >= matchRect.top - magnetMargin &&
      point.y <= matchRect.bottom + magnetMargin
    ) {
      return { outcome: 'match', bucketId: item.color.id };
    }
  }

  // Otherwise check if dropped over a non-matching bucket
  for (const [bucketId, rect] of entries) {
    if (bucketId === item.color.id) continue;
    if (
      point.x >= rect.left - 16 &&
      point.x <= rect.right + 16 &&
      point.y >= rect.top - 16 &&
      point.y <= rect.bottom + 16
    ) {
      return { outcome: 'boing', bucketId, hintBucketId: item.color.id };
    }
  }

  return { outcome: 'none' };
}

export function applySortMatch(
  round: SortRound,
  itemId: string,
  bucketId: string,
): { round: SortRound; justCompleted: boolean } {
  const item = round.items.find((it) => it.id === itemId);
  if (!item || item.sorted || item.color.id !== bucketId) {
    return { round, justCompleted: false };
  }

  const nextItems = round.items.map((it) => (it.id === itemId ? { ...it, sorted: true } : it));
  const nextBuckets = round.buckets.map((b) =>
    b.id === bucketId ? { ...b, count: b.count + 1 } : b,
  );
  const complete = nextItems.every((it) => it.sorted);

  return {
    round: {
      buckets: nextBuckets,
      items: nextItems,
      complete,
    },
    justCompleted: complete && !round.complete,
  };
}
