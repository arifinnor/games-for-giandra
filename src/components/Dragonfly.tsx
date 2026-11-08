import React, { useState, useCallback, useRef, useEffect } from 'react';
import { calmAudio } from '../audio';
import type { Point } from '../types';

export interface DragonflyProps {
  portrait?: boolean;
}

// Resting waypoints around the pond lilypads & reeds (percentage coordinates)
const LANDSCAPE_WAYPOINTS: Point[] = [
  { x: 46, y: 19 }, // Top lilypad
  { x: 74, y: 78 }, // Bottom-right lilypad
  { x: 26, y: 79 }, // Bottom-left lilypad
  { x: 82, y: 26 }, // Top-right reeds
  { x: 18, y: 32 }, // Top-left shore
];

const PORTRAIT_WAYPOINTS: Point[] = [
  { x: 22, y: 46 }, // Top lilypad projected
  { x: 78, y: 74 }, // Bottom-right lilypad projected
  { x: 80, y: 26 }, // Bottom-left lilypad projected
  { x: 30, y: 82 }, // Reeds projected
  { x: 35, y: 18 }, // Shore projected
];

const FLIGHT_DURATION_MS = 1200;

export const Dragonfly: React.FC<DragonflyProps> = ({ portrait = false }) => {
  const waypoints = portrait ? PORTRAIT_WAYPOINTS : LANDSCAPE_WAYPOINTS;
  const [waypointIndex, setWaypointIndex] = useState<number>(0);
  const [isFlying, setIsFlying] = useState<boolean>(false);
  const [facingLeft, setFacingLeft] = useState<boolean>(false);
  const flightTimerRef = useRef<number | undefined>(undefined);

  const currentPos = waypoints[waypointIndex % waypoints.length];

  const handleInteraction = useCallback(() => {
    calmAudio.unlock();
    calmAudio.playDragonflyChime();

    // Advance to next resting spot
    setWaypointIndex((prev) => {
      const nextIndex = (prev + 1) % waypoints.length;
      const prevPos = waypoints[prev % waypoints.length];
      const nextPos = waypoints[nextIndex];
      setFacingLeft(nextPos.x < prevPos.x);
      return nextIndex;
    });

    setIsFlying(true);
    clearTimeout(flightTimerRef.current);
    flightTimerRef.current = setTimeout(() => {
      setIsFlying(false);
    }, FLIGHT_DURATION_MS);
  }, [waypoints]);

  useEffect(() => {
    return () => {
      clearTimeout(flightTimerRef.current);
    };
  }, []);

  return (
    <div
      data-testid="interactive-dragonfly"
      className="absolute cursor-pointer select-none -translate-x-1/2 -translate-y-1/2 z-20 flex items-center justify-center"
      style={{
        left: `${currentPos.x}%`,
        top: `${currentPos.y}%`,
        // Touch requirement: minimal 80x80px interaction target
        width: '84px',
        height: '84px',
        touchAction: 'none',
        transition: `left ${FLIGHT_DURATION_MS}ms cubic-bezier(0.25, 0.1, 0.25, 1), top ${FLIGHT_DURATION_MS}ms cubic-bezier(0.25, 0.1, 0.25, 1)`,
      }}
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        handleInteraction();
      }}
    >
      <div
        className={`relative w-16 h-12 flex items-center justify-center ${
          isFlying ? '' : 'animate-dragonfly-rest'
        }`}
        style={{
          transform: facingLeft ? 'scaleX(-1)' : 'scaleX(1)',
          transition: 'transform 0.3s ease-out',
        }}
      >
        <svg
          viewBox="0 0 64 48"
          className="w-full h-full overflow-visible pointer-events-none"
        >
          {/* Gentle water under-shadow */}
          <ellipse
            cx="32"
            cy="40"
            rx="14"
            ry="4.5"
            fill="#5E8E8B"
            opacity={isFlying ? 0.08 : 0.2}
            style={{
              transition: 'opacity 0.4s ease-out, rx 0.4s ease-out',
              rx: isFlying ? 10 : 14,
            }}
          />

          {/* Translucent Wings */}
          <g className={isFlying ? 'animate-dragonfly-wings' : undefined}>
            {/* Top Wings (Left and Right) */}
            <ellipse
              cx="22"
              cy="16"
              rx="13"
              ry="4"
              fill="#EBF5F7"
              stroke="#B2D8DE"
              strokeWidth="0.8"
              opacity="0.85"
              transform="rotate(-20 22 16)"
            />
            <ellipse
              cx="42"
              cy="16"
              rx="13"
              ry="4"
              fill="#EBF5F7"
              stroke="#B2D8DE"
              strokeWidth="0.8"
              opacity="0.85"
              transform="rotate(20 42 16)"
            />
            {/* Bottom Wings */}
            <ellipse
              cx="24"
              cy="21"
              rx="10"
              ry="3"
              fill="#EBF5F7"
              stroke="#B2D8DE"
              strokeWidth="0.8"
              opacity="0.75"
              transform="rotate(-8 24 21)"
            />
            <ellipse
              cx="40"
              cy="21"
              rx="10"
              ry="3"
              fill="#EBF5F7"
              stroke="#B2D8DE"
              strokeWidth="0.8"
              opacity="0.75"
              transform="rotate(8 40 21)"
            />
          </g>

          {/* Dragonfly Slender Body (Warm Olive-Green #7E9E68) */}
          <path
            d="M 32 16 L 32 38"
            stroke="#7E9E68"
            strokeWidth="2.8"
            strokeLinecap="round"
          />

          {/* Thorax */}
          <ellipse cx="32" cy="18" rx="2.4" ry="3.2" fill="#6B8E55" />

          {/* Head & Cute Eyes */}
          <circle cx="32" cy="13" r="2.8" fill="#7E9E68" />
          <circle cx="30" cy="12" r="1.4" fill="#3D5A2B" />
          <circle cx="34" cy="12" r="1.4" fill="#3D5A2B" />
          <circle cx="30.4" cy="11.6" r="0.5" fill="#FFFFFF" />
          <circle cx="34.4" cy="11.6" r="0.5" fill="#FFFFFF" />
        </svg>
      </div>
    </div>
  );
};
