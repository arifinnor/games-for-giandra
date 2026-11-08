import type { Point, TileNode } from '../types';

/**
 * Find the shortest path between startId and targetId on the tile network using Breadth-First Search (BFS).
 * This allows the snail to move forward, backward, or backtrack out of dead ends.
 */
export function findShortestPath(
  tiles: TileNode[],
  startId: number,
  targetId: number
): number[] {
  if (startId === targetId) return [];

  const queue: number[][] = [[startId]];
  const visited = new Set<number>([startId]);

  const tileMap = new Map<number, TileNode>();
  for (const t of tiles) {
    tileMap.set(t.id, t);
  }

  while (queue.length > 0) {
    const path = queue.shift();
    if (!path) break;
    const currentId = path[path.length - 1];

    if (currentId === targetId) {
      // Exclude the starting node; return the sequence of step IDs to reach targetId
      return path.slice(1);
    }

    const currentNode = tileMap.get(currentId);
    if (!currentNode) continue;

    for (const neighborId of currentNode.neighbors) {
      if (!visited.has(neighborId)) {
        visited.add(neighborId);
        queue.push([...path, neighborId]);
      }
    }
  }

  return [];
}

/** Trunk silhouette: where the spine of the path wanders. */
interface LevelShape {
  startY: number;
  endY: number;
  /** Bulge amplitude in % of screen height. */
  amplitude: number;
  bulge: 'up' | 'down' | 's';
  /** Small organic irregularity so stones never sit on a perfect curve. */
  wiggle: number;
}

interface BranchPlan {
  /** Fraction along the trunk where the side branch forks off. */
  forkAt: number;
  /** Stones in the branch (its last stone is the dead end). */
  length: number;
  /** Whether the branch curves up or down away from the trunk. */
  dirUp: boolean;
}

interface CurveRecipe {
  kind: 'curve';
  trunkCount: number;
  shape: LevelShape;
  branches: BranchPlan[];
}

/** Advanced level: hand-placed trunk with vertical up/down turns.
 *  Points face forward (start at x=14); reversed plays mirror x → 100 − x. */
interface TurnRecipe {
  kind: 'turns';
  trunk: Point[];
  /** Each branch hangs off trunk stone `forkIndex`; its last point is the dead end. */
  branches: { forkIndex: number; points: Point[] }[];
}

type LevelRecipe = CurveRecipe | TurnRecipe;

