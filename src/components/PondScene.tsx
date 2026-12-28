/* oxlint-disable react/only-export-components */
import React from 'react';
import { organicPondOutline, pondOutlinePath } from '../utils/pondShape';
import { PORTRAIT_SVG_TRANSFORM, toPortraitPoint } from '../utils/viewOrientation';

export interface PondLilypadSpec {
  id: string;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  rotation: number;
  delay: string;
  /** Delicate bloom resting on the leaf: a full water lily or a closed bud. */
  bloom?: 'lily' | 'bud';
}

export const POND_LILYPADS: readonly PondLilypadSpec[] = [
  { id: 'top-main', cx: 46, cy: 19, rx: 2.2, ry: 1.65, rotation: -18, delay: '0s', bloom: 'lily' },
  { id: 'top-small', cx: 50.2, cy: 20.4, rx: 1.35, ry: 1.0, rotation: 24, delay: '-2.4s', bloom: 'bud' },
  { id: 'bottom-left', cx: 26, cy: 79, rx: 2.1, ry: 1.55, rotation: 32, delay: '-1.6s' },
  { id: 'bottom-right-main', cx: 74, cy: 78, rx: 2.25, ry: 1.65, rotation: -142, delay: '-3.8s', bloom: 'lily' },
  { id: 'bottom-right-small', cx: 70.2, cy: 79.5, rx: 1.3, ry: 0.98, rotation: -95, delay: '-5.1s', bloom: 'bud' },
];

interface ShoreClusterSpec {
  id: string;
  cx: number;
  cy: number;
  rotation: number;
  variant: 'boulder' | 'pebbleBed' | 'reeds';
  hasCattail?: boolean;
}

const SHORE_CLUSTERS: readonly ShoreClusterSpec[] = [
  { id: 'nw', cx: 24, cy: 19, rotation: 12, variant: 'boulder', hasCattail: true },
  { id: 'n', cx: 52, cy: 13.5, rotation: -6, variant: 'pebbleBed' },
  { id: 'ne', cx: 77, cy: 19, rotation: -18, variant: 'reeds', hasCattail: true },
  { id: 'sw', cx: 23, cy: 80, rotation: 24, variant: 'reeds', hasCattail: true },
  { id: 's', cx: 48, cy: 87, rotation: 8, variant: 'pebbleBed' },
  { id: 'se', cx: 78, cy: 80, rotation: -20, variant: 'boulder' },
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
  { id: 'nw', cx: 34, cy: 28, rx: 2.8, ry: 1.9, delay: '0s' },
  { id: 'ne', cx: 63, cy: 30, rx: 2.5, ry: 1.7, delay: '-7.9s' },
  { id: 'sw', cx: 33, cy: 65, rx: 2.5, ry: 1.7, delay: '-6.4s' },
  { id: 'se', cx: 66, cy: 67, rx: 3.1, ry: 2.1, delay: '-3.2s' },
];

/** Concentric ripple rings per site, staggered so each expands a step behind the last. */
const RIPPLE_RINGS: readonly { readonly scale: number; readonly width: number; readonly lag: number }[] = [
  { scale: 1, width: 1.5, lag: 0 },
  { scale: 0.6, width: 1.25, lag: 3.2 },
  { scale: 0.32, width: 1, lag: 6.4 },
];

/** Tiny river pebbles dotted along the beach ring (safely on the land side, pv ≥ 1.1). */
const SHORE_PEBBLES: readonly { readonly cx: number; readonly cy: number; readonly rx: number; readonly ry: number; readonly tone: string }[] = [
  { cx: 84.2, cy: 70.6, rx: 0.9, ry: 0.62, tone: '#C9BFA9' },
  { cx: 80.8, cy: 80.9, rx: 0.7, ry: 0.5, tone: '#D1CFC7' },
  { cx: 67.8, cy: 86.4, rx: 0.85, ry: 0.6, tone: '#B3AFA4' },
  { cx: 25.7, cy: 85.2, rx: 0.75, ry: 0.55, tone: '#C6C2B8' },
  { cx: 17, cy: 75.5, rx: 0.9, ry: 0.6, tone: '#C9BFA9' },
  { cx: 15, cy: 30.2, rx: 0.7, ry: 0.52, tone: '#D1CFC7' },
  { cx: 22.6, cy: 17.1, rx: 0.85, ry: 0.58, tone: '#B3AFA4' },
  { cx: 43.4, cy: 12.6, rx: 0.7, ry: 0.5, tone: '#C6C2B8' },
  { cx: 76.6, cy: 16.4, rx: 0.9, ry: 0.6, tone: '#C9BFA9' },
  { cx: 84.2, cy: 27, rx: 0.72, ry: 0.5, tone: '#D1CFC7' },
];

