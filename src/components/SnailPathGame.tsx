import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import type { TileNode, SnailState } from '../types';
import { generateLevelPath, findShortestPath, LEVEL_COUNT } from '../utils/pathGenerator';
import { saveGameProgress } from '../utils/gameStorage';
import { calmAudio } from '../audio';
import { Snail } from './Snail';
import { SteppingStone } from './SteppingStone';
import { TrailPaths } from './TrailPaths';
import { IdleHelper } from './IdleHelper';
import { PondScene } from './PondScene';
import { Dragonfly } from './Dragonfly';
import { useIsPortrait } from '../hooks/useIsPortrait';
import { projectTiles } from '../utils/viewOrientation';
const STEP_DURATION_MS = 800;
const IDLE_TIMEOUT_MS = 7000;

interface CelebrationPetal {
  dx: string;
  dy: string;
  size: string;
  color: string;
  delay: string;
}

// Muted-palette petals drifting upward during the level-complete munch
const CELEBRATION_PETALS: CelebrationPetal[] = [
  { dx: '-40px', dy: '4px', size: '9px', color: '#C9A0DC', delay: '0s' },
  { dx: '-18px', dy: '10px', size: '11px', color: '#9BC53D', delay: '0.22s' },
  { dx: '2px', dy: '2px', size: '8px', color: '#FFE17D', delay: '0.44s' },
  { dx: '20px', dy: '12px', size: '10px', color: '#A2D2E2', delay: '0.66s' },
  { dx: '40px', dy: '6px', size: '9px', color: '#E8B4B8', delay: '0.88s' },
  { dx: '-30px', dy: '16px', size: '7px', color: '#FFE17D', delay: '1.1s' },
  { dx: '30px', dy: '18px', size: '8px', color: '#C9A0DC', delay: '1.32s' },
];

interface TapRipple {
  id: number;
  x: number;
  y: number;
}

export interface SnailPathGameProps {
  initialLevel?: number;
  initialIsReversed?: boolean;
  onProgressChange?: (level: number, isReversed: boolean) => void;
  onReturnToMenu?: () => void;
}

