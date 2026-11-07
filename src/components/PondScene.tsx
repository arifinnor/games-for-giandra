import React from 'react';
import { pondOutlinePath } from '../utils/pondShape';

export const PondScene: React.FC = () => {
  return (
    <svg
      data-testid="pond-scene"
      className="absolute inset-0 w-full h-full pointer-events-none"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="pondWater" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D6E5E1" />
          <stop offset="55%" stopColor="#C2DAD6" />
          <stop offset="100%" stopColor="#A9CBC7" />
        </linearGradient>
      </defs>

      {/* Grassy shore ring */}
      <path d={pondOutlinePath(1.06)} fill="#B9CC9F" />

      {/* Sandy edge */}
      <path d={pondOutlinePath(1.02)} fill="#E6DEC8" />

      {/* Water */}
      <path data-testid="pond-water" d={pondOutlinePath(1)} fill="url(#pondWater)" />

      {/* Shallow-light inner band */}
      <path
        d={pondOutlinePath(0.9)}
        fill="none"
        stroke="#E8F2F0"
        strokeWidth={3}
        vectorEffect="non-scaling-stroke"
        opacity={0.5}
      />
    </svg>
  );
};
