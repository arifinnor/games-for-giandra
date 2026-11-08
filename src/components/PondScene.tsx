/* oxlint-disable react/only-export-components */
import React from 'react';
import { pondOutlinePath } from '../utils/pondShape';
import { PORTRAIT_SVG_TRANSFORM, toPortraitPoint } from '../utils/viewOrientation';
export interface PondLilypadSpec {
  id: string;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  rotation: number;
  delay: string;
}

export const POND_LILYPADS: readonly PondLilypadSpec[] = [
  { id: 'top-main', cx: 46, cy: 19, rx: 2.2, ry: 1.65, rotation: -18, delay: '0s' },
  { id: 'top-small', cx: 50.2, cy: 20.4, rx: 1.35, ry: 1.0, rotation: 24, delay: '-2.4s' },
  { id: 'bottom-left', cx: 26, cy: 79, rx: 2.1, ry: 1.55, rotation: 32, delay: '-1.6s' },
  { id: 'bottom-right-main', cx: 74, cy: 78, rx: 2.25, ry: 1.65, rotation: -142, delay: '-3.8s' },
  { id: 'bottom-right-small', cx: 70.2, cy: 79.5, rx: 1.3, ry: 0.98, rotation: -95, delay: '-5.1s' },
];

interface PondRippleSpec {
  id: string;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  delay: string;
}

const POND_RIPPLES: readonly PondRippleSpec[] = [
  { id: 'ripple-nw', cx: 34, cy: 28, rx: 2.8, ry: 1.9, delay: '0s' },
  { id: 'ripple-se', cx: 66, cy: 67, rx: 3.1, ry: 2.1, delay: '-3.2s' },
  { id: 'ripple-sw', cx: 33, cy: 65, rx: 2.5, ry: 1.7, delay: '-6.4s' },
];

function lilypadPath(rx: number, ry: number): string {
  const notch = 0.24;
  const x1 = (rx * Math.cos(notch)).toFixed(2);
  const y1 = (-ry * Math.sin(notch)).toFixed(2);
  const x2 = (rx * Math.cos(notch)).toFixed(2);
  const y2 = (ry * Math.sin(notch)).toFixed(2);
  return `M 0 0 L ${x1} ${y1} A ${rx} ${ry} 0 1 0 ${x2} ${y2} Z`;
}

