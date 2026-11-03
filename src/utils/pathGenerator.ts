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

/**
 * Generate a stepping stone path network for a given level (1 to 10).
 * - Higher levels have longer paths (e.g. 6 tiles at level 1 up to 15+ tiles at level 10).
 * - Levels >= 2 introduce dead-end intersection branches where toddlers can explore, hit a calm dead-end, and turn back.
 */
export function generateLevelPath(
  levelIndex: number = 0,
  reversed: boolean = false
): TileNode[] {
  // Normalize level: 0-indexed internally (0 to 9, corresponding to levels 1 to 10)
  const clampedLevel = Math.max(0, Math.min(9, levelIndex));

  // Main trunk length grows with level: 6 stones at level 1 up to 13 stones at level 10
  const mainCount = 6 + clampedLevel;
  const tiles: TileNode[] = [];

  const startX = reversed ? 86 : 14;
  const endX = reversed ? 14 : 86;
  const baseY = 54;

  // 1. Build main trunk stones
  for (let i = 0; i < mainCount; i++) {
    const t = i / (mainCount - 1);
    const x = startX + (endX - startX) * t;
    const wave = Math.sin(t * Math.PI) * 12 * (reversed ? -1 : 1);
    const microVariation = Math.cos(t * Math.PI * 2) * 3;
    const y = baseY - wave + microVariation;

    const neighbors: number[] = [];
    if (i > 0) neighbors.push(i - 1);
    if (i < mainCount - 1) neighbors.push(i + 1);

    tiles.push({
      id: i,
      position: {
        x: Math.round(x * 10) / 10,
        y: Math.round(y * 10) / 10,
      },
      hitboxRadius: 44,
      neighbors,
      isFinish: i === mainCount - 1,
      hasDew: false,
    });
  }

  // 2. Introduce Dead End intersection branch on levels >= 1 (Level 2+)
  if (clampedLevel >= 1) {
    // Pick an intersection fork point on the main trunk (e.g. stone 2, 3, or middle)
    const forkIndex = Math.min(mainCount - 3, Math.max(2, Math.floor(mainCount / 3)));
    const forkTile = tiles[forkIndex];

    // Branch length: 1 to 2 stones ending in a dead end (puddle or blooming pebble)
    const branchLength = clampedLevel >= 5 ? 2 : 1;
    let parentId = forkTile.id;

    for (let b = 1; b <= branchLength; b++) {
      const branchId = mainCount + (b - 1);
      const isDeadEnd = b === branchLength;

      // Position branch curving upwards or downwards away from main trunk
      const branchDirectionY = (forkIndex % 2 === 0) ? -1 : 1;
      const branchX = forkTile.position.x + (reversed ? -1 : 1) * (b * 6);
      const branchY = forkTile.position.y + branchDirectionY * (b * 16 + 6);

      const branchTile: TileNode = {
        id: branchId,
        position: {
          x: Math.max(10, Math.min(90, Math.round(branchX * 10) / 10)),
          y: Math.max(18, Math.min(82, Math.round(branchY * 10) / 10)),
        },
        hitboxRadius: 44,
        neighbors: [parentId],
        isDeadEnd,
        hasDew: false,
      };

      // Connect parent to this branch stone
      const parentNode = tiles.find((t) => t.id === parentId);
      if (parentNode && !parentNode.neighbors.includes(branchId)) {
        parentNode.neighbors.push(branchId);
      }

      tiles.push(branchTile);
      parentId = branchId;
    }
  }

  // On high levels (Level 7+), optionally add a second playful dead-end branch
  if (clampedLevel >= 6) {
    const forkIndex2 = Math.min(mainCount - 2, Math.max(3, Math.floor((mainCount * 2) / 3)));
    const forkTile2 = tiles[forkIndex2];
    const secondBranchId = tiles.length;

    const branchDirectionY = (forkIndex2 % 2 === 0) ? 1 : -1;
    const branchX = forkTile2.position.x + (reversed ? -1 : 1) * 7;
    const branchY = forkTile2.position.y + branchDirectionY * 18;

    const secondBranchTile: TileNode = {
      id: secondBranchId,
      position: {
        x: Math.max(10, Math.min(90, Math.round(branchX * 10) / 10)),
        y: Math.max(18, Math.min(82, Math.round(branchY * 10) / 10)),
      },
      hitboxRadius: 44,
      neighbors: [forkTile2.id],
      isDeadEnd: true,
      hasDew: false,
    };

    forkTile2.neighbors.push(secondBranchId);
    tiles.push(secondBranchTile);
  }

  return tiles;
}

/**
 * Backward compatibility alias for generateCurvedPath
 */
export function generateCurvedPath(
  tileCount: number = 7,
  reversed: boolean = false
): TileNode[] {
  return generateLevelPath(Math.max(0, tileCount - 6), reversed);
}

/**
 * Calculate distance between two points
 */
export function distanceBetween(p1: Point, p2: Point): number {
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  return Math.sqrt(dx * dx + dy * dy);
}
