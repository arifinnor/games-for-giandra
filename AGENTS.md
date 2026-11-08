# Repository Guidelines

## Project Overview
`games-for-giandra` is a calm, low-stimulation interactive web game suite designed for toddlers aged 3–5 years (sensory-motor and pre-operational developmental phases). The primary feature is the **"Jalur Siput" (Snail Path)** interactive calm web experience featuring zero-text UI, no timers/scores, no fail state, and deterministic, soothing feedback.

## Architecture & Data Flow
- **Framework & UI**: React 19 + TypeScript + Vite + Tailwind CSS.
- **Rendering & Game Loop**:
  - SVG and DOM-based rendering with GPU-accelerated CSS transforms and easing (`cubic-bezier(0.45, 0, 0.55, 1)`).
  - Deterministic state machine managing `currentTileIndex`, `movementQueue`, `isMoving`, `orientation`, `isWiggling`, and `isEating`.
  - Queue worker processing single-step crawl animations (800ms per step) with natural squash-and-stretch body deformation.
- **Input Handling & Pathfinding**:
  - **Bidirectional Graph Navigation**: BFS (`findShortestPath`) allows the snail to move forward, turn back to earlier stones, or explore and backtrack out of dead-end branches.
  - **Dynamic Orientation**: Snail smoothly flips facing direction based on horizontal movement vector.
  - **16 Progressive Levels**: Path length grows from 6 stones at Level 1 up to 15+ stones, interspersed with 6 hand-placed climbing and descending turn levels (Levels 4, 8, 12, 14, 15, 16; `LEVEL_COUNT = 16`), with subtle low-stimulation progress dots in the top-left corner.
  - **Dead-End Intersections**: Introduced on Level 2+, allowing toddlers to safely explore side branches with wildflower markers and backtrack freely without any fail states.
  - **Orientation & Dynamic Projection**: Handled via `src/hooks/useIsPortrait.ts` and `src/utils/viewOrientation.ts`. In portrait (`innerHeight > innerWidth`), the scene flips diagonally ($x \leftrightarrow y$) with a $1.2\times$ lateral stretch (`PORTRAIT_STRETCH = 1.2`), running paths top-to-bottom to avoid stone overlapping on narrow phone screens ($390\text{ px}$). SVG elements flip via `PORTRAIT_SVG_TRANSFORM`.
  - Discrete Tap: advance 1 step.
  - Jump Tap: queues sequential waypoints from the current/queued position up to the target index.
  - Continuous Drag (`pointermove`): tracks traversed stones across coordinates without teleportation.
  - 7-second idle helper: softly pulsing finger silhouette guiding the toddler to the first step.
  - Keyboard Support: `Space`, `Enter` move toward destination; arrow keys step directionally; number keys jump to stones; tapping current stone wiggles antennae.
  - Web Audio API using pure sine & triangle oscillators imitating wooden marimba / kalimba chimes.
  - Major Pentatonic scale: $C_4$ (261.63Hz), $D_4$ (293.66Hz), $E_4$ (329.63Hz), $G_4$ (392.00Hz), $A_4$ (440.00Hz), $C_5$ (523.25Hz).
  - No background music loops to preserve peace and silence during pauses.

## Key Directories
- `src/` — Application source code.
  - `src/components/` — UI and game elements:
    - `SnailPathGame.tsx`: Main game loop, queue worker, touch interactions, idle timer, and level crossfades.
    - `Snail.tsx`: Snail actor SVG with antennae, rosy cheeks, animated mouth, and spiral wooden shell.
    - `SteppingStone.tsx`: Flat rounded stones with 80px+ hitboxes, water dew trail, and finish leaf/mushroom.
    - `IdleHelper.tsx`: Gentle pointing finger silhouette guide.
    - `TrailPaths.tsx`: Dotted pebble trails visualising connections between neighbouring stones.
  - `src/hooks/` — Custom React hooks (`useIsPortrait.ts` for viewport aspect-ratio tracking).
  - `src/utils/` — Algorithmic utilities (`pathGenerator.ts` for level recipes, `viewOrientation.ts` for affine projection, `pondShape.ts` for procedural shoreline splines, `gameStorage.ts` for local persistence).
  - `src/audio.ts` — Web Audio API synthesizer for pentatonic acoustic tones, munch chimes, and soft rustles with automatic hardware sleep.
  - `src/types.ts` — Shared interfaces (`TileNode`, `SnailState`, `Point`) and musical constants.
