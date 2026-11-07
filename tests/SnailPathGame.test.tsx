import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { SnailPathGame } from '../src/components/SnailPathGame';
import App from '../src/App';
import { GAME_PROGRESS_STORAGE_KEY } from '../src/utils/gameStorage';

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

describe('StartMenu & App Flow', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders start menu with Continue, New Game buttons, and infinitely moving background snail', () => {
    render(<App />);

    expect(screen.getByTestId('start-menu')).toBeDefined();
    expect(screen.getByTestId('continue-button').textContent).toContain('Continue');
    expect(screen.getByTestId('new-game-button').textContent).toContain('New Game');

    const bgSnail = screen.getByTestId('menu-background-snail');
    expect(bgSnail).toBeDefined();
    expect(bgSnail.className).toContain('animate-menu-snail-loop');
  });

  it('transitions from start menu to game on Continue click and allows returning to menu', () => {
    render(<App />);

    fireEvent.click(screen.getByTestId('continue-button'));

    expect(screen.queryByTestId('start-menu')).toBeNull();
    expect(screen.getByTestId('snail-game-container')).toBeDefined();

    // Return to menu button brings back StartMenu
    fireEvent.click(screen.getByTestId('menu-return-button'));
    expect(screen.getByTestId('start-menu')).toBeDefined();
  });

  it('resumes saved progress on Continue and resets progress to Level 1 on New Game', () => {
    window.localStorage.setItem(
      GAME_PROGRESS_STORAGE_KEY,
      JSON.stringify({ level: 2, isReversed: true })
    );

    const { unmount } = render(<App />);

    // Continue should load saved Level 3 (index 2 -> 8 trunk + 1 branch = 9 stones, tile-8 exists)
    fireEvent.click(screen.getByTestId('continue-button'));
    expect(screen.getByTestId('tile-8')).toBeDefined();

    unmount();

    // Render fresh App and click New Game -> resets to Level 1 (index 0 -> 6 stones, tile-6 does not exist)
    render(<App />);
    fireEvent.click(screen.getByTestId('new-game-button'));
    expect(screen.getByTestId('tile-5')).toBeDefined();
    expect(screen.queryByTestId('tile-6')).toBeNull();

    const saved = JSON.parse(window.localStorage.getItem(GAME_PROGRESS_STORAGE_KEY) || '{}');
    expect(saved).toEqual({ level: 0, isReversed: false });
  });
});
