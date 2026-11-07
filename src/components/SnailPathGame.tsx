import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { TileNode, SnailState } from '../types';
import { generateLevelPath, findShortestPath } from '../utils/pathGenerator';
import { calmAudio } from '../audio';
import { Snail } from './Snail';
import { SteppingStone } from './SteppingStone';
import { TrailPaths } from './TrailPaths';
import { IdleHelper } from './IdleHelper';

const STEP_DURATION_MS = 800;
const IDLE_TIMEOUT_MS = 7000;
const MAX_LEVELS = 10;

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

export const SnailPathGame: React.FC = () => {
  const [level, setLevel] = useState<number>(0);
  const [isReversed, setIsReversed] = useState<boolean>(false);
  const [tiles, setTiles] = useState<TileNode[]>(() =>
    generateLevelPath(0, false)
  );

  const [snailState, setSnailState] = useState<SnailState>({
    currentTileIndex: 0,
    targetTileIndex: 0,
    movementQueue: [],
    isMoving: false,
    orientation: 'right',
    isWiggling: false,
    isEating: false,
  });

  // State for smooth crossfade transitions between levels
  const [isFadingOut, setIsFadingOut] = useState<boolean>(false);
  const [showIdleHelper, setShowIdleHelper] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Dragging state tracking for continuous pointermove
  const isPointerDownRef = useRef<boolean>(false);
  const idleTimerRef = useRef<number | undefined>(undefined);
  const stepTimerRef = useRef<number | undefined>(undefined);

  // References to keep event handlers and queue workers up to date
  const snailStateRef = useRef<SnailState>(snailState);
  snailStateRef.current = snailState;

  const tilesRef = useRef<TileNode[]>(tiles);
  tilesRef.current = tiles;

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

  // Handle tile touches / jumps / waypoints (supports forward, backtracking, dead-ends)
  const handleTileInteraction = useCallback(
    (targetId: number) => {
      resetIdleTimer();

      const { currentTileIndex, targetTileIndex, movementQueue, isMoving, isEating } = snailStateRef.current;
      if (isEating) return;

      // Current anchor point for graph pathfinding:
      const effectiveStart =
        movementQueue.length > 0
          ? movementQueue[movementQueue.length - 1]
          : (isMoving ? targetTileIndex : currentTileIndex);

      if (targetId === effectiveStart) {
        // Tapped directly on current stone: trigger cute antenna micro-wiggle
        if (!isMoving && movementQueue.length === 0) {
          calmAudio.playSoftWiggle();
          updateSnailState((prev) => ({ ...prev, isWiggling: true }));
          setTimeout(() => {
            updateSnailState((prev) => ({ ...prev, isWiggling: false }));
          }, 400);
        }
        return;
      }

      // Compute shortest sequence of stone steps along the network to targetId
      const pathSteps = findShortestPath(tilesRef.current, effectiveStart, targetId);

      if (pathSteps.length > 0) {
        updateSnailState((prev) => ({
          ...prev,
          movementQueue: [...prev.movementQueue, ...pathSteps],
        }));
      } else if (!isMoving && movementQueue.length === 0) {
        // No path found (unconnected stone) -> micro-wiggle feedback
        calmAudio.playSoftWiggle();
        updateSnailState((prev) => ({ ...prev, isWiggling: true }));
        setTimeout(() => {
          updateSnailState((prev) => ({ ...prev, isWiggling: false }));
        }, 400);
      }
    },
    [resetIdleTimer, updateSnailState]
  );

  const handlePointerDown = (e: React.PointerEvent) => {
    isPointerDownRef.current = true;
    resetIdleTimer();

    if (typeof document.elementFromPoint === 'function') {
      const element = document.elementFromPoint(e.clientX, e.clientY);
      const tileElement = element?.closest('[data-tile-id]');
      if (tileElement) {
        const idAttr = tileElement.getAttribute('data-tile-id');
        if (idAttr !== null) {
          handleTileInteraction(parseInt(idAttr, 10));
        }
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
            snailStateRef.current.movementQueue.length > 0
              ? snailStateRef.current.movementQueue[snailStateRef.current.movementQueue.length - 1]
              : snailStateRef.current.currentTileIndex;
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

  const handlePointerUp = () => {
    isPointerDownRef.current = false;
  };

  // Keyboard interaction support: arrows, space, enter, numbers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Space', 'Enter'].includes(e.code)) {
        e.preventDefault();
      }

      const { currentTileIndex, targetTileIndex, movementQueue, isMoving } = snailStateRef.current;
      const effectivePos =
        movementQueue.length > 0
          ? movementQueue[movementQueue.length - 1]
          : (isMoving ? targetTileIndex : currentTileIndex);

      const currentTile = tilesRef.current.find((t) => t.id === effectivePos);
      if (!currentTile) return;

      const finishTile = tilesRef.current.find((t) => t.isFinish);

      if (e.code === 'Space' || e.code === 'Enter') {
        // Space / Enter moves toward finish
        if (finishTile) {
          const steps = findShortestPath(tilesRef.current, effectivePos, finishTile.id);
          if (steps.length > 0) {
            handleTileInteraction(steps[0]);
          }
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

    const currentTileObj = tiles.find((t) => t.id === prevTileIndex) || tiles[0];
    const nextTileObj = tiles.find((t) => t.id === nextTileIndex) || tiles[0];

    // Determine orientation based on horizontal step delta
    const moveRight = nextTileObj.position.x >= currentTileObj.position.x;
    const orientation = moveRight ? 'right' : 'left';

    // Advance visual position and start moving
    updateSnailState((prev) => ({
      ...prev,
      isMoving: true,
      targetTileIndex: nextTileIndex,
      movementQueue: remainingQueue,
      orientation,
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
            // Higher level has longer path. Clamped to max 10 levels (0-9)
            const nextLevel = (level + 1) % MAX_LEVELS;
            const newTileSet = generateLevelPath(nextLevel, nextReversed);

            setIsReversed(nextReversed);
            setTiles(newTileSet);
            setLevel(nextLevel);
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
    tiles,
    level,
    isReversed,
    updateSnailState,
  ]);

  // Current visual position of the snail (interpolated via CSS transition to targetTileIndex)
  const visualTile = tiles.find((t) => t.id === snailState.targetTileIndex) || tiles[0];
  const targetIdleTile = tiles.find((t) => t.id === 1) || tiles[0];

  return (
    <div
      className="relative w-screen h-screen overflow-hidden select-none touch-none bg-[#F4F1EA]"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      data-testid="snail-game-container"
    >
      {/* Background Calm Atmosphere: Soft organic gradient and subtle floating garden elements */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#E8ECE6] to-[#F4F1EA] pointer-events-none" />

      {/* Level Indicator (Low Stimulation: subtle dots showing level progress out of 10) */}
      <div className="absolute top-4 left-6 flex items-center space-x-2 pointer-events-none z-20 opacity-40">
        {Array.from({ length: MAX_LEVELS }).map((_, idx) => (
          <div
            key={idx}
            className={`w-2 h-2 rounded-full transition-colors duration-500 ${
              idx === level ? 'bg-[#A67B5B] animate-dot-breath' : 'bg-[#D1CFC7]'
            }`}
          />
        ))}
      </div>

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


      {/* Subtle organic cloud / sunlight patches (very slow ambient drift) */}
      <div className="absolute top-8 left-12 w-64 h-32 rounded-full bg-white/30 blur-2xl pointer-events-none animate-cloud-drift-a" />
      <div className="absolute top-16 right-20 w-80 h-40 rounded-full bg-[#E8ECE6]/50 blur-3xl pointer-events-none animate-cloud-drift-b" />

      {/* Gentle pebble trails connecting the stone network */}
      <TrailPaths tiles={tiles} />

      {/* Decorative Garden Plants / Moss in foreground and background (Low stimulation) */}
      <div className="absolute bottom-6 left-8 pointer-events-none opacity-40">
        <svg viewBox="0 0 60 40" className="w-16 h-10">
          <ellipse cx="20" cy="30" rx="18" ry="10" fill="#CBD5C0" />
          <ellipse cx="36" cy="32" rx="14" ry="8" fill="#B8C5AB" />
        </svg>
      </div>

      <div className="absolute bottom-8 right-12 pointer-events-none opacity-30">
        <svg viewBox="0 0 70 45" className="w-20 h-12">
          <ellipse cx="30" cy="34" rx="22" ry="10" fill="#CBD5C0" />
          <ellipse cx="48" cy="36" rx="16" ry="8" fill="#B8C5AB" />
        </svg>
      </div>

      {/* Stepping Stones Path */}
      {tiles.map((tile) => (
        <SteppingStone
          key={`${level}-${tile.id}`}
          tile={tile}
          isCurrent={tile.id === snailState.currentTileIndex}
          isTarget={snailState.movementQueue.includes(tile.id)}
          isFinish={!!tile.isFinish}
          isDeadEnd={!!tile.isDeadEnd}
          onPointerDown={handleTileInteraction}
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
          className="animate-snail-hop"
        >
          <Snail
            orientation={snailState.orientation}
            isMoving={snailState.isMoving}
            isWiggling={snailState.isWiggling}
            isEating={snailState.isEating}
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

      {/* Idle helper silhouette if toddler hasn't touched the screen after 7 seconds */}
      <IdleHelper position={targetIdleTile.position} visible={showIdleHelper} />

      {/* Gentle Crossfade Overlay (fade-to-warm-white 1.5 seconds) on level completion */}
      <div
        data-testid="fade-overlay"
        className="absolute inset-0 bg-[#FAF9F5] pointer-events-none transition-opacity duration-1500 ease-in-out z-50"
        style={{
          opacity: isFadingOut ? 1 : 0,
        }}
      />
    </div>
  );
};