- `tests/` — Automated test suites (unit tests and component integration tests).

## Development Commands
```bash
# Start local development server with Vite HMR
npm run dev

# Build production bundle (TypeScript check + Vite bundle)
npm run build

# Run unit and integration tests with Vitest
npm test

# Run tests in watch mode
npm run test:watch

# Run linter
npm run lint
```

## Code Conventions & Common Patterns
- **TypeScript**: Strict types without unchecked inline object assertions or publishing contracts through `ReturnType<typeof fn>`.
- **Styling**: Tailwind CSS classes combined with scoped animations in `src/index.css`.
- **Muted Earth Tone Palette**:
  - Background: pond water gradient (`#D6E5E1` → `#A9CBC7`) over moss banks (`#A8C493`); stones rest on the water with ripple waterlines (`#EAF4F1`).
  - Stones: Warm Grey (`#D1CFC7`).
  - Snail: Wood Brown shell (`#A67B5B`) & Cream body (`#FAF0E6`).
  - Trail: Glossy dew drop sheen fading smoothly.
- **Touch & Mobile Constraints**:
  - `touch-action: none`, `user-select: none`, `user-scalable=no`.
  - Root container must use `h-dvh` instead of `h-screen` to prevent bottom stone clipping behind mobile browser navigation bars.
  - Every interactive stone retains an active hitbox $\ge 80 \times 80\text{ px}$ (`compact` mode scales art by $0.8\times$ without altering hitbox).

## Mobile Thermal & GPU Budget Guidelines
To prevent mobile overheating and battery drain, all UI and visual code MUST adhere to these GPU/CPU budget rules:
- **No Dynamic CSS Filters on Animated Elements**: NEVER use `blur-2xl`/`blur-3xl` or `drop-shadow-[...]` on translating, scaling, or continuously animating elements.
  - Ambient light/cloud blobs MUST use static CSS `radial-gradient(...)` textures + `will-change: transform`.
  - Stone and actor under-shadows MUST use static vector SVG shapes (`<ellipse fill="..." opacity="...">`), NEVER CSS `drop-shadow` filters which force 60/120Hz GPU blur composition passes.
- **No SVG `clipPath` on Continuously Animated Children**: Do not place moving/pulsing elements inside complex bezier `<g clipPath="...">` masks. Position ambient actors naturally within pond bounds.
- **Gate Infinite Animations to Active Targets**: NEVER run infinite CSS keyframe loops on passive, resting elements. Stone waterline ripples (`animate-ripple-pulse`) MUST only animate when `isCurrent` or `isTarget`; resting stones display static ripples.
- **Avoid `transform-box: fill-box` in SVG**: Animate transforms relative to explicit origin coordinates (`transform-origin: 0 0` or pixel origins) to prevent the browser from calculating bounding-box geometry on every tick.
- **Web Audio Lifecycle & Power Down**: `AudioContext` MUST automatically `suspend()` after note decays (4s idle timer) and suspend immediately on `visibilitychange: hidden`. `unlock()` and `resume()` MUST be no-ops when muted.
## Testing & QA
- **Test Runner**: Vitest with `jsdom` and `@testing-library/react`.
- **Coverage**:
  - Pure algorithmic utilities (path generation, bounds, Euclidean distance, pitch frequencies).
  - Component integration tests verifying 7-stone rendering, step queues, single taps, jump waypoints, and the 7-second idle prompt.
