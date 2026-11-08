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

interface ShoreClusterSpec {
  id: string;
  cx: number;
  cy: number;
  rotation: number;
  hasCattail?: boolean;
}

const SHORE_CLUSTERS: readonly ShoreClusterSpec[] = [
  { id: 'nw', cx: 24, cy: 19, rotation: 12, hasCattail: true },
  { id: 'n', cx: 52, cy: 13.5, rotation: -6 },
  { id: 'ne', cx: 77, cy: 19, rotation: -18, hasCattail: true },
  { id: 'sw', cx: 23, cy: 80, rotation: 24, hasCattail: true },
  { id: 's', cx: 48, cy: 87, rotation: 8 },
  { id: 'se', cx: 78, cy: 80, rotation: -20 },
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
          {/* Outer meadow bank rim with clear contrast against meadow (#CFDDBF) */}
          <path d={pondOutlinePath(1.12)} fill="#8EA872" />
          <path
            d={pondOutlinePath(1.12)}
            fill="none"
            stroke="#758E5C"
            strokeWidth={1.8}
            vectorEffect="non-scaling-stroke"
            opacity={0.45}
          />

          {/* Lush moss bank inner shelf */}
          <path d={pondOutlinePath(1.06)} fill="#A2BE83" />

          {/* Warm sandy beach ring */}
          <path d={pondOutlinePath(1.03)} fill="#DDD2B8" />

          {/* Wet sand rim along water's edge */}
          <path d={pondOutlinePath(1.012)} fill="#C2B493" />

          {/* Water body: Clean, calm original mint-teal water gradient restored */}
          <path data-testid="pond-water" d={pondOutlinePath(1)} fill="url(#pondWater)" />

          {/* Glistening white shoreline waterline crest */}
          <path
            d={pondOutlinePath(1)}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={1.8}
            vectorEffect="non-scaling-stroke"
            opacity={0.75}
          />

          {/* Shallow light inner water contour */}
          <path
            d={pondOutlinePath(0.92)}
            fill="none"
            stroke="#EAF4F1"
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
            opacity={0.5}
          />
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
      {/* Underwater fish shadows: calm horizontal glide across deep pond water */}
      <div
        data-testid="pond-fish"
        className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden"
      >
        {/* Parent fish */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{
            left: '36%',
            top: portrait ? '49%' : '50%',
          }}
        >
          <div className="animate-pond-fish">
            <svg
              width={portrait ? 56 : 64}
              height={portrait ? 28 : 32}
              viewBox="-36 -16 64 32"
              className="overflow-visible"
            >
              {/* Fish body */}
              <path
                d="M -22 0 C -14 -9.5 11 -10.5 24 0 C 11 10.5 -14 9.5 -22 0 Z"
                fill="#4D7672"
              />
              {/* Pectoral fins */}
              <ellipse
                cx="4"
                cy="-8.5"
                rx="6.5"
                ry="2.8"
                transform="rotate(-28 4 -8.5)"
                fill="#4D7672"
                opacity="0.85"
              />
              <ellipse
                cx="4"
                cy="8.5"
                rx="6.5"
                ry="2.8"
                transform="rotate(28 4 8.5)"
                fill="#4D7672"
                opacity="0.85"
              />
              {/* Tail fin */}
              <g className="animate-fish-tail" style={{ transformOrigin: '-20px 0px' }}>
                <path d="M -20 0 L -34 -8.5 Q -29 0 -34 8.5 Z" fill="#4D7672" />
              </g>
            </svg>
          </div>
        </div>

        {/* Companion baby fish shadow gliding gently behind */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{
            left: '39%',
            top: portrait ? '53%' : '54%',
          }}
        >
          <div className="animate-pond-fish" style={{ animationDelay: '-3.8s' }}>
            <svg
              width={portrait ? 36 : 42}
              height={portrait ? 18 : 21}
              viewBox="-36 -16 64 32"
              className="overflow-visible"
            >
              {/* Little fish body */}
              <path
                d="M -22 0 C -14 -9.5 11 -10.5 24 0 C 11 10.5 -14 9.5 -22 0 Z"
                fill="#4D7672"
              />
              {/* Pectoral fins */}
              <ellipse
                cx="4"
                cy="-8.5"
                rx="6.5"
                ry="2.8"
                transform="rotate(-28 4 -8.5)"
                fill="#4D7672"
                opacity="0.8"
              />
              <ellipse
                cx="4"
                cy="8.5"
                rx="6.5"
                ry="2.8"
                transform="rotate(28 4 8.5)"
                fill="#4D7672"
                opacity="0.8"
              />
              {/* Tail fin */}
              <g className="animate-fish-tail" style={{ transformOrigin: '-20px 0px', animationDelay: '-1.2s' }}>
                <path d="M -20 0 L -34 -8.5 Q -29 0 -34 8.5 Z" fill="#4D7672" />
              </g>
            </svg>
          </div>
        </div>
      </div>
      {/* Shoreline Rocks and Grass clusters (Bebatuan dan Rumput di Pinggiran Kolam) */}
      <div data-testid="pond-bed-pebbles" className="absolute inset-0 w-full h-full pointer-events-none">
        <div data-testid="pond-watergrass" className="absolute inset-0 w-full h-full pointer-events-none">
        {SHORE_CLUSTERS.map((cluster) => {
          const pos = portrait ? toPortraitPoint({ x: cluster.cx, y: cluster.cy }) : { x: cluster.cx, y: cluster.cy };
          return (
            <div
              key={cluster.id}
              data-testid={`pond-shore-cluster-${cluster.id}`}
              className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none flex items-center justify-center"
              style={{
                left: `${pos.x}%`,
                top: `${pos.y}%`,
                transform: `rotate(${cluster.rotation}deg) scale(${portrait ? 0.85 : 1})`,
              }}
            >
              <svg
                width={48}
                height={40}
                viewBox="-24 -24 48 40"
                className="overflow-visible"
              >
                {/* Under-shadow below stones and grass */}
                <ellipse cx="0" cy="4" rx="16" ry="7" fill="#4B5E3C" opacity="0.22" />

                {/* Shoreline grass blades and cattails (rumput) */}
                <g className="shore-watergrass">
                  <path d="M -5 2 Q -10 -10 -16 -16 Q -8 -8 -2 2 Z" fill="#6A9452" />
                  <path d="M -2 2 Q 0 -14 2 -21 Q 4 -12 4 2 Z" fill="#7FA964" />
                  <path d="M 2 2 Q 8 -10 14 -14 Q 7 -7 4 2 Z" fill="#5F8848" />
                  {cluster.hasCattail && (
                    <>
                      <path d="M 5 2 Q 7 -12 8 -26" stroke="#6F9357" strokeWidth="1.8" strokeLinecap="round" fill="none" />
                      <rect x="5.5" y="-24" width="4.5" height="11" rx="2.2" fill="#8C6548" />
                    </>
                  )}
                </g>

                {/* Shoreline river rocks and boulders (bebatuan) */}
                <g className="shore-bed-pebbles">
                  {/* Main granite boulder */}
                  <path
                    d="M -13 2 C -13 -7 -5 -12 3 -11 C 11 -10 14 -5 13 3 C 12 9 5 11 -3 10 C -10 9 -13 7 -13 2 Z"
                    fill="#B3AFA4"
                    stroke="#969185"
                    strokeWidth={1.2}
                    strokeLinejoin="round"
                  />
                  {/* Top highlight crest */}
                  <path
                    d="M -9 -3 C -6 -8 0 -8 6 -5"
                    stroke="#DCD8CE"
                    strokeWidth={1.4}
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.8"
                  />
                  {/* Soft moss patch on rock */}
                  <ellipse cx="-4" cy="-1.5" rx="3.5" ry="2" fill="#85A46C" opacity="0.85" />

                  {/* Small companion pebble resting beside boulder */}
                  <ellipse
                    cx="10"
                    cy="4.5"
                    rx="5.5"
                    ry="3.8"
                    transform="rotate(-10 10 4.5)"
                    fill="#9E998E"
                    stroke="#858075"
                    strokeWidth={1}
                  />
                  <ellipse cx="9" cy="3.2" rx="2.5" ry="1.2" fill="#C6C2B8" opacity="0.75" />
                </g>
              </svg>
            </div>
          );
        })}
        </div>
      </div>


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
