import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { SnailPathGame } from '../src/components/SnailPathGame';
import { PondScene } from '../src/components/PondScene';
import { calmAudio } from '../src/audio';
import App from '../src/App';
import { GAME_PROGRESS_STORAGE_KEY } from '../src/utils/gameStorage';

describe('SnailPathGame Component', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1024 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 768 });
  });

  it('lays the path top-to-bottom in portrait and re-flows on rotation', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 390 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 844 });

    render(<SnailPathGame />);
    const tile0 = screen.getByTestId('tile-0');
    const tile5 = screen.getByTestId('tile-5');

    expect(tile0.style.top).toBe('14%');
    expect(tile5.style.top).toBe('86%');

    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1024 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 768 });

    act(() => {
      window.dispatchEvent(new Event('resize'));
    });

    expect(tile0.style.left).toBe('14%');
    expect(tile5.style.left).toBe('86%');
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
    expect(snailActor.style.left).toBe(tile1.style.left);
  });

  it('allows the snail to move backward to an earlier stone', () => {
    render(<SnailPathGame />);
    const tile0 = screen.getByTestId('tile-0');
    const tile1 = screen.getByTestId('tile-1');
    const tile2 = screen.getByTestId('tile-2');
    const snailActor = screen.getByTestId('snail-actor');

    // Advance to tile 1
    fireEvent.pointerDown(tile1);
    act(() => {
      vi.advanceTimersByTime(850);
    });
    expect(snailActor.style.left).toBe(tile1.style.left);

    // Advance to tile 2
    fireEvent.pointerDown(tile2);
    act(() => {
      vi.advanceTimersByTime(850);
    });
    expect(snailActor.style.left).toBe(tile2.style.left);

    // Now tap backward toward tile 0 (takes 1 step back to tile 1)
    fireEvent.pointerDown(tile0);
    act(() => {
      vi.advanceTimersByTime(850);
    });
    expect(snailActor.style.left).toBe(tile1.style.left);

    // Tap backward again to return to tile 0
    fireEvent.pointerDown(tile0);
    act(() => {
      vi.advanceTimersByTime(850);
    });
    expect(snailActor.style.left).toBe(tile0.style.left);
  });

  it('advances only a single step toward distant destination on single click', () => {
    render(<SnailPathGame />);
    const tile0 = screen.getByTestId('tile-0');
    const tile1 = screen.getByTestId('tile-1');
    const tile4 = screen.getByTestId('tile-4');
    const snailActor = screen.getByTestId('snail-actor');

    expect(snailActor.style.left).toBe(tile0.style.left);

    // Click distant tile-4 from tile-0
    fireEvent.pointerDown(tile4);

    // After 850ms, snail completes first step to tile-1
    act(() => {
      vi.advanceTimersByTime(850);
    });
    expect(snailActor.style.left).toBe(tile1.style.left);

    // Even after advancing timers another 2400ms, snail remains stopped at tile-1
    act(() => {
      vi.advanceTimersByTime(2400);
    });
    expect(snailActor.style.left).toBe(tile1.style.left);
  });

  it('overrides queued step with latest input received mid-step', () => {
    render(<SnailPathGame />);
    const tile0 = screen.getByTestId('tile-0');
    const tile1 = screen.getByTestId('tile-1');
    const tile5 = screen.getByTestId('tile-5');
    const snailActor = screen.getByTestId('snail-actor');

    // Click tile-1 to start 800ms step 0 -> 1
    fireEvent.pointerDown(tile1);

    // Mid-step at 200ms: actively moving toward tile-1
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(snailActor.style.left).toBe(tile1.style.left);

    // While mid-step, click distant tile-5 (which would head toward tile-2 next),
    // then override by clicking tile-0 instead.
    fireEvent.pointerDown(tile5);
    fireEvent.pointerDown(tile0);

    // Advance by 650ms (850ms total from start): first hop completes at tile-1,
    // and overridden next step immediately begins heading back to tile-0 (targetTileIndex becomes 0, NOT tile-2 toward tile-5).
    act(() => {
      vi.advanceTimersByTime(650);
    });
    expect(snailActor.style.left).toBe(tile0.style.left);

    // Complete step back to tile-0 (850ms)
    act(() => {
      vi.advanceTimersByTime(850);
    });
    expect(snailActor.style.left).toBe(tile0.style.left);

    // Snail remains stopped at tile-0, having not continued toward tile-5
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(snailActor.style.left).toBe(tile0.style.left);
  });

  it('cancels queued step when clicking the currently in-flight target stone', () => {
    render(<SnailPathGame />);
    const tile1 = screen.getByTestId('tile-1');
    const tile2 = screen.getByTestId('tile-2');
    const snailActor = screen.getByTestId('snail-actor');

    // Step towards tile-1
    fireEvent.pointerDown(tile1);

    // Mid-step, queue next step to tile-2
    act(() => {
      vi.advanceTimersByTime(200);
    });
    fireEvent.pointerDown(tile2);

    // Then click in-flight target tile-1 to stop there
    fireEvent.pointerDown(tile1);

    // Finish first step (at 850ms total)
    act(() => {
      vi.advanceTimersByTime(650);
    });
    expect(snailActor.style.left).toBe(tile1.style.left);

    // Snail should remain stopped at tile-1 and not proceed to tile-2
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(snailActor.style.left).toBe(tile1.style.left);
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

  it('advances snail by a single step when pressing Space or ArrowRight key', () => {
    render(<SnailPathGame />);
    const tile1 = screen.getByTestId('tile-1');
    const snailActor = screen.getByTestId('snail-actor');

    fireEvent.keyDown(window, { code: 'Space', key: ' ' });

    act(() => {
      vi.advanceTimersByTime(850);
    });

    expect(snailActor.style.left).toBe(tile1.style.left);

    // Stays at tile-1 without auto-advancing to finish
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(snailActor.style.left).toBe(tile1.style.left);
  });

  it('advances step-by-step during continuous pointer drag without queuing multiple steps', () => {
    render(<SnailPathGame />);
    const tile0 = screen.getByTestId('tile-0');
    const tile1 = screen.getByTestId('tile-1');
    const tile2 = screen.getByTestId('tile-2');
    const container = screen.getByTestId('snail-game-container');
    const snailActor = screen.getByTestId('snail-actor');

    // Begin drag on tile-0
    fireEvent.pointerDown(tile0);

    // Drag into tile-1
    fireEvent.pointerEnter(tile1);
    act(() => {
      vi.advanceTimersByTime(850);
    });
    expect(snailActor.style.left).toBe(tile1.style.left);

    // Drag into tile-2
    fireEvent.pointerEnter(tile2);
    act(() => {
      vi.advanceTimersByTime(850);
    });
    expect(snailActor.style.left).toBe(tile2.style.left);

    fireEvent.pointerUp(container);
  });

  it('plays step sound and unlocks audio context when snail steps to a stone', () => {
    const unlockSpy = vi.spyOn(calmAudio, 'unlock');
    const playStepSpy = vi.spyOn(calmAudio, 'playStepNote');

    render(<SnailPathGame />);
    const tile1 = screen.getByTestId('tile-1');

    fireEvent.pointerDown(tile1);

    // unlock must be called on user gesture
    expect(unlockSpy).toHaveBeenCalled();

    // playStepNote must be called with destination tile index
    expect(playStepSpy).toHaveBeenCalledWith(1);

    unlockSpy.mockRestore();
    playStepSpy.mockRestore();
  });

  it('renders pond environment life layers (lilypads, ripples, fish shadow) without competing frog actor or blocking pointer events', () => {
    const { container } = render(<SnailPathGame />);
    const pondScene = screen.getByTestId('pond-scene');
    expect(pondScene).toBeDefined();
    expect(pondScene.classList.contains('pointer-events-none')).toBe(true);

    const lilypads = screen.getByTestId('pond-lilypads');
    expect(lilypads).toBeDefined();
    expect(screen.getByTestId('pond-lilypad-top-main')).toBeDefined();
    expect(screen.getByTestId('pond-lilypad-top-small')).toBeDefined();
    expect(screen.getByTestId('pond-lilypad-bottom-left')).toBeDefined();
    expect(screen.getByTestId('pond-lilypad-bottom-right-main')).toBeDefined();
    expect(screen.getByTestId('pond-lilypad-bottom-right-small')).toBeDefined();

    const ripples = screen.getByTestId('pond-ripples');
    expect(ripples).toBeDefined();

    const fish = screen.getByTestId('pond-fish');
    expect(fish).toBeDefined();

    expect(screen.getByTestId('pond-bed-pebbles')).toBeDefined();
    expect(screen.getByTestId('pond-watergrass')).toBeDefined();
    // Verify no competing frog actor or false targets
    expect(screen.queryByTestId('pond-frog')).toBeNull();
    expect(container.querySelector('[data-testid*="frog"]')).toBeNull();
  });
  it('preserves lilypad visual dimensions and projects positions correctly in portrait mode', () => {
    const { unmount } = render(<PondScene portrait={false} />);
    const landscapePad = screen.getByTestId('pond-lilypad-top-main');
    expect(landscapePad.style.left).toBe('46%');
    expect(landscapePad.style.top).toBe('19%');
    const landscapeSvg = landscapePad.querySelector('svg');
    expect(landscapeSvg?.getAttribute('width')).toBe('44');
    expect(landscapeSvg?.getAttribute('height')).toBe('33');
    unmount();

    render(<PondScene portrait={true} />);
    const portraitPad = screen.getByTestId('pond-lilypad-top-main');
    expect(portraitPad.style.left).toBe('12.8%');
    expect(portraitPad.style.top).toBe('46%');
    const portraitSvg = portraitPad.querySelector('svg');
    expect(portraitSvg?.getAttribute('width')).toBe('44');
    expect(portraitSvg?.getAttribute('height')).toBe('33');
    expect(portraitPad.style.transform).toContain('scale(0.85)');
  });
  it('renders pond depth layers and keeps fish swimming horizontally in portrait mode', () => {
    const { unmount } = render(<PondScene portrait={false} />);
    const landscapeFish = screen.getByTestId('pond-fish');
    expect(landscapeFish).toBeDefined();
    expect(screen.getByTestId('pond-bed-pebbles')).toBeDefined();
    expect(screen.getByTestId('pond-watergrass')).toBeDefined();
    unmount();

    render(<PondScene portrait={true} />);
    const portraitFish = screen.getByTestId('pond-fish');
    expect(portraitFish).toBeDefined();
    const parentFish = portraitFish.firstElementChild as HTMLElement;
    expect(parentFish.style.top).toBe('49%');
    expect(parentFish.style.left).toBe('36%');
  });

  it('spawns gentle water ripple and plays water drop sound on pond tap', () => {
    const playWaterDropSpy = vi.spyOn(calmAudio, 'playWaterDrop');
    render(<SnailPathGame />);
    const container = screen.getByTestId('snail-game-container');

    fireEvent.pointerDown(container, { clientX: 250, clientY: 180 });

    expect(playWaterDropSpy).toHaveBeenCalled();
    const ripples = screen.getAllByTestId('tap-ripple');
    expect(ripples.length).toBeGreaterThan(0);
    const rippleEl = ripples[0];
    expect(rippleEl.style.width).toBe('84px');
    expect(rippleEl.style.height).toBe('52px');
    const ellipses = rippleEl.querySelectorAll('ellipse');
    expect(ellipses.length).toBe(2);
    // Perspective oval matching pond POV: rx > ry (foreshortened Y-axis)
    expect(Number(ellipses[0].getAttribute('rx'))).toBeGreaterThan(
      Number(ellipses[0].getAttribute('ry'))
    );
    // Ripple automatically removes itself after timeout
    act(() => {
      vi.advanceTimersByTime(850);
    });
    expect(screen.queryByTestId('tap-ripple')).toBeNull();
    playWaterDropSpy.mockRestore();
  });

  it('triggers cute peek-a-boo and plays snail peek chime on direct snail tap or resting stone tap', () => {
    const playSnailPeekSpy = vi.spyOn(calmAudio, 'playSnailPeek');
    render(<SnailPathGame />);

    // Direct tap on snail actor touch zone
    const snailTouchZone = screen.getByTestId('snail-touch-zone');
    fireEvent.pointerDown(snailTouchZone);

    expect(playSnailPeekSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('snail-eye-happy')).toBeDefined();

    // Peek completes after 650ms
    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(screen.queryByTestId('snail-eye-happy')).toBeNull();

    // Tapping current stone also triggers peek-a-boo
    const currentTile = screen.getByTestId('tile-0');
    fireEvent.pointerDown(currentTile);
    expect(playSnailPeekSpy).toHaveBeenCalledTimes(2);
    expect(screen.getByTestId('snail-eye-happy')).toBeDefined();

    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(screen.queryByTestId('snail-eye-happy')).toBeNull();
    playSnailPeekSpy.mockRestore();
  });

  it('renders interactive dragonfly and advances flight on tap with soothing chime', () => {
    const playDragonflyChimeSpy = vi.spyOn(calmAudio, 'playDragonflyChime');
    render(<SnailPathGame />);

    const dragonfly = screen.getByTestId('interactive-dragonfly');
    expect(dragonfly).toBeDefined();
    const initialLeft = dragonfly.style.left;

    fireEvent.pointerDown(dragonfly);

    expect(playDragonflyChimeSpy).toHaveBeenCalled();
    // Dragonfly moves to next waypoint
    expect(dragonfly.style.left).not.toBe(initialLeft);

    act(() => {
      vi.advanceTimersByTime(1300);
    });

    playDragonflyChimeSpy.mockRestore();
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