export const PondScene: React.FC<{ portrait?: boolean }> = ({ portrait = false }) => {
  return (
    <div
      data-testid="pond-scene"
      className="absolute inset-0 w-full h-full pointer-events-none"
    >
      {/* Pond background SVG (water & shore ring) */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="pondWater" x1="0" y1="0" x2={portrait ? 1 : 0} y2={portrait ? 0 : 1}>
            <stop offset="0%" stopColor="#D6E5E1" />
            <stop offset="55%" stopColor="#C2DAD6" />
            <stop offset="100%" stopColor="#A9CBC7" />
          </linearGradient>
          <clipPath id="pondWaterClip">
            <path d={pondOutlinePath(1)} />
          </clipPath>
        </defs>
        <g transform={portrait ? PORTRAIT_SVG_TRANSFORM : undefined}>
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

          {/* Underwater fish shadow */}
          <g data-testid="pond-fish" className="pointer-events-none">
            <g transform="translate(36, 51)">
              <g className="animate-pond-fish">
                {/* Fish body */}
                <path
                  d="M -2.2 0 C -1.4 -0.95 1.1 -1.05 2.4 0 C 1.1 1.05 -1.4 0.95 -2.2 0 Z"
                  fill="#5E8E8B"
                />
                {/* Pectoral fins */}
                <ellipse
                  cx="0.4"
                  cy="-0.85"
                  rx="0.65"
                  ry="0.28"
                  transform="rotate(-28 0.4 -0.85)"
                  fill="#5E8E8B"
                  opacity="0.8"
                />
                <ellipse
                  cx="0.4"
                  cy="0.85"
                  rx="0.65"
                  ry="0.28"
                  transform="rotate(28 0.4 0.85)"
                  fill="#5E8E8B"
                  opacity="0.8"
                />
                {/* Tail fin */}
                <g className="animate-fish-tail" style={{ transformOrigin: '-2.1px 0px' }}>
                  <path d="M -2.0 0 L -3.4 -0.85 Q -2.9 0 -3.4 0.85 Z" fill="#5E8E8B" />
                </g>
              </g>
            </g>
          </g>

          {/* Water surface ripples */}
          <g data-testid="pond-ripples" className="pointer-events-none">
            {POND_RIPPLES.map((r) => {
              const innerDelay = `${(parseFloat(r.delay) - 1.4).toFixed(1)}s`;
              return (
                <g key={r.id} transform={`translate(${r.cx}, ${r.cy})`}>
                  <ellipse
                    className="animate-pond-ripple"
                    style={{ animationDelay: r.delay }}
                    cx="0"
                    cy="0"
                    rx={r.rx}
                    ry={r.ry}
                    fill="none"
                    stroke="#EAF4F1"
                    strokeWidth={1.5}
                    vectorEffect="non-scaling-stroke"
                  />
                  <ellipse
                    className="animate-pond-ripple"
                    style={{ animationDelay: innerDelay }}
                    cx="0"
                    cy="0"
                    rx={r.rx * 0.58}
                    ry={r.ry * 0.58}
                    fill="none"
                    stroke="#EAF4F1"
                    strokeWidth={1.2}
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              );
            })}
          </g>
        </g>
      </svg>

      {/* Floating lilypads: independent layer with preserved aspect ratio */}
      <div data-testid="pond-lilypads" className="absolute inset-0 w-full h-full pointer-events-none">
        {POND_LILYPADS.map((pad) => {
          const pos = portrait ? toPortraitPoint({ x: pad.cx, y: pad.cy }) : { x: pad.cx, y: pad.cy };
          const rxPx = pad.rx * 10;
          const ryPx = pad.ry * 10;
          return (
            <div
              key={pad.id}
              data-testid={`pond-lilypad-${pad.id}`}
              className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none flex items-center justify-center"
              style={{
                left: `${pos.x}%`,
                top: `${pos.y}%`,
                transform: `rotate(${pad.rotation}deg) scale(${portrait ? 0.85 : 1})`,
              }}
            >
              <svg
                width={rxPx * 2}
                height={ryPx * 2}
                viewBox={`${-rxPx} ${-ryPx} ${rxPx * 2} ${ryPx * 2}`}
                className="overflow-visible"
              >
                <g className="animate-lilypad-float" style={{ animationDelay: pad.delay }}>
                  {/* Soft water shadow */}
                  <ellipse
                    cx="0.8"
                    cy="1.2"
                    rx={rxPx * 1.04}
                    ry={ryPx * 1.04}
                    fill="#6E9B98"
                    opacity="0.2"
                  />
                  {/* Pad leaf body */}
                  <path
                    d={lilypadPath(rxPx, ryPx)}
                    fill="#96BF82"
                    stroke="#6E9B59"
                    strokeWidth={1.4}
                    strokeLinejoin="round"
                    opacity={0.88}
                  />
                  {/* Subtle center vein highlight */}
                  <path
                    d={`M 0 0 L ${(-rxPx * 0.62).toFixed(2)} 0 M 0 0 L ${(-rxPx * 0.42).toFixed(2)} ${(-ryPx * 0.42).toFixed(2)} M 0 0 L ${(-rxPx * 0.42).toFixed(2)} ${(ryPx * 0.42).toFixed(2)}`}
                    stroke="#B5D6A3"
                    strokeWidth={1.1}
                    strokeLinecap="round"
                    opacity={0.65}
                  />
                </g>
              </svg>
            </div>
          );
        })}
      </div>
    </div>
  );
};