// Deterministic per-level recipes: every level has its own recognizable
// silhouette (arc, valley, double weave, climb, descent), so the map never
// repeats while difficulty still grows calmly from 6 stones upward.
const LEVEL_RECIPES: LevelRecipe[] = [
  // L1: gentle hill
  { kind: 'curve', trunkCount: 6, shape: { startY: 56, endY: 56, amplitude: 10, bulge: 'up', wiggle: 3 }, branches: [] },
  // L2: soft dip with a lower dead end
  { kind: 'curve', trunkCount: 7, shape: { startY: 54, endY: 54, amplitude: 12, bulge: 'down', wiggle: 2 }, branches: [{ forkAt: 1 / 3, length: 1, dirUp: false }] },
  // L3: rising diagonal crowned with a hill, flower branch above
  { kind: 'curve', trunkCount: 8, shape: { startY: 40, endY: 64, amplitude: 9, bulge: 'up', wiggle: 3 }, branches: [{ forkAt: 1 / 3, length: 1, dirUp: true }] },
  // L4: first climb — right along the bank, one step up, right to the shore
  {
    kind: 'turns',
    trunk: [
      { x: 14, y: 58 }, { x: 26, y: 58 }, { x: 38, y: 58 }, { x: 50, y: 58 },
      { x: 50, y: 44 }, { x: 62, y: 44 }, { x: 74, y: 44 }, { x: 86, y: 44 },
    ],
    branches: [{ forkIndex: 2, points: [{ x: 38, y: 70 }] }],
  },
  // L5: climbing valley
  { kind: 'curve', trunkCount: 9, shape: { startY: 36, endY: 66, amplitude: 7, bulge: 'down', wiggle: 4 }, branches: [{ forkAt: 1 / 2, length: 1, dirUp: true }] },
  // L6: sweeping descent, branch below
  { kind: 'curve', trunkCount: 10, shape: { startY: 62, endY: 40, amplitude: 10, bulge: 'up', wiggle: 3 }, branches: [{ forkAt: 1 / 3, length: 1, dirUp: false }] },
  // L7: double weave with a two-stone exploratory branch
  { kind: 'curve', trunkCount: 11, shape: { startY: 50, endY: 50, amplitude: 13, bulge: 's', wiggle: 2 }, branches: [{ forkAt: 1 / 3, length: 2, dirUp: true }] },
  // L8: little hill — climb up, cross the top, walk back down
  {
    kind: 'turns',
    trunk: [
      { x: 14, y: 62 }, { x: 26, y: 62 }, { x: 26, y: 50 }, { x: 26, y: 38 }, { x: 38, y: 38 },
      { x: 50, y: 38 }, { x: 62, y: 38 }, { x: 62, y: 50 }, { x: 62, y: 62 }, { x: 74, y: 62 },
      { x: 86, y: 62 },
    ],
    branches: [
      { forkIndex: 4, points: [{ x: 38, y: 50 }, { x: 38, y: 62 }] },
      { forkIndex: 7, points: [{ x: 74, y: 50 }] },
    ],
  },
  // L9: wide valley, playful branches on both sides
  { kind: 'curve', trunkCount: 12, shape: { startY: 42, endY: 42, amplitude: 12, bulge: 'down', wiggle: 3 }, branches: [{ forkAt: 1 / 2, length: 1, dirUp: true }, { forkAt: 2 / 3, length: 1, dirUp: false }] },
  // L10: strong climb hugging the top
  { kind: 'curve', trunkCount: 13, shape: { startY: 58, endY: 34, amplitude: 9, bulge: 'up', wiggle: 3 }, branches: [{ forkAt: 1 / 3, length: 2, dirUp: false }, { forkAt: 2 / 3, length: 1, dirUp: true }] },
  // L11: S-slide down the screen
  { kind: 'curve', trunkCount: 14, shape: { startY: 34, endY: 62, amplitude: 10, bulge: 's', wiggle: 3 }, branches: [{ forkAt: 1 / 3, length: 1, dirUp: true }, { forkAt: 2 / 3, length: 2, dirUp: false }] },
  // L12: zigzag pond — up, across, down into the shallows, up again
  {
    kind: 'turns',
    trunk: [
      { x: 14, y: 58 }, { x: 23, y: 58 }, { x: 23, y: 46 }, { x: 23, y: 34 }, { x: 32, y: 34 },
      { x: 41, y: 34 }, { x: 41, y: 46 }, { x: 41, y: 58 }, { x: 41, y: 70 }, { x: 50, y: 70 },
      { x: 59, y: 70 }, { x: 59, y: 58 }, { x: 59, y: 46 }, { x: 68, y: 46 }, { x: 77, y: 46 },
      { x: 86, y: 46 },
    ],
    branches: [
      { forkIndex: 4, points: [{ x: 32, y: 22 }] },
      { forkIndex: 14, points: [{ x: 77, y: 58 }, { x: 77, y: 70 }] },
    ],
  },
  // L13: grand double weave with two exploratory branches
  { kind: 'curve', trunkCount: 15, shape: { startY: 46, endY: 46, amplitude: 14, bulge: 's', wiggle: 3 }, branches: [{ forkAt: 1 / 4, length: 2, dirUp: true }, { forkAt: 2 / 3, length: 2, dirUp: false }] },
  // L14: staircase climb — right, up, right, up… to the top-right shore
  {
    kind: 'turns',
    trunk: [
      { x: 14, y: 70 }, { x: 23, y: 70 }, { x: 32, y: 70 }, { x: 32, y: 58 }, { x: 41, y: 58 },
      { x: 50, y: 58 }, { x: 50, y: 46 }, { x: 59, y: 46 }, { x: 68, y: 46 }, { x: 68, y: 34 },
      { x: 77, y: 34 }, { x: 77, y: 22 }, { x: 86, y: 22 },
    ],
    branches: [
      { forkIndex: 3, points: [{ x: 32, y: 46 }, { x: 32, y: 34 }] },
      { forkIndex: 5, points: [{ x: 50, y: 70 }, { x: 59, y: 70 }] },
    ],
  },
  // L15: castle wall — alternating up and down turns
  {
    kind: 'turns',
    trunk: [
      { x: 14, y: 58 }, { x: 23, y: 58 }, { x: 23, y: 46 }, { x: 23, y: 34 }, { x: 32, y: 34 },
      { x: 41, y: 34 }, { x: 41, y: 46 }, { x: 41, y: 58 }, { x: 50, y: 58 }, { x: 59, y: 58 },
      { x: 59, y: 46 }, { x: 59, y: 34 }, { x: 68, y: 34 }, { x: 77, y: 34 }, { x: 77, y: 46 },
      { x: 77, y: 58 }, { x: 86, y: 58 },
    ],
    branches: [
      { forkIndex: 4, points: [{ x: 32, y: 22 }] },
      { forkIndex: 8, points: [{ x: 50, y: 70 }] },
      { forkIndex: 12, points: [{ x: 68, y: 22 }] },
    ],
  },
  // L16: deep serpentine — long climbs and descents across the whole pond
  {
    kind: 'turns',
    trunk: [
      { x: 14, y: 70 }, { x: 23, y: 70 }, { x: 23, y: 58 }, { x: 23, y: 46 }, { x: 23, y: 34 },
      { x: 32, y: 34 }, { x: 41, y: 34 }, { x: 41, y: 46 }, { x: 41, y: 58 }, { x: 41, y: 70 },
      { x: 50, y: 70 }, { x: 59, y: 70 }, { x: 59, y: 58 }, { x: 59, y: 46 }, { x: 59, y: 34 },
      { x: 68, y: 34 }, { x: 77, y: 34 }, { x: 77, y: 46 }, { x: 77, y: 58 }, { x: 86, y: 58 },
    ],
    branches: [
      { forkIndex: 5, points: [{ x: 32, y: 22 }] },
      { forkIndex: 16, points: [{ x: 77, y: 22 }] },
      { forkIndex: 18, points: [{ x: 77, y: 70 }] },
    ],
  },
];

