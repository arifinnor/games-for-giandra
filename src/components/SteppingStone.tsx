import React from 'react';
import type { TileNode } from '../types';

interface SteppingStoneProps {
  tile: TileNode;
  isCurrent: boolean;
  isTarget: boolean;
  isFinish: boolean;
  isDeadEnd?: boolean;
  onPointerDown: (tileId: number) => void;
  onPointerEnter: (tileId: number) => void;
}

export const SteppingStone: React.FC<SteppingStoneProps> = ({
  tile,
  isCurrent,
  isTarget,
  isFinish,
  isDeadEnd,
  onPointerDown,
  onPointerEnter,
}) => {
  return (
    <div
      data-testid={`tile-${tile.id}`}
      data-tile-id={tile.id}
      className="absolute cursor-pointer flex items-center justify-center -translate-x-1/2 -translate-y-1/2"
      style={{
        left: `${tile.position.x}%`,
        top: `${tile.position.y}%`,
        // Hitbox requirement: minimal 80x80px interaction target
        width: '88px',
        height: '88px',
        touchAction: 'none',
      }}
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onPointerDown(tile.id);
      }}
      onPointerEnter={() => {
        onPointerEnter(tile.id);
      }}
    >
      {/* Visual Stone Body */}
      <div className="relative w-20 h-16 flex items-center justify-center transition-transform duration-300">
        {/* Guide ring: soft pulsing halo on stones queued as destinations */}
        {isTarget && (
          <div className="absolute -inset-1 rounded-[50%] border-2 border-[#A67B5B]/60 animate-target-pulse pointer-events-none" />
        )}
        <svg
          viewBox="0 0 100 80"
          className="w-full h-full overflow-visible drop-shadow-[0_6px_8px_rgba(0,0,0,0.06)]"
        >
          {/* Stone Base Shadow */}
          <ellipse
            cx="50"
            cy="46"
            rx="46"
            ry="30"
            fill="#4A453E"
            opacity="0.14"
          />

          {/* Stepping Stone Slab (#D1CFC7 Warm Stone Grey) */}
          <path
            d="M 12 40 C 10 24 26 12 50 12 C 78 12 92 24 90 40 C 88 56 74 68 50 68 C 24 68 14 56 12 40 Z"
            fill={isCurrent ? '#D8D6CE' : isDeadEnd ? '#CDCABF' : '#D1CFC7'}
            stroke="#B8B5AC"
            strokeWidth="2.5"
          />

          {/* Natural Stone Texture / Subtle concentric organic pebble lines */}
          <path
            d="M 28 32 C 34 24 64 24 72 32"
            fill="none"
            stroke="#BCB9AF"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.5"
          />
          <path
            d="M 32 46 C 42 52 58 52 68 46"
            fill="none"
            stroke="#BCB9AF"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.4"
          />

        {/* Dew Drop / Trail Effect: shiny sheen that fades away over ~12s.
            Keyed by dewTimestamp so re-crossing a stone restarts the dew. */}
        {tile.hasDew && (
          <g key={tile.dewTimestamp} className="animate-dew-fade">
            <ellipse
              cx="50"
              cy="38"
              rx="30"
              ry="18"
              fill="url(#dewGradient)"
              opacity="0.75"
            />
            <circle cx="44" cy="34" r="3" fill="#FFFFFF" opacity="0.8" />
            <circle cx="56" cy="40" r="1.8" fill="#FFFFFF" opacity="0.6" />
          </g>
        )}

          {/* Dew Gradient Definition */}
          <defs>
            <radialGradient id="dewGradient" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#C4E4EE" stopOpacity="0.8" />
              <stop offset="70%" stopColor="#A2D2E2" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#A2D2E2" stopOpacity="0" />
            </radialGradient>
          </defs>
        </svg>

        {/* Dead End Decoration: Gentle cute pebble puddle with a soft wildflower */}
        {isDeadEnd && !isFinish && (
          <div className="absolute -top-4 flex items-center justify-center pointer-events-none opacity-85 animate-flower-sway">
            <svg viewBox="0 0 40 40" className="w-8 h-8 overflow-visible">
              {/* Soft purple petal flower */}
              <circle cx="20" cy="14" r="3.5" fill="#C9A0DC" />
              <circle cx="20" cy="26" r="3.5" fill="#C9A0DC" />
              <circle cx="14" cy="20" r="3.5" fill="#C9A0DC" />
              <circle cx="26" cy="20" r="3.5" fill="#C9A0DC" />
              <circle cx="20" cy="20" r="3" fill="#FFE17D" />
            </svg>
          </div>
        )}

        {/* Finish Tile Marker: Juicy Green Leaves & Friendly Mushroom */}
        {isFinish && (
          <div className="absolute -top-6 flex items-center justify-center pointer-events-none animate-finish-sway">
            <svg viewBox="0 0 70 70" className="w-14 h-14 overflow-visible">
              {/* Fresh Green Leaf 1 */}
              <path
                d="M 20 45 C 10 30 18 10 38 18 C 38 28 32 42 20 45 Z"
                fill="#88B04B"
                stroke="#6B8E23"
                strokeWidth="1.5"
              />
              <path
                d="M 22 42 Q 28 28 36 20"
                fill="none"
                stroke="#6B8E23"
                strokeWidth="1"
              />

              {/* Fresh Green Leaf 2 */}
              <path
                d="M 48 45 C 58 30 50 10 30 18 C 30 28 36 42 48 45 Z"
                fill="#9BC53D"
                stroke="#6B8E23"
                strokeWidth="1.5"
              />

              {/* Tiny Cute Woodland Mushroom */}
              <g transform="translate(26, 24)">
                {/* Stem */}
                <path
                  d="M 6 18 C 6 12 10 12 10 18 Z"
                  fill="#F4F1EA"
                  stroke="#D1CFC7"
                  strokeWidth="1.2"
                />
                {/* Cap (Soft Coral / Terracotta #D97D64) */}
                <path
                  d="M 0 13 C 0 5 16 5 16 13 Z"
                  fill="#D97D64"
                  stroke="#B85D47"
                  strokeWidth="1.2"
                />
                {/* Dots on Mushroom */}
                <circle cx="5" cy="9" r="1.2" fill="#FAF0E6" />
                <circle cx="11" cy="8" r="1.5" fill="#FAF0E6" />
              </g>
            </svg>
          </div>
        )}
      </div>
    </div>
  );
};