export const SnailPathGame: React.FC<SnailPathGameProps> = ({
  initialLevel = 0,
  initialIsReversed = false,
  onProgressChange,
  onReturnToMenu,
}) => {
  const [level, setLevel] = useState<number>(initialLevel);
  const [isReversed, setIsReversed] = useState<boolean>(initialIsReversed);
  const [tiles, setTiles] = useState<TileNode[]>(() =>
    generateLevelPath(initialLevel, initialIsReversed)
  );
  const isPortrait = useIsPortrait();
  const screenTiles = useMemo(() => projectTiles(tiles, isPortrait), [tiles, isPortrait]);
  const [snailState, setSnailState] = useState<SnailState>({
    currentTileIndex: 0,
    targetTileIndex: 0,
    movementQueue: [],
    isMoving: false,
    orientation: initialIsReversed ? 'left' : 'right',
    isWiggling: false,
    isEating: false,
  });

  // State for smooth crossfade transitions between levels
  const [isFadingOut, setIsFadingOut] = useState<boolean>(false);
  const [showIdleHelper, setShowIdleHelper] = useState<boolean>(false);
  const [tapRipples, setTapRipples] = useState<TapRipple[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMuted, setIsMuted] = useState<boolean>(() => calmAudio.getMuted());

  // Dragging state tracking for continuous pointermove
  const isPointerDownRef = useRef<boolean>(false);
  const idleTimerRef = useRef<number | undefined>(undefined);
  const stepTimerRef = useRef<number | undefined>(undefined);

  // References to keep event handlers and queue workers up to date
  const snailStateRef = useRef<SnailState>(snailState);
  snailStateRef.current = snailState;

  const tilesRef = useRef<TileNode[]>(screenTiles);
  tilesRef.current = screenTiles;

  // Keep snailStateRef synchronously synchronized whenever setSnailState is called
  const updateSnailState = useCallback((updater: React.SetStateAction<SnailState>) => {
    setSnailState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      snailStateRef.current = next;
      return next;
    });
  }, []);

  // Reset/Restart idle timer
  const resetIdleTimer = useCallback(() => {
    setShowIdleHelper(false);
    clearTimeout(idleTimerRef.current);

    if (snailStateRef.current.currentTileIndex === 0 && !snailStateRef.current.isMoving) {
      idleTimerRef.current = setTimeout(() => {
        if (snailStateRef.current.currentTileIndex === 0 && !snailStateRef.current.isMoving) {
          setShowIdleHelper(true);
        }
      }, IDLE_TIMEOUT_MS);
    }
  }, []);

  // Initialize idle timer on mount
  useEffect(() => {
    resetIdleTimer();
    return () => {
      clearTimeout(idleTimerRef.current);
    };
  }, [resetIdleTimer, level]);
  // Peek-a-boo interaction when tapping the snail or current stone directly
  const triggerSnailPeek = useCallback(() => {
    calmAudio.unlock();
    resetIdleTimer();
    if (snailStateRef.current.isMoving || snailStateRef.current.isEating) return;

    calmAudio.playSnailPeek();
    updateSnailState((prev) => ({ ...prev, isPeeking: true, isWiggling: false }));
    setTimeout(() => {
      updateSnailState((prev) => ({ ...prev, isPeeking: false }));
    }, 650);
  }, [resetIdleTimer, updateSnailState]);

  // Spawn gentle tactile water ripple when tapping anywhere in the calm pond
  const triggerWaterRipple = useCallback((clientX: number, clientY: number) => {
    calmAudio.playWaterDrop();
    const rect = containerRef.current?.getBoundingClientRect();
    const x = rect ? clientX - rect.left : clientX;
    const y = rect ? clientY - rect.top : clientY;
    const rippleId = Date.now() + Math.random();
    setTapRipples((prev) => [...prev.slice(-4), { id: rippleId, x, y }]);
    setTimeout(() => {
      setTapRipples((prev) => prev.filter((r) => r.id !== rippleId));
    }, 800);
  }, []);


  // Handle tile touches / jumps / waypoints (supports forward, backtracking, dead-ends)
  const handleTileInteraction = useCallback(
    (targetId: number) => {
      calmAudio.unlock();
      resetIdleTimer();

      const { currentTileIndex, targetTileIndex, isMoving, isEating } = snailStateRef.current;
      if (isEating) return;

      // Current anchor point for graph pathfinding:
      const anchorTile = isMoving ? targetTileIndex : currentTileIndex;

      if (targetId === anchorTile) {
        if (isMoving) {
          // Clear any pending queued override so the snail stops on targetTileIndex once the current hop finishes
          updateSnailState((prev) => ({ ...prev, movementQueue: [] }));
        } else {
          // Tapped directly on current stone: trigger cute peek-a-boo
          triggerSnailPeek();
        }
        return;
      }

      // Compute shortest sequence of stone steps along the network to targetId
      const pathSteps = findShortestPath(tilesRef.current, anchorTile, targetId);

      if (pathSteps.length > 0) {
        updateSnailState((prev) => ({
          ...prev,
          movementQueue: [pathSteps[0]],
        }));
      } else if (!isMoving) {
        // No path found (unconnected stone) -> micro-wiggle feedback
        calmAudio.playSoftWiggle();
        updateSnailState((prev) => ({ ...prev, isWiggling: true }));
        setTimeout(() => {
          updateSnailState((prev) => ({ ...prev, isWiggling: false }));
        }, 400);
      }
    },
    [resetIdleTimer, triggerSnailPeek, updateSnailState]
  );

  const handlePointerDown = (e: React.PointerEvent) => {
    calmAudio.unlock();
    isPointerDownRef.current = true;
    resetIdleTimer();

    let handled = false;

    if (typeof document.elementFromPoint === 'function') {
      const element = document.elementFromPoint(e.clientX, e.clientY);
      const tileElement = element?.closest('[data-tile-id]');
      const interactive = element?.closest(
        '[data-testid="interactive-dragonfly"], [data-testid="snail-touch-zone"], button, [data-testid="mute-toggle"], [data-testid="menu-return-button"]'
      );
      if (tileElement) {
        handled = true;
        const idAttr = tileElement.getAttribute('data-tile-id');
        if (idAttr !== null) {
          handleTileInteraction(parseInt(idAttr, 10));
        }
      } else if (interactive) {
        handled = true;
      }
    }

    if (!handled) {
      const target = e.target as HTMLElement | null;
      const isTile = target?.closest?.('[data-tile-id]');
      const isInteractive = target?.closest?.(
        '[data-testid="interactive-dragonfly"], [data-testid="snail-touch-zone"], button, [data-testid="mute-toggle"], [data-testid="menu-return-button"]'
      );
      if (isTile) {
        const idAttr = isTile.getAttribute('data-tile-id');
        if (idAttr !== null) {
          handleTileInteraction(parseInt(idAttr, 10));
        }
      } else if (!isInteractive) {
        triggerWaterRipple(e.clientX, e.clientY);
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isPointerDownRef.current) return;

    if (typeof document.elementFromPoint === 'function') {
      const element = document.elementFromPoint(e.clientX, e.clientY);
      const tileElement = element?.closest('[data-tile-id]');
      if (tileElement) {
        const idAttr = tileElement.getAttribute('data-tile-id');
        if (idAttr !== null) {
          const tileId = parseInt(idAttr, 10);
          const effectiveLast =
            snailStateRef.current.movementQueue[0] ??
            (snailStateRef.current.isMoving
              ? snailStateRef.current.targetTileIndex
              : snailStateRef.current.currentTileIndex);
          if (tileId !== effectiveLast) {
            handleTileInteraction(tileId);
          }
        }
      }
    }
  };


  const handleMuteToggle = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const next = !calmAudio.getMuted();
    calmAudio.setMuted(next);
    setIsMuted(next);
  };

  const handlePointerUp = useCallback(() => {
    isPointerDownRef.current = false;
  }, []);

  useEffect(() => {
    window.addEventListener('pointerup', handlePointerUp);
    return () => window.removeEventListener('pointerup', handlePointerUp);
  }, [handlePointerUp]);

  // Keyboard interaction support: arrows, space, enter, numbers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      calmAudio.unlock();
      if (['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Space', 'Enter'].includes(e.code)) {
        e.preventDefault();
      }

      const { currentTileIndex, targetTileIndex, isMoving } = snailStateRef.current;
      const effectivePos = isMoving ? targetTileIndex : currentTileIndex;

      const currentTile = tilesRef.current.find((t) => t.id === effectivePos);
      if (!currentTile) return;

      const finishTile = tilesRef.current.find((t) => t.isFinish);

      if (e.code === 'Space' || e.code === 'Enter') {
        // Space / Enter moves toward finish
        if (finishTile) {
          handleTileInteraction(finishTile.id);
        }
      } else if (e.code === 'ArrowRight' || e.code === 'ArrowLeft' || e.code === 'ArrowUp' || e.code === 'ArrowDown') {
        // Directional stepping based on closest neighboring tile in that direction
        let bestNeighbor: number | null = null;
        let bestScore = -Infinity;

        for (const neighborId of currentTile.neighbors) {
          const neighbor = tilesRef.current.find((t) => t.id === neighborId);
          if (!neighbor) continue;
          const dx = neighbor.position.x - currentTile.position.x;
          const dy = neighbor.position.y - currentTile.position.y;

          let score = -Infinity;
          if (e.code === 'ArrowRight' && dx > 0) score = dx;
          if (e.code === 'ArrowLeft' && dx < 0) score = -dx;
          if (e.code === 'ArrowUp' && dy < 0) score = -dy;
          if (e.code === 'ArrowDown' && dy > 0) score = dy;

          if (score > bestScore) {
            bestScore = score;
            bestNeighbor = neighborId;
          }
        }

        if (bestNeighbor !== null) {
          handleTileInteraction(bestNeighbor);
        } else {
          // If no neighbor in that direction, gentle wiggle feedback
          calmAudio.playSoftWiggle();
          updateSnailState((prev) => ({ ...prev, isWiggling: true }));
          setTimeout(() => {
            updateSnailState((prev) => ({ ...prev, isWiggling: false }));
          }, 400);
        }
      } else if (e.key >= '1' && e.key <= '9') {
        const target = parseInt(e.key, 10) - 1;
        if (tilesRef.current.some((t) => t.id === target)) {
          handleTileInteraction(target);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleTileInteraction, updateSnailState]);

  // Step transition worker: triggers step transition using ref timer so it is never aborted
  useEffect(() => {
    if (snailState.isMoving || snailState.movementQueue.length === 0 || snailState.isEating) {
      return;
    }

    const nextTileIndex = snailState.movementQueue[0];
    const remainingQueue = snailState.movementQueue.slice(1);
    const prevTileIndex = snailState.currentTileIndex;

    const currentTileObj = screenTiles.find((t) => t.id === prevTileIndex) || screenTiles[0];
    const nextTileObj = screenTiles.find((t) => t.id === nextTileIndex) || screenTiles[0];

    // Vertical steps keep the current facing; only horizontal travel flips the snail.
    const dx = nextTileObj.position.x - currentTileObj.position.x;

    // Advance visual position and start moving
    updateSnailState((prev) => ({
      ...prev,
      isMoving: true,
      targetTileIndex: nextTileIndex,
      movementQueue: remainingQueue,
      orientation: dx > 0 ? 'right' : dx < 0 ? 'left' : prev.orientation,
    }));

    calmAudio.playStepNote(nextTileIndex);

    clearTimeout(stepTimerRef.current);
    stepTimerRef.current = window.setTimeout(() => {
      // Leave dew trail on the departed stone
      setTiles((prevTiles) =>
        prevTiles.map((t) =>
          t.id === prevTileIndex ? { ...t, hasDew: true, dewTimestamp: Date.now() } : t
        )
      );

      // Check if finished destination reached
      if (nextTileObj.isFinish) {
        calmAudio.playMunchSound();
        // Soft ascending pentatonic reward shortly after arrival
        window.setTimeout(() => calmAudio.playLevelCompleteChime(), 700);
        updateSnailState((prev) => ({
          ...prev,
          currentTileIndex: nextTileIndex,
          targetTileIndex: nextTileIndex,
          isMoving: false,
          isEating: true,
          movementQueue: [],
        }));

        setTimeout(() => {
          setIsFadingOut(true);
          setTimeout(() => {
            const nextReversed = !isReversed;
            // Higher level has longer path; wraps back to level 1 after the last level
            const nextLevel = (level + 1) % LEVEL_COUNT;
            const newTileSet = generateLevelPath(nextLevel, nextReversed);

            setIsReversed(nextReversed);
            setTiles(newTileSet);
            setLevel(nextLevel);
            saveGameProgress({ level: nextLevel, isReversed: nextReversed });
            onProgressChange?.(nextLevel, nextReversed);
            updateSnailState({
              currentTileIndex: 0,
              targetTileIndex: 0,
              movementQueue: [],
              isMoving: false,
              orientation: nextReversed ? 'left' : 'right',
              isWiggling: false,
              isEating: false,
            });
            setIsFadingOut(false);
          }, 1500);
        }, 2200);
      } else {
        // Settle on stone: isMoving becomes false, which automatically prompts the next step
        updateSnailState((prev) => ({
          ...prev,
          currentTileIndex: nextTileIndex,
          targetTileIndex: nextTileIndex,
          isMoving: false,
        }));
      }
    }, STEP_DURATION_MS);
  }, [
    snailState.isMoving,
    snailState.movementQueue,
    snailState.isEating,
    snailState.currentTileIndex,
    screenTiles,
    level,
    isReversed,
    onProgressChange,
    updateSnailState,
  ]);

  // Current visual position of the snail (interpolated via CSS transition to targetTileIndex)
  const visualTile = screenTiles.find((t) => t.id === snailState.targetTileIndex) || screenTiles[0];
  const targetIdleTile = screenTiles.find((t) => t.id === 1) || screenTiles[0];

  return (
    <div
      ref={containerRef}
      className="relative w-screen h-dvh overflow-hidden select-none touch-none bg-[#CFDDBF]"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      data-testid="snail-game-container"
    >
      {/* Background Calm Atmosphere: Soft meadow gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#DCE6CF] to-[#C5D6B3] pointer-events-none" />

      {/* Rounded pond scene in the meadow */}
      <PondScene portrait={isPortrait} />
      {/* Interactive Dragonfly */}
      <Dragonfly portrait={isPortrait} />
      {/* Level Indicator (Low Stimulation: subtle dots showing level progress out of LEVEL_COUNT) */}
      <div className="absolute top-4 left-6 flex items-center space-x-1.5 pointer-events-none z-20 opacity-40">
        {Array.from({ length: LEVEL_COUNT }).map((_, idx) => (
          <div
            key={idx}
            className={`w-2 h-2 rounded-full transition-colors duration-500 ${
              idx === level ? 'bg-[#A67B5B] animate-dot-breath' : 'bg-[#D1CFC7]'
            }`}
          />
        ))}
      </div>

      {/* Return to start menu button */}
      {onReturnToMenu && (
        <button
          type="button"
          data-testid="menu-return-button"
          aria-label="Return to menu"
          className="absolute top-3 right-16 w-11 h-11 flex items-center justify-center rounded-full text-[#A67B5B] opacity-40 hover:opacity-80 transition-opacity duration-300 touch-none z-20"
          style={{ WebkitTapHighlightColor: 'transparent' }}
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onReturnToMenu();
          }}
          onClick={() => onReturnToMenu()}
        >
          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 10.5L12 3l9 7.5" />
            <path d="M5 9.5V20h14V9.5" />
          </svg>
        </button>
      )}

      {/* Parent sound toggle (zero-text icon control) */}
      <button
        type="button"
        data-testid="mute-toggle"
        aria-label={isMuted ? 'Nyalakan suara' : 'Matikan suara'}
        className="absolute top-3 right-4 w-11 h-11 flex items-center justify-center rounded-full text-[#A67B5B] opacity-40 hover:opacity-80 transition-opacity duration-300 touch-none"
        style={{ WebkitTapHighlightColor: 'transparent' }}
        onPointerDown={handleMuteToggle}
      >
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {/* Speaker body */}
          <path d="M11 5 L6 9 H3 v6 h3 l5 4 Z" fill="currentColor" stroke="none" opacity="0.9" />
          {isMuted ? (
            <>
              {/* Muted: soft slash */}
              <path d="M16 9 L21 15" />
              <path d="M21 9 L16 15" />
            </>
          ) : (
            <>
              {/* Sound on: gentle waves */}
              <path d="M15.5 8.5 a5 5 0 0 1 0 7" />
              <path d="M18 6 a8.5 8.5 0 0 1 0 12" />
            </>
          )}
        </svg>
      </button>


      {/* Gentle water surface light reflections (slow ambient drift) */}
      <div
        className="absolute top-[32%] left-[30%] w-64 h-32 rounded-full pointer-events-none animate-cloud-drift-a will-change-transform"
        style={{ background: 'radial-gradient(ellipse at center, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0) 70%)' }}
      />
      <div
        className="absolute top-[48%] right-[30%] w-80 h-40 rounded-full pointer-events-none animate-cloud-drift-b will-change-transform"
        style={{ background: 'radial-gradient(ellipse at center, rgba(232, 242, 240, 0.55) 0%, rgba(232, 242, 240, 0) 70%)' }}
      />
      {/* Gentle pebble trails connecting the stone network */}
      <TrailPaths tiles={screenTiles} />

      {/* Reed and cattail clusters at the water's edge */}
      <div className="absolute bottom-4 left-6 pointer-events-none opacity-40">
        <svg viewBox="0 0 60 60" className="w-16 h-16">
          <path d="M 12 58 Q 16 35 18 10" stroke="#7FA88C" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M 24 58 Q 28 32 34 16" stroke="#7FA88C" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M 36 58 Q 38 40 42 24" stroke="#7FA88C" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <rect x="15" y="16" width="6" height="18" rx="3" fill="#A67B5B" />
          <rect x="31" y="22" width="5.5" height="15" rx="2.5" fill="#A67B5B" />
        </svg>
      </div>

      <div className="absolute bottom-6 right-8 pointer-events-none opacity-30">
        <svg viewBox="0 0 60 60" className="w-16 h-16">
          <path d="M 48 58 Q 44 35 40 12" stroke="#7FA88C" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M 36 58 Q 30 32 26 18" stroke="#7FA88C" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M 22 58 Q 20 40 18 26" stroke="#7FA88C" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <rect x="37" y="18" width="6" height="17" rx="3" fill="#A67B5B" />
          <rect x="23" y="24" width="5.5" height="14" rx="2.5" fill="#A67B5B" />
        </svg>
      </div>

      {/* Stepping Stones Path */}
      {screenTiles.map((tile) => (
        <SteppingStone
          key={`${level}-${tile.id}`}
          tile={tile}
          isCurrent={tile.id === snailState.currentTileIndex}
          isTarget={snailState.movementQueue.includes(tile.id)}
          isFinish={!!tile.isFinish}
          isDeadEnd={!!tile.isDeadEnd}
          compact={isPortrait}
          onPointerDown={(tileId) => {
            calmAudio.unlock();
            isPointerDownRef.current = true;
            handleTileInteraction(tileId);
          }}
          onPointerEnter={(tileId) => {
            if (isPointerDownRef.current) {
              handleTileInteraction(tileId);
            }
          }}
        />
      ))}

      {/* Snail Character Actor */}
      <div
        data-testid="snail-actor"
        className="absolute -translate-x-1/2 -translate-y-full pointer-events-none z-30"
        style={{
          left: `${visualTile.position.x}%`,
          top: `${visualTile.position.y}%`,
          marginTop: '-12px',
          transition: `left ${STEP_DURATION_MS}ms cubic-bezier(0.45, 0, 0.55, 1), top ${STEP_DURATION_MS}ms cubic-bezier(0.45, 0, 0.55, 1)`,
        }}
      >
        <div
          key={`hop-${level}-${snailState.targetTileIndex}`}
          className="animate-snail-hop relative"
        >
          {/* Active touch target on the snail for direct peek-a-boo taps */}
          <div
            data-testid="snail-touch-zone"
            className="absolute -inset-2 pointer-events-auto cursor-pointer z-10"
            style={{ touchAction: 'none' }}
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              triggerSnailPeek();
            }}
          />
          <Snail
            orientation={snailState.orientation}
            isMoving={snailState.isMoving}
            isWiggling={snailState.isWiggling}
            isEating={snailState.isEating}
            isPeeking={snailState.isPeeking}
          />
        </div>
      </div>

      {/* Celebration petals drifting up while the snail enjoys its snack */}
      {snailState.isEating && (
        <div
          data-testid="level-celebration"
          className="absolute pointer-events-none z-40 -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `${visualTile.position.x}%`,
            top: `${visualTile.position.y}%`,
          }}
        >
          {CELEBRATION_PETALS.map((petal, idx) => (
            <div
              key={idx}
              className="absolute animate-petal-float"
              style={{
                left: petal.dx,
                top: petal.dy,
                width: petal.size,
                height: petal.size,
                background: petal.color,
                borderRadius: '50% 50% 50% 0',
                opacity: 0,
                animationDelay: petal.delay,
              }}
            />
          ))}
        </div>
      )}
      {/* Tactile water tap ripples (perspective oval matching pond POV) */}
      {tapRipples.map((ripple) => (
        <div
          key={ripple.id}
          data-testid="tap-ripple"
          className="absolute pointer-events-none animate-tap-ripple z-10"
          style={{
            left: `${ripple.x}px`,
            top: `${ripple.y}px`,
            width: '84px',
            height: '52px',
          }}
        >
          <svg viewBox="0 0 84 52" className="w-full h-full overflow-visible">
            {/* Outer oval ripple matching pond perspective */}
            <ellipse
              cx="42"
              cy="26"
              rx="40"
              ry="24"
              fill="none"
              stroke="#EAF4F1"
              strokeWidth={1.8}
              vectorEffect="non-scaling-stroke"
              opacity={0.85}
            />
            {/* Inner secondary ripple */}
            <ellipse
              cx="42"
              cy="26"
              rx="24"
              ry="14.5"
              fill="none"
              stroke="#EAF4F1"
              strokeWidth={1.4}
              vectorEffect="non-scaling-stroke"
              opacity={0.55}
            />
          </svg>
        </div>
      ))}

      {/* Idle helper silhouette if toddler hasn't touched the screen after 7 seconds */}
      <IdleHelper position={targetIdleTile.position} visible={showIdleHelper} />

      {/* Gentle Crossfade Overlay (pale-water fade 1.5 seconds) on level completion */}
      <div
        data-testid="fade-overlay"
        className="absolute inset-0 bg-[#F2F8F7] pointer-events-none transition-opacity duration-1500 ease-in-out z-50"
        style={{
          opacity: isFadingOut ? 1 : 0,
        }}
      />
    </div>
  );
};