export const LEVEL_COUNT = LEVEL_RECIPES.length;

const BOUNDS = { minX: 12, maxX: 88, minY: 18, maxY: 80 };

function clampPosition(p: Point): Point {
  return {
    x: Math.round(Math.max(BOUNDS.minX, Math.min(BOUNDS.maxX, p.x)) * 10) / 10,
    y: Math.round(Math.max(BOUNDS.minY, Math.min(BOUNDS.maxY, p.y)) * 10) / 10,
  };
}

/** Push a branch stone away from trunk stones it would overlap with. */
function nudgeClear(p: Point, tiles: TileNode[], dirSign: number): Point {
  const MIN_BRANCH_CLEARANCE = 8.5;
  let pos = p;
  let attempts = 0;
  while (
    attempts < 2 &&
    tiles.some((t) => distanceBetween(t.position, pos) < MIN_BRANCH_CLEARANCE)
  ) {
    pos = clampPosition({ x: pos.x, y: pos.y + dirSign * 5 });
    attempts += 1;
  }
  return pos;
}

/**
 * Build a curve-based stepping stone path network.
 */
function buildCurveLevel(
  recipe: CurveRecipe,
  reversed: boolean
): TileNode[] {
  const mainCount = recipe.trunkCount;
  const tiles: TileNode[] = [];

  const startX = reversed ? 86 : 14;
  const endX = reversed ? 14 : 86;
  const dirX = reversed ? -1 : 1;

  const trunkY = (t: number): number => {
    const base = recipe.shape.startY + (recipe.shape.endY - recipe.shape.startY) * t;
    const bulge =
      recipe.shape.bulge === 'up'
        ? -Math.sin(t * Math.PI) * recipe.shape.amplitude
        : recipe.shape.bulge === 'down'
          ? Math.sin(t * Math.PI) * recipe.shape.amplitude
          : -Math.sin(t * Math.PI * 2) * recipe.shape.amplitude;
    return base + bulge + Math.cos(t * Math.PI * 2) * recipe.shape.wiggle;
  };

  // 1. Main trunk stones along the recipe silhouette
  for (let i = 0; i < mainCount; i++) {
    const t = i / (mainCount - 1);
    tiles.push({
      id: i,
      position: clampPosition({
        x: startX + (endX - startX) * t,
        y: trunkY(t),
      }),
      hitboxRadius: 44,
      neighbors: [
        ...(i > 0 ? [i - 1] : []),
        ...(i < mainCount - 1 ? [i + 1] : []),
      ],
      isFinish: i === mainCount - 1,
      hasDew: false,
    });
  }

  // 2. Dead-end branches: short organic diagonals away from the trunk
  for (const branch of recipe.branches) {
    const forkIndex = Math.min(
      mainCount - 2,
      Math.max(1, Math.round(branch.forkAt * (mainCount - 1)))
    );
    const fork = tiles[forkIndex];
    // Branch toward whichever side of the screen has room, so long branches
    // never clamp against a screen edge and pile stones on top of each other.
    const roomUp = fork.position.y - BOUNDS.minY;
    const roomDown = BOUNDS.maxY - fork.position.y;
    const needed = branch.length === 1 ? 17 : 31;
    let dirSign = branch.dirUp ? -1 : 1;
    if (dirSign === -1 && roomUp < needed) dirSign = 1;
    else if (dirSign === 1 && roomDown < needed) dirSign = -1;

    let parentId = fork.id;
    let cursor = { ...fork.position };

    for (let b = 1; b <= branch.length; b++) {
      const id = tiles.length;
      // Each step drifts forward slightly while curving away vertically,
      // easing inward on the second stone for a hand-drawn feel.
      cursor = {
        x: cursor.x + dirX * (6 - b),
        y: cursor.y + dirSign * (15 - b),
      };
      const position = nudgeClear(clampPosition(cursor), tiles, dirSign);
      cursor = { ...position };

      tiles.push({
        id,
        position,
        hitboxRadius: 44,
        neighbors: [parentId],
        isDeadEnd: b === branch.length,
        hasDew: false,
      });

      const parent = tiles.find((t) => t.id === parentId);
      if (parent && !parent.neighbors.includes(id)) {
        parent.neighbors.push(id);
      }
      parentId = id;
    }
  }

  return tiles;
}

