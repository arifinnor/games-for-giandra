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
  - **13 Progressive Levels**: Path length grows from 6 stones at Level 1 up to 15+ stones at Level 10, plus 3 advanced levels (Levels 11–13) featuring vertical up/down climbing and descending turns (`LEVEL_COUNT = 13`), with subtle low-stimulation progress dots in the top-left corner.
  - **Dead-End Intersections**: Introduced on Level 2+, allowing toddlers to safely explore side branches with wildflower markers and backtrack freely without any fail states.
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
  - `src/utils/` — Algorithmic utilities (`pathGenerator.ts` for per-level layout recipes: arcs, valleys, S-weaves, climbs, and dead-end branches).
  - `src/audio.ts` — Web Audio API synthesizer for pentatonic acoustic tones, munch chimes, and soft rustles.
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
  - Every interactive stone retains an active hitbox $\ge 80 \times 80\text{ px}$.

## Testing & QA
- **Test Runner**: Vitest with `jsdom` and `@testing-library/react`.
- **Coverage**:
  - Pure algorithmic utilities (path generation, bounds, Euclidean distance, pitch frequencies).
  - Component integration tests verifying 7-stone rendering, step queues, single taps, jump waypoints, and the 7-second idle prompt.
