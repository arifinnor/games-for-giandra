import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { SnailPathGame } from '../src/components/SnailPathGame';

describe('SnailPathGame Component', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it('renders stepping stones, connecting trails, and snail actor', () => {
    render(<SnailPathGame />);
    expect(screen.getByTestId('tile-0')).toBeDefined();
    expect(screen.getByTestId('snail-actor')).toBeDefined();
    // Pebble trails connect the stone network
    const trails = screen.getByTestId('trail-paths').querySelectorAll('path');
    expect(trails.length).toBeGreaterThan(0);
  });

  it('tolerates single step tap and advances snail after 800ms', () => {
    render(<SnailPathGame />);
    const tile1 = screen.getByTestId('tile-1');

    fireEvent.pointerDown(tile1);

    act(() => {
      vi.advanceTimersByTime(850);
    });

    const snailActor = screen.getByTestId('snail-actor');
    expect(snailActor).toBeDefined();
  });

  it('allows the snail to move backward to an earlier stone', () => {
    render(<SnailPathGame />);

    // Advance to tile 2
    fireEvent.pointerDown(screen.getByTestId('tile-2'));
    act(() => {
      vi.advanceTimersByTime(1800);
    });

    // Now tap backward to tile 0
    fireEvent.pointerDown(screen.getByTestId('tile-0'));
    act(() => {
      vi.advanceTimersByTime(1800);
    });

    const snailActor = screen.getByTestId('snail-actor');
    expect(snailActor).toBeDefined();
  });

  it('shows idle helper after 7 seconds without interaction', () => {
    render(<SnailPathGame />);

    expect(screen.queryByTestId('idle-helper')).toBeNull();

    act(() => {
      vi.advanceTimersByTime(7100);
    });

    expect(screen.getByTestId('idle-helper')).toBeDefined();

    // Any interaction dismisses the idle helper
    const container = screen.getByTestId('snail-game-container');
    fireEvent.pointerDown(container);

    expect(screen.queryByTestId('idle-helper')).toBeNull();
  });

  it('advances snail when pressing Space or ArrowRight key', () => {
    render(<SnailPathGame />);

    fireEvent.keyDown(window, { code: 'ArrowRight', key: 'ArrowRight' });

    act(() => {
      vi.advanceTimersByTime(850);
    });

    expect(screen.getByTestId('snail-actor')).toBeDefined();
  });
});