/**
 * Build a turn-based stepping stone path network.
 */
function buildTurnLevel(recipe: TurnRecipe, reversed: boolean): TileNode[] {
  const place = (p: Point): Point => (reversed ? { x: 100 - p.x, y: p.y } : { x: p.x, y: p.y });
  const last = recipe.trunk.length - 1;
  const tiles: TileNode[] = recipe.trunk.map((p, i) => ({
    id: i,
    position: place(p),
    hitboxRadius: 44,
    neighbors: [...(i > 0 ? [i - 1] : []), ...(i < last ? [i + 1] : [])],
    isFinish: i === last,
    hasDew: false,
  }));
  for (const branch of recipe.branches) {
    let parentId = branch.forkIndex;
    branch.points.forEach((p, b) => {
      const id = tiles.length;
      tiles.push({
        id,
        position: place(p),
        hitboxRadius: 44,
        neighbors: [parentId],
        isDeadEnd: b === branch.points.length - 1,
        hasDew: false,
      });
      tiles[parentId].neighbors.push(id); // ids equal array indices
      parentId = id;
    });
  }
  return tiles;
}

/**
 * Generate a stepping stone path network for a given level (1 to LEVEL_COUNT).
 * - Curve levels follow smooth curve recipes with increasing path lengths.
 * - Turn levels are hand-placed paths featuring straight horizontal
 *   and vertical climbing/descending turns.
 * - Levels >= 2 introduce dead-end intersection branches where toddlers can
 *   explore, hit a calm dead-end, and turn back.
 */
export function generateLevelPath(
  levelIndex: number = 0,
  reversed: boolean = false
): TileNode[] {
  // Normalize level: 0-indexed internally (0 to LEVEL_COUNT - 1, corresponding to levels 1 to LEVEL_COUNT)
  const clampedLevel = Math.max(0, Math.min(LEVEL_RECIPES.length - 1, levelIndex));
  const recipe = LEVEL_RECIPES[clampedLevel];

  return recipe.kind === 'turns'
    ? buildTurnLevel(recipe, reversed)
    : buildCurveLevel(recipe, reversed);
}


/**
 * Calculate distance between two points
 */
export function distanceBetween(p1: Point, p2: Point): number {
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  return Math.sqrt(dx * dx + dy * dy);
}
