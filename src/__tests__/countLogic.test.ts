import { createElement } from 'react';
import { describe, it, expect } from 'vitest';
import { act, render, screen, fireEvent } from '@testing-library/react';
import {
  BALLOON_ROUND_SEQUENCE,
  createBalloonRound,
  popBalloon,
  createSortRound,
  evaluateBucketDrop,
  applySortMatch,
} from '../modes/count/countLogic';
import { CountMode } from '../modes/CountMode';

describe('Pop & Count Balloons logic', () => {
  it('cycles through counts 1-10 starting at 3 with bounded positions', () => {
    expect(BALLOON_ROUND_SEQUENCE[0]).toBe(3);
    const countsSeen = new Set<number>();
    for (let i = 0; i < 10; i++) {
      const round = createBalloonRound(i);
      countsSeen.add(round.targetCount);
      expect(round.balloons).toHaveLength(round.targetCount);
      for (const b of round.balloons) {
        expect(b.xPct).toBeGreaterThanOrEqual(12);
        expect(b.xPct).toBeLessThanOrEqual(88);
        expect(b.yPct).toBeGreaterThanOrEqual(18);
        expect(b.yPct).toBeLessThanOrEqual(78);
      }
    }
    expect(countsSeen.size).toBe(10);
  });

  it('handles rapid duplicate pops idempotently and completes on final pop', () => {
    let round = createBalloonRound(0); // 3 balloons
    const [b0, b1, b2] = round.balloons;

    const r1 = popBalloon(round, b0.id);
    expect(r1.poppedNumber).toBe(1);
    expect(r1.justCompleted).toBe(false);
    round = r1.round;

    // Duplicate tap on already popped balloon
    const dup = popBalloon(round, b0.id);
    expect(dup.poppedNumber).toBeNull();
    expect(dup.round.poppedCount).toBe(1);

    round = popBalloon(round, b1.id).round;
    const r3 = popBalloon(round, b2.id);
    expect(r3.poppedNumber).toBe(3);
    expect(r3.justCompleted).toBe(true);
    expect(r3.round.complete).toBe(true);
  });
});

describe('Color Bucket Sort logic', () => {
  it('generates 2-3 high-contrast buckets and 4-6 matching colored items', () => {
    for (let i = 0; i < 6; i++) {
      const round = createSortRound(i);
      expect(round.buckets.length).toBeGreaterThanOrEqual(2);
      expect(round.buckets.length).toBeLessThanOrEqual(3);
      expect(round.items.length).toBeGreaterThanOrEqual(4);
      expect(round.items.length).toBeLessThanOrEqual(6);
      const bucketColors = new Set(round.buckets.map((b) => b.color.id));
      expect(bucketColors.size).toBe(round.buckets.length);
      for (const item of round.items) {
        expect(bucketColors.has(item.color.id)).toBe(true);
      }
    }
  });

  it('evaluates magnetic match, wrong-bucket boing with hintBucketId, and open-space none', () => {
    const round = createSortRound(0);
    const matchingBucket = round.buckets[0];
    const otherBucket = round.buckets[1];
    const item = round.items.find((it) => it.color.id === matchingBucket.color.id)!;

    const bucketRects = {
      [matchingBucket.id]: { left: 100, top: 400, right: 240, bottom: 520 },
      [otherBucket.id]: { left: 400, top: 400, right: 540, bottom: 520 },
    };

    // Slightly outside tight edge (top=400), within 48px magnetic margin -> match!
    const nearMatch = evaluateBucketDrop(item, { x: 170, y: 365 }, bucketRects, 48);
    expect(nearMatch.outcome).toBe('match');
    expect(nearMatch.bucketId).toBe(matchingBucket.id);

    // Dropped onto wrong bucket -> gentle boing with hint pointing to matching bucket
    const wrongDrop = evaluateBucketDrop(item, { x: 470, y: 450 }, bucketRects, 48);
    expect(wrongDrop.outcome).toBe('boing');
    expect(wrongDrop.hintBucketId).toBe(matchingBucket.id);

    // Released in open space -> none
    const openDrop = evaluateBucketDrop(item, { x: 300, y: 120 }, bucketRects, 48);
    expect(openDrop.outcome).toBe('none');
  });

  it('applies sort matches idempotently and completes when all items are sorted', () => {
    let round = createSortRound(0);
    const firstItem = round.items[0];
    const bucket = round.buckets.find((b) => b.color.id === firstItem.color.id)!;

    round = applySortMatch(round, firstItem.id, bucket.id).round;
    const countAfterFirst = round.buckets.find((b) => b.id === bucket.id)!.count;
    expect(countAfterFirst).toBe(1);

    // Duplicate sort on same item does not double increment
    round = applySortMatch(round, firstItem.id, bucket.id).round;
    expect(round.buckets.find((b) => b.id === bucket.id)!.count).toBe(1);

    // Sort remaining items
    let lastJustCompleted = false;
    for (const item of round.items.slice(1)) {
      const b = round.buckets.find((bk) => bk.color.id === item.color.id)!;
      const res = applySortMatch(round, item.id, b.id);
      round = res.round;
      lastJustCompleted = res.justCompleted;
    }
    expect(lastJustCompleted).toBe(true);
    expect(round.complete).toBe(true);
  });
});

describe('CountMode UI', () => {
  it('switches between Pop Balloons and Bucket Sort, supports tap-to-match, and ignores secondary pointer during drag', () => {
    render(createElement(CountMode));
    // Starts in Pop Balloons with 3 balloons
    expect(screen.getAllByTestId(/^balloon-/)).toHaveLength(3);

    // Switch to Bucket Sort tab
    fireEvent.click(screen.getByRole('button', { name: 'Color Bucket Sort' }));
    const items = screen.getAllByTestId(/^sort-item-/);
    expect(items.length).toBeGreaterThanOrEqual(4);

    // Multi-touch isolation: begin dragging item 0 with pointer 1, attempt pointer 2 on item 1
    fireEvent.pointerDown(items[0], { pointerId: 1, clientX: 200, clientY: 200 });
    fireEvent.pointerDown(items[1], { pointerId: 2, clientX: 300, clientY: 200 });
    expect(items[0].getAttribute('data-dragging')).toBe('true');
    expect(items[1].getAttribute('data-dragging')).toBe('false');
    fireEvent.pointerUp(items[0], { pointerId: 1, clientX: 200, clientY: 200 });

    // Tap-to-match fallback: item 0 is now selected after short tap; tap its matching bucket
    const colorId = items[0].getAttribute('data-color-id')!;
    const matchingBucket = screen.getByTestId(`sort-bucket-${colorId}`);
    fireEvent.click(matchingBucket);

    // Item 0 should now be sorted (removed from unsorted items)
    expect(screen.getAllByTestId(/^sort-item-/)).toHaveLength(items.length - 1);
  });

  it('counts simultaneous multi-finger balloon pops without overwriting each other', () => {
    render(createElement(CountMode));
    const balloons = screen.getAllByTestId(/^balloon-/);
    expect(balloons).toHaveLength(3);

    // Pop two different balloons synchronously within one event tick
    act(() => {
      balloons[0].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 }));
      balloons[1].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 2 }));
    });

    expect(screen.getAllByTestId(/^balloon-/)).toHaveLength(1);
  });
});
