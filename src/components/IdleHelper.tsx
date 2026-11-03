import React from 'react';
import type { Point } from '../types';

interface IdleHelperProps {
  position: Point;
  visible: boolean;
}

export const IdleHelper: React.FC<IdleHelperProps> = ({ position, visible }) => {
  if (!visible) return null;

  return (
    <div
      data-testid="idle-helper"
      className="absolute pointer-events-none transition-opacity duration-700 ease-in-out -translate-x-1/2 -translate-y-1/2"
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
        zIndex: 40,
      }}
    >
      <div className="relative animate-hand-prompt flex flex-col items-center">
        {/* Soft pulsing target ring */}
        <div className="w-16 h-16 rounded-full border-2 border-[#A67B5B]/40 animate-gentle-pulse -mb-4" />

        {/* Semi-transparent gentle pointing finger silhouette */}
        <svg
          viewBox="0 0 48 64"
          className="w-12 h-16 overflow-visible drop-shadow-[0_4px_6px_rgba(0,0,0,0.15)]"
        >
          {/* Finger silhouette in soft warm sand */}
          <path
            d="M 20 4 C 17 4 15 7 15 11 L 15 32 L 13 32 C 9 32 6 35 6 39 L 6 44 C 6 52 14 60 23 60 C 33 60 40 52 40 43 L 40 28 C 40 25 37 23 34 23 C 33 23 31 24 30 25 C 29 23 27 21 25 21 C 24 21 23 21.5 22 22 L 22 11 C 22 7 20 4 20 4 Z"
            fill="#FAF0E6"
            stroke="#C49A7A"
            strokeWidth="2"
            opacity="0.85"
            strokeLinejoin="round"
          />
          {/* Subtle knuckle crease */}
          <path
            d="M 16 20 L 22 20"
            stroke="#D1CFC7"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
};