/** Soft moss tufts creeping from the meadow onto the beach ring. */
const SHORE_MOSS: readonly { readonly cx: number; readonly cy: number; readonly rx: number; readonly ry: number; readonly rot: number }[] = [
  { cx: 84.2, cy: 77.5, rx: 2.6, ry: 1.5, rot: -60 },
  { cx: 34.8, cy: 88.4, rx: 3, ry: 1.6, rot: 8 },
  { cx: 15.9, cy: 22.6, rx: 2.4, ry: 1.4, rot: 40 },
  { cx: 68.5, cy: 12.1, rx: 2.8, ry: 1.5, rot: -15 },
];

/** Static sunlit caustic bands shimmering on the water (all deep inside the shoreline). */
const SUNLIGHT_CAUSTICS: readonly { readonly d: string; readonly width: number; readonly opacity: number; readonly tone: string }[] = [
  { d: 'M 28 30 Q 44 25 58 32', width: 2.6, opacity: 0.16, tone: '#FFFFFF' },
  { d: 'M 32 40 Q 50 35 64 42', width: 2, opacity: 0.14, tone: '#EAF4F1' },
  { d: 'M 38 26 Q 52 21 66 28', width: 1.4, opacity: 0.12, tone: '#EAF4F1' },
  { d: 'M 34 64 Q 48 59 60 66', width: 1.8, opacity: 0.1, tone: '#EAF4F1' },
];

/** Leaf veins radiating from the pad notch, as fractions of the pad radii. */
const LILYPAD_VEINS: readonly { readonly x: number; readonly y: number; readonly bow: number }[] = [
  { x: -0.6, y: -0.42, bow: 0.06 },
  { x: -0.72, y: -0.1, bow: 0.05 },
  { x: -0.72, y: 0.12, bow: -0.05 },
  { x: -0.5, y: 0.5, bow: -0.06 },
  { x: -0.15, y: -0.58, bow: 0.07 },
  { x: -0.1, y: 0.6, bow: -0.07 },
  { x: 0.34, y: -0.5, bow: 0.06 },
  { x: 0.36, y: 0.46, bow: -0.05 },
];

const LILY_PETAL_ANGLES = [0, 72, 144, 216, 288] as const;

function rippleDelay(delay: string, lag: number): string {
  return `${(parseFloat(delay) - lag).toFixed(1)}s`;
}

/** Organic lilypad leaf: two softly asymmetric lobes meeting at a narrow forward notch. */
function lilypadPath(rx: number, ry: number): string {
  const notch = 0.3;
  const lipX = (rx * Math.cos(notch)).toFixed(2);
  const lipY = (ry * Math.sin(notch)).toFixed(2);
  return [
    'M 0 0',
    `L ${lipX} ${(-ry * Math.sin(notch)).toFixed(2)}`,
    `A ${(rx * 1.02).toFixed(2)} ${(ry * 1.05).toFixed(2)} 0 1 0 ${(-rx * 0.97).toFixed(2)} ${(ry * 0.06).toFixed(2)}`,
    `A ${(rx * 0.99).toFixed(2)} ${(ry * 0.96).toFixed(2)} 0 0 0 ${lipX} ${lipY}`,
    'Z',
  ].join(' ');
}

