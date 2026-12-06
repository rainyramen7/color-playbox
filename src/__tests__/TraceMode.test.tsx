import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TraceMode } from '../modes/TraceMode';

function mockCanvasBox(canvas: HTMLCanvasElement) {
  vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    right: 500,
    bottom: 500,
    width: 500,
    height: 500,
    toJSON: () => ({}),
  });
}

describe('TraceMode', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders ABC/123 toggles, prev/next buttons, a canvas, and no color picker', () => {
    render(<TraceMode />);
    expect(screen.getByRole('button', { name: 'ABC' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '123' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Next' })).toBeTruthy();
    const canvas = screen.getByTestId('trace-canvas');
    expect(canvas.tagName).toBe('CANVAS');
    expect(canvas.getAttribute('data-character')).toBe('A');
    expect(screen.queryByTestId('color-picker')).toBeNull();
  });

  it('switches decks cleanly between ABC and 123 and advances with Next/Previous', () => {
    render(<TraceMode />);
    const canvas = screen.getByTestId('trace-canvas');
    expect(canvas.getAttribute('data-character')).toBe('A');

    fireEvent.click(screen.getByRole('button', { name: '123' }));
    expect(canvas.getAttribute('data-character')).toBe('1');

    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(canvas.getAttribute('data-character')).toBe('2');

    fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
    expect(canvas.getAttribute('data-character')).toBe('1');

    fireEvent.click(screen.getByRole('button', { name: 'ABC' }));
    expect(canvas.getAttribute('data-character')).toBe('A');
  });

  it('ignores a secondary pointer while a primary pointer is active (multi-touch isolation)', () => {
    render(<TraceMode />);
    // Switch to '1' (single stroke) for clean coverage assertion
    fireEvent.click(screen.getByRole('button', { name: '123' }));
    const canvas = screen.getByTestId('trace-canvas') as HTMLCanvasElement;
    mockCanvasBox(canvas);
    expect(canvas.getAttribute('data-character')).toBe('1');
    expect(canvas.getAttribute('data-filled')).toBe('0');

    // Primary pointer rests off-track near corner
    fireEvent.pointerDown(canvas, { pointerId: 1, clientX: 10, clientY: 10 });
    // Secondary pointer tries to trace along the vertical bar of '1' (x=0.54 -> 270)
    fireEvent.pointerDown(canvas, { pointerId: 2, clientX: 270, clientY: 100 });
    fireEvent.pointerMove(canvas, { pointerId: 2, clientX: 270, clientY: 250 });
    fireEvent.pointerMove(canvas, { pointerId: 2, clientX: 270, clientY: 400 });
    expect(canvas.getAttribute('data-filled')).toBe('0');

    // Lift primary pointer; now pointer 2 can start a fresh trace
    fireEvent.pointerUp(canvas, { pointerId: 1, clientX: 10, clientY: 10 });
    fireEvent.pointerDown(canvas, { pointerId: 2, clientX: 270, clientY: 250 });
    expect(Number(canvas.getAttribute('data-filled'))).toBeGreaterThan(0);
  });

  it('handles rapid Next clicks cleanly without skipping or stalling', () => {
    render(<TraceMode />);
    const canvas = screen.getByTestId('trace-canvas');
    const nextBtn = screen.getByRole('button', { name: 'Next' });

    fireEvent.click(nextBtn);
    fireEvent.click(nextBtn);
    fireEvent.click(nextBtn);
    expect(canvas.getAttribute('data-character')).toBe('D');
  });
});
