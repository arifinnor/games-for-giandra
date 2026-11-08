import React from 'react';

interface SnailProps {
  orientation: 'left' | 'right';
  isMoving: boolean;
  isWiggling: boolean;
  isEating: boolean;
  isPeeking?: boolean;
}

export const Snail: React.FC<SnailProps> = ({
  orientation,
  isMoving,
  isWiggling,
  isEating,
  isPeeking = false,
}) => {
  const isFlipped = orientation === 'left';

  return (
    <div
      className="relative w-28 h-20 pointer-events-none select-none"
      style={{
        // Orientation flip lives on its own layer: the CSS animations on the
        // inner layer must never override the mirrored transform.
        transform: isFlipped ? 'scaleX(-1)' : 'scaleX(1)',
        transformOrigin: 'center center',
        transition: 'transform 0.3s cubic-bezier(0.45, 0, 0.55, 1)',
      }}
    >
      <div
        className={`w-full h-full ${
          isPeeking
            ? 'animate-snail-peek'
            : isWiggling
              ? 'animate-snail-wiggle'
              : isEating
                ? 'animate-snail-munch'
                : isMoving
                  ? 'animate-snail-crawl'
                  : ''
        }`}
        style={{ transformOrigin: 'bottom center' }}
      >
      <svg
        viewBox="0 0 120 90"
        className="w-full h-full overflow-visible"
      >
        {/* Soft under-shadow */}
        <ellipse
          cx="60"
          cy="78"
          rx="44"
          ry="9"
          fill="#4A453E"
          opacity="0.16"
        />

        {/* Tail and Main Snail Body (Warm Cream #FAF0E6) */}
        <path
          d="M 12 75 C 10 75 20 68 38 68 C 65 68 85 68 96 68 C 104 68 112 60 110 46 C 108 34 94 36 88 52 C 82 56 65 65 30 70 C 18 72 12 75 12 75 Z"
          fill="#FAF0E6"
          stroke="#E4D5C5"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Snail Head */}
        <ellipse
          cx="100"
          cy="48"
          rx="12"
          ry="15"
          fill="#FAF0E6"
          stroke="#E4D5C5"
          strokeWidth="1.5"
        />

        {/* Snail Tentacles / Antennae (bob gently while crawling) */}
        <g className={isMoving ? 'animate-antenna-sway' : undefined}>
          {/* Left Antenna */}
          <path
            d="M 97 36 C 96 26 91 18 89 15"
            fill="none"
            stroke="#FAF0E6"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="89" cy="14" r="3.2" fill="#FAF0E6" stroke="#E4D5C5" strokeWidth="1" />
          <circle cx="89" cy="14" r="1.5" fill="#5C4033" />

          {/* Right Antenna */}
          <path
            d="M 103 36 C 105 26 109 18 111 15"
            fill="none"
            stroke="#FAF0E6"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="111" cy="14" r="3.2" fill="#FAF0E6" stroke="#E4D5C5" strokeWidth="1" />
          <circle cx="111" cy="14" r="1.5" fill="#5C4033" />
        </g>


        {/* Cute eye: joyful crescent arc when peeking, blinking dot when calm */}
        {isPeeking ? (
          <path
            data-testid="snail-eye-happy"
            d="M 101 46 Q 103.5 43 106 46"
            fill="none"
            stroke="#5C4033"
            strokeWidth="2"
            strokeLinecap="round"
          />
        ) : (
          <g className="animate-snail-blink">
            <circle cx="103" cy="46" r="2" fill="#5C4033" />
            <circle cx="104" cy="45" r="0.8" fill="#FFFFFF" />
          </g>
        )}

        {/* Snail Rosy Cheek (blushes a little more during peek-a-boo) */}
        <ellipse
          cx="98"
          cy="52"
          rx={isPeeking ? 4.5 : 3.5}
          ry={isPeeking ? 3.0 : 2.2}
          fill="#E8B4B8"
          opacity={isPeeking ? 0.9 : 0.6}
        />

        {/* Cheerful Gentle Mouth (Smiling, munching, or beaming) */}
        {isEating ? (
          <ellipse cx="106" cy="54" rx="2.5" ry="3.5" fill="#7C4B3B" className="animate-pulse" />
        ) : isPeeking ? (
          <path
            d="M 103 52 Q 106 57 109 52"
            fill="none"
            stroke="#7C4B3B"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M 104 53 Q 106 56 108 53"
            fill="none"
            stroke="#7C4B3B"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        )}

        {/* Snail Shell (Wood Brown #A67B5B) */}
        <g id="shell" transform="translate(18, 16)">
          {/* Main shell round body */}
          <circle
            cx="34"
            cy="36"
            r="30"
            fill="#A67B5B"
            stroke="#8B5A3C"
            strokeWidth="2.5"
          />
          {/* Outer spiral groove */}
          <circle
            cx="34"
            cy="36"
            r="22"
            fill="none"
            stroke="#C49A7A"
            strokeWidth="3"
            opacity="0.8"
          />
          {/* Middle spiral groove */}
          <circle
            cx="34"
            cy="36"
            r="14"
            fill="none"
            stroke="#8B5A3C"
            strokeWidth="2.5"
          />
          {/* Inner spiral center */}
          <circle
            cx="34"
            cy="36"
            r="6"
            fill="#C49A7A"
            opacity="0.9"
          />
          {/* Shell specular soft highlight */}
          <ellipse
            cx="24"
            cy="24"
            rx="9"
            ry="5"
            transform="rotate(-30 24 24)"
            fill="#FFFFFF"
            opacity="0.25"
          />
        </g>
      </svg>
      </div>
    </div>
  );
};
