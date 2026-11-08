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

          {/* Shallow-light inner shelf */}
          <path d={pondOutlinePath(0.92)} fill="#BDD8D2" opacity={0.45} />
          <path
            d={pondOutlinePath(0.92)}
            fill="none"
            stroke="#EAF4F1"
            strokeWidth={1.5}
            vectorEffect="non-scaling-stroke"
            opacity={0.5}
          />

          {/* Submerged river pebbles on shallow pond bed */}
          <g data-testid="pond-bed-pebbles" className="pointer-events-none" opacity={0.32}>
            {/* North-west pebble cluster */}
            <ellipse cx="32" cy="24" rx="1.6" ry="1.1" transform="rotate(-15 32 24)" fill="#688C86" />
            <ellipse cx="34.2" cy="25.2" rx="1.1" ry="0.8" transform="rotate(22 34.2 25.2)" fill="#789C96" />
            <ellipse cx="31.2" cy="26" rx="0.8" ry="0.6" fill="#88ACA6" />

            {/* South-east pebble cluster */}
            <ellipse cx="69" cy="74" rx="1.8" ry="1.2" transform="rotate(35 69 74)" fill="#688C86" />
            <ellipse cx="71.5" cy="73" rx="1.2" ry="0.9" transform="rotate(-18 71.5 73)" fill="#789C96" />
            <ellipse cx="67.5" cy="76" rx="0.9" ry="0.65" fill="#88ACA6" />

            {/* South-west pebble cluster */}
            <ellipse cx="23" cy="67" rx="1.5" ry="1.0" transform="rotate(28 23 67)" fill="#688C86" />
            <ellipse cx="25.2" cy="68.2" rx="1.0" ry="0.75" transform="rotate(-10 25.2 68.2)" fill="#789C96" />
          </g>

          {/* Submerged aquatic watergrass fronds along the bank */}
          <g data-testid="pond-watergrass" className="pointer-events-none" opacity={0.32}>
            {/* East bank fronds */}
            <path d="M 78 34 Q 75 30 72 26 Q 74 31 77 35 Z" fill="#5C8567" />
            <path d="M 79 36 Q 76 33 74 29 Q 76 34 78.5 37 Z" fill="#6E9979" />
            <path d="M 80 38 Q 78 35 77 31 Q 78.5 36 80 39 Z" fill="#5C8567" />

            {/* West bank fronds */}
            <path d="M 21 38 Q 24 34 26 30 Q 24 35 21.5 39 Z" fill="#5C8567" />
            <path d="M 20 41 Q 23 37 25 33 Q 23 38 20.5 42 Z" fill="#6E9979" />
          </g>

          {/* Mid-depth water shelf */}
          <path d={pondOutlinePath(0.72)} fill="#8CAFA8" opacity={0.52} />
          <path
            d={pondOutlinePath(0.72)}
            fill="none"
            stroke="#B0D5CE"
            strokeWidth={1.2}
            vectorEffect="non-scaling-stroke"
            opacity={0.4}
          />

          {/* Deep water core (lagoon depth) */}
          <path d={pondOutlinePath(0.48)} fill="#648E88" opacity={0.58} />
          <path
            d={pondOutlinePath(0.48)}
            fill="none"
            stroke="#8EB7B0"
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
            opacity={0.35}
          />

          {/* Deepest central trench */}
          <path d={pondOutlinePath(0.28)} fill="#4E7872" opacity={0.42} />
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