/** Rounded water lily resting on a pad leaf (static shapes, moves only with the pad float). */
function LilyBloom({ scale }: { scale: number }): React.ReactElement {
  return (
    <g transform={`scale(${scale.toFixed(2)})`}>
      <ellipse cx="0.4" cy="4.6" rx="5.4" ry="1.9" fill="#4D7672" opacity="0.16" />
      {LILY_PETAL_ANGLES.map((angle) => (
        <ellipse
          key={`outer-${angle}`}
          cx="0"
          cy="-3.1"
          rx="2.7"
          ry="4.1"
          transform={`rotate(${angle})`}
          fill="#F2DAD5"
        />
      ))}
      {LILY_PETAL_ANGLES.map((angle) => (
        <ellipse
          key={`inner-${angle}`}
          cx="0"
          cy="-1.9"
          rx="1.9"
          ry="3"
          transform={`rotate(${angle + 36})`}
          fill="#FAF1E8"
        />
      ))}
      <circle r="2" fill="#E3C083" />
      <circle r="1" fill="#D5AC66" />
    </g>
  );
}

/** Closed blush bud nestling at a leaf edge. */
function LilyBud({ scale }: { scale: number }): React.ReactElement {
  return (
    <g transform={`scale(${scale.toFixed(2)})`}>
      <ellipse cx="0.3" cy="3.6" rx="3.4" ry="1.3" fill="#4D7672" opacity="0.16" />
      <path
        d="M 0 2.6 C -2.3 0.9 -2.5 -2.2 0 -4.4 C 2.5 -2.2 2.3 0.9 0 2.6 Z"
        fill="#EFD4CE"
      />
      <path
        d="M 0 2.2 C -1 0.8 -1.1 -1.4 0 -3.4 C 1.1 -1.4 1 0.8 0 2.2 Z"
        fill="#FAF1E8"
        opacity="0.7"
      />
      <path
        d="M -2 2.6 Q 0 4.4 2 2.6"
        stroke="#6E9B59"
        strokeWidth="0.9"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
}

/** Shared fish silhouette drawn in a -36..28 × -16..16 box around origin. */
function FishShadow({ delay }: { delay?: string }): React.ReactElement {
  return (
    <>
      {/* Soft rounded body */}
      <path
        d="M 24 0 C 21 -6.5 10 -10.5 -2 -10.2 C -13 -9.9 -19.5 -5.5 -22 0 C -19.5 5.5 -13 9.9 -2 10.2 C 10 10.5 21 6.5 24 0 Z"
        fill="#4D7672"
      />
      {/* Gentle dorsal hump */}
      <path
        d="M -7 -9.4 C -3 -12.2 4 -12.4 9 -9.6 C 4 -10.6 -1.5 -10.5 -7 -9.4 Z"
        fill="#4D7672"
        opacity="0.9"
      />
      {/* Pectoral fins */}
      <ellipse cx="7" cy="-7.5" rx="5.5" ry="2.4" transform="rotate(-24 7 -7.5)" fill="#4D7672" opacity="0.85" />
      <ellipse cx="7" cy="7.5" rx="5.5" ry="2.4" transform="rotate(24 7 7.5)" fill="#4D7672" opacity="0.85" />
      {/* Two-lobed tail fin swaying around an explicit pixel origin */}
      <g className="animate-fish-tail" style={{ transformOrigin: '-20px 0px', animationDelay: delay }}>
        <path
          d="M -20 0 C -25 -2.5 -29 -6.5 -34 -9.5 C -31 -5 -31 5 -34 9.5 C -29 6.5 -25 2.5 -20 0 Z"
          fill="#4D7672"
        />
      </g>
    </>
  );
}

/** Shoreline cluster artwork: boulder trio, pebble bed, or tall reeds with cattails. */
function ShoreClusterArt({ cluster }: { cluster: ShoreClusterSpec }): React.ReactElement {
  return (
    <svg width={56} height={44} viewBox="-28 -26 56 44" className="overflow-visible">
      {/* Under-shadow beneath stones and grass (static vector shape) */}
      <ellipse cx="0" cy="6" rx="18" ry="6.5" fill="#4B5E3C" opacity="0.2" />

      {/* Moss carpet the cluster rests on */}
      <path
        d="M -16 6 Q -12 1 -4 2 Q 6 0 14 5 Q 6 9 -4 9 Q -11 9 -16 6 Z"
        fill="#85A46C"
        opacity="0.75"
      />

      {/* Reed blades and cattails (rumput) */}
      <g fill="none" strokeLinecap="round">
        <path d="M -12 5 C -15 -4 -19 -11 -24 -15" stroke="#5F8848" strokeWidth="2" />
        <path d="M -9 5 C -9 -6 -8 -15 -7 -21" stroke="#7FA964" strokeWidth="2.2" />
        <path d="M 12 5 C 15 -3 18 -9 22 -12" stroke="#6A9452" strokeWidth="2" />
        {cluster.variant === 'reeds' && (
          <>
            <path d="M -3 5 C -5 -5 -6 -14 -5 -24" stroke="#6A9452" strokeWidth="2" />
            <path d="M 0 5 C 2 -6 3 -16 4 -23" stroke="#7FA964" strokeWidth="2" />
            <path d="M 6 5 C 8 -4 10 -11 13 -17" stroke="#5F8848" strokeWidth="1.8" />
          </>
        )}
        {cluster.hasCattail && (
          <>
            <path d="M 9 5 C 10 -6 11 -15 11.5 -22" stroke="#6F9357" strokeWidth="1.6" />
            <rect x="9.2" y="-21" width="4.6" height="11" rx="2.3" fill="#8C6548" />
            <path d="M 11.5 -21 L 11.5 -24.5" stroke="#6F9357" strokeWidth="1.1" />
          </>
        )}
      </g>

      {/* Stones (bebatuan), varying by cluster character */}
      {cluster.variant === 'boulder' && (
        <>
          <path
            d="M -15 5 C -15.5 -4 -9 -11.5 -1 -11.5 C 8 -11.5 13.5 -6 13 2.5 C 12.5 8 6 10.5 -3 10 C -10.5 9.6 -14.8 8 -15 5 Z"
            fill="#B3AFA4"
            stroke="#969185"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <path
            d="M -10.5 -4.5 C -7 -9.5 -1 -10.5 5.5 -7.5"
            stroke="#DCD8CE"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
            opacity="0.85"
          />
          <ellipse cx="-6.5" cy="-2" rx="4" ry="2.2" fill="#85A46C" opacity="0.9" />
          <ellipse cx="-3" cy="0.5" rx="2.2" ry="1.3" fill="#9BB583" opacity="0.8" />
          <ellipse cx="17" cy="6.5" rx="5.2" ry="3.6" transform="rotate(-8 17 6.5)" fill="#C9BFA9" stroke="#A79D86" strokeWidth="1" />
          <ellipse cx="15.8" cy="5.2" rx="2.4" ry="1.1" fill="#DDD5C2" opacity="0.8" />
        </>
      )}
      {cluster.variant === 'pebbleBed' && (
        <>
          <ellipse cx="-6" cy="3" rx="8" ry="5.5" transform="rotate(-6 -6 3)" fill="#D1CFC7" stroke="#B5B2A6" strokeWidth="1" />
          <ellipse cx="-8.5" cy="1" rx="3.2" ry="1.4" fill="#E4E2DA" opacity="0.8" />
          <ellipse cx="8" cy="5" rx="6" ry="4.2" transform="rotate(10 8 5)" fill="#C9BFA9" stroke="#A79D86" strokeWidth="1" />
          <ellipse cx="6.4" cy="3.4" rx="2.4" ry="1.1" fill="#DDD5C2" opacity="0.8" />
          <ellipse cx="16" cy="2" rx="3.6" ry="2.6" transform="rotate(-14 16 2)" fill="#9E998E" stroke="#858075" strokeWidth="1" />
          <ellipse cx="15.2" cy="1" rx="1.5" ry="0.8" fill="#C6C2B8" opacity="0.8" />
          <ellipse cx="-15" cy="7" rx="2.2" ry="1.5" fill="#C6C2B8" stroke="#A9A598" strokeWidth="0.8" />
        </>
      )}
      {cluster.variant === 'reeds' && (
        <>
          <ellipse cx="-8" cy="7" rx="4.4" ry="3" transform="rotate(-10 -8 7)" fill="#B3AFA4" stroke="#969185" strokeWidth="0.9" />
          <ellipse cx="4" cy="8" rx="3.4" ry="2.4" transform="rotate(12 4 8)" fill="#C9BFA9" stroke="#A79D86" strokeWidth="0.9" />
          <ellipse cx="-9.4" cy="5.8" rx="1.8" ry="0.9" fill="#DCD8CE" opacity="0.8" />
          <ellipse cx="-14" cy="4" rx="2" ry="1.3" fill="#85A46C" opacity="0.85" />
        </>
      )}
    </svg>
  );
}

export const PondScene: React.FC<{ portrait?: boolean }> = ({ portrait = false }) => {
  return (
    <div
      data-testid="pond-scene"
      className="absolute inset-0 w-full h-full pointer-events-none"
    >
      {/* Pond background SVG (water, bank rings & still-water light) */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="pondWater" x1="0" y1="0" x2={portrait ? 1 : 0} y2={portrait ? 0 : 1}>
            <stop offset="0%" stopColor="#D6E5E1" />
            <stop offset="50%" stopColor="#C2DAD6" />
            <stop offset="100%" stopColor="#A9CBC7" />
          </linearGradient>
          {/* Deep still-water heart shaded toward the pond centre */}
          <radialGradient id="pondDepth" gradientUnits="userSpaceOnUse" cx={52} cy={56} r={38}>
            <stop offset="0%" stopColor="#4D7672" stopOpacity={0.14} />
            <stop offset="55%" stopColor="#4D7672" stopOpacity={0.05} />
            <stop offset="100%" stopColor="#4D7672" stopOpacity={0} />
          </radialGradient>
        </defs>
        <g transform={portrait ? PORTRAIT_SVG_TRANSFORM : undefined}>
          {/* Organic meadow-to-bank transition: mossy rim meeting the meadow */}
          <path d={organicPondOutline(1.13, 0.018)} fill="#8EA872" />
          <path
            d={organicPondOutline(1.13, 0.018)}
            fill="none"
            stroke="#758E5C"
            strokeWidth={1.6}
            vectorEffect="non-scaling-stroke"
            opacity={0.4}
          />

          {/* Lush moss bank shelf */}
          <path d={organicPondOutline(1.07, 0.016)} fill="#A2BE83" />

          {/* Warm sandy beach ring */}
          <path d={organicPondOutline(1.034, 0.014)} fill="#DDD2B8" />

          {/* Wet silt rim along the water's edge */}
          <path d={organicPondOutline(1.012, 0.01)} fill="#C2B493" />

          {/* Water body: calm mint-teal gradient, the authoritative waterline */}
          <path data-testid="pond-water" d={pondOutlinePath(1)} fill="url(#pondWater)" />

          {/* Deep still-water shading toward the pond heart */}
          <path d={pondOutlinePath(1)} fill="url(#pondDepth)" />

          {/* Far bank inner shadow where the water deepens */}
          <path
            d="M 26 27 Q 50 16.5 74 27"
            fill="none"
            stroke="#4D7672"
            strokeWidth={4.5}
            strokeLinecap="round"
            opacity={0.08}
          />

          {/* Soft sun glow pooled near the near bank */}
          <path
            d="M 30 74 Q 50 82 70 74"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={3}
            strokeLinecap="round"
            opacity={0.12}
          />

          {/* Stepped shallow shelf contours */}
          <path
            d={pondOutlinePath(0.94)}
            fill="none"
            stroke="#EAF4F1"
            strokeWidth={1.8}
            vectorEffect="non-scaling-stroke"
            opacity={0.45}
          />
          <path
            d={pondOutlinePath(0.86)}
            fill="none"
            stroke="#D6E5E1"
            strokeWidth={1.4}
            vectorEffect="non-scaling-stroke"
            opacity={0.4}
          />

          {/* Sunlit caustics drifting almost imperceptibly across the still water */}
          <g className="animate-caustic-shimmer" style={{ animationDelay: '-4s' }}>
            {SUNLIGHT_CAUSTICS.map((caustic) => (
              <path
                key={caustic.d}
                d={caustic.d}
                fill="none"
                stroke={caustic.tone}
                strokeWidth={caustic.width}
                strokeLinecap="round"
                opacity={caustic.opacity}
              />
            ))}
          </g>

          {/* Waterline: crisp light edge plus an organic foam glimmer hugging the shore */}
          <path
            d={pondOutlinePath(1)}
            fill="none"
            stroke="#EAF4F1"
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
            opacity={0.5}
          />
          <path
            d={organicPondOutline(1.006, 0.01)}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={1.5}
            vectorEffect="non-scaling-stroke"
            opacity={0.55}
          />

          {/* Concentric surface ripples breathing outward */}
          <g data-testid="pond-ripples" className="pointer-events-none">
            {POND_RIPPLES.map((ripple) => (
              <g key={ripple.id} transform={`translate(${ripple.cx}, ${ripple.cy})`}>
                {RIPPLE_RINGS.map((ring) => (
                  <ellipse
                    key={ring.scale}
                    className="animate-pond-ripple"
                    style={{ animationDelay: rippleDelay(ripple.delay, ring.lag) }}
                    cx="0"
                    cy="0"
                    rx={ripple.rx * ring.scale}
                    ry={ripple.ry * ring.scale}
                    fill="none"
                    stroke="#EAF4F1"
                    strokeWidth={ring.width}
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
              </g>
            ))}
          </g>

          {/* River pebbles and moss tufts scattered along the beach ring */}
          {SHORE_PEBBLES.map((pebble) => (
            <ellipse
              key={`pebble-${pebble.cx}-${pebble.cy}`}
              cx={pebble.cx}
              cy={pebble.cy}
              rx={pebble.rx}
              ry={pebble.ry}
              fill={pebble.tone}
              stroke="#A9A598"
              strokeWidth={0.25}
            />
          ))}
          {SHORE_MOSS.map((tuft) => (
            <g key={`moss-${tuft.cx}-${tuft.cy}`} transform={`rotate(${tuft.rot} ${tuft.cx} ${tuft.cy})`}>
              <ellipse cx={tuft.cx} cy={tuft.cy} rx={tuft.rx} ry={tuft.ry} fill="#A2BE83" opacity={0.8} />
              <ellipse
                cx={tuft.cx - tuft.rx * 0.25}
                cy={tuft.cy - tuft.ry * 0.2}
                rx={tuft.rx * 0.5}
                ry={tuft.ry * 0.45}
                fill="#8EA872"
                opacity={0.6}
              />
            </g>
          ))}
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
              <FishShadow />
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
              <FishShadow delay="-1.6s" />
            </svg>
          </div>
        </div>
      </div>

      {/* Shoreline rocks and grass clusters (Bebatuan dan Rumput di Pinggiran Kolam) */}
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
                <ShoreClusterArt cluster={cluster} />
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
          const bloomScale = Math.min(1.05, Math.max(0.62, rxPx / 22));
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
                  {/* Organic notched leaf with softly asymmetric lobes */}
                  <path
                    d={lilypadPath(rxPx, ryPx)}
                    fill="#96BF82"
                    stroke="#6E9B59"
                    strokeWidth={1.3}
                    strokeLinejoin="round"
                    opacity={0.9}
                  />
                  {/* Sunlit patch across the leaf centre */}
                  <ellipse
                    cx={-rxPx * 0.15}
                    cy={-ryPx * 0.1}
                    rx={rxPx * 0.55}
                    ry={ryPx * 0.5}
                    fill="#B5D6A3"
                    opacity="0.35"
                  />
                  {/* Curved veins fanning from the notch */}
                  <path
                    d={LILYPAD_VEINS.map(
                      (vein) =>
                        `M 0 0 Q ${(vein.x * rxPx * 0.5).toFixed(2)} ${(vein.y * ryPx * 0.5 + vein.bow * ryPx).toFixed(2)} ${(vein.x * rxPx).toFixed(2)} ${(vein.y * ryPx).toFixed(2)}`
                    ).join(' ')}
                    fill="none"
                    stroke="#B5D6A3"
                    strokeWidth={1.1}
                    strokeLinecap="round"
                    opacity={0.6}
                  />
                  {pad.bloom === 'lily' && (
                    <g transform={`translate(${(rxPx * 0.3).toFixed(1)} ${(-ryPx * 0.42).toFixed(1)})`}>
                      <LilyBloom scale={bloomScale} />
                    </g>
                  )}
                  {pad.bloom === 'bud' && (
                    <g transform={`translate(${(rxPx * 0.26).toFixed(1)} ${(-ryPx * 0.34).toFixed(1)})`}>
                      <LilyBud scale={bloomScale * 0.9} />
                    </g>
                  )}
                </g>
              </svg>
            </div>
          );
        })}
      </div>
    </div>
  );
};
