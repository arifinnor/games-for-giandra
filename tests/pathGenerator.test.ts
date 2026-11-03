import { describe, it, expect } from 'vitest';
import { generateLevelPath, findShortestPath, distanceBetween } from '../src/utils/pathGenerator';
import { PENTATONIC_FREQUENCIES } from '../src/types';

describe('Level Path Generator & Breadth-First-Search Pathfinding', () => {
  it('generates 10 levels with increasing path lengths', () => {
    const level1 = generateLevelPath(0, false);
    const level5 = generateLevelPath(4, false);
    const level10 = generateLevelPath(9, false);

    expect(level1.length).toBeLessThan(level5.length);
    expect(level5.length).toBeLessThan(level10.length);
    // Level 1: 6 tiles
    expect(level1.length).toBe(6);
    // Level 10 has trunk + dead end intersections: >= 15 tiles
    expect(level10.length).toBeGreaterThanOrEqual(15);
  });

  it('generates dead end intersections for levels >= 2', () => {
    const level1 = generateLevelPath(0, false);
    const level2 = generateLevelPath(1, false);

    const level1DeadEnds = level1.filter((t) => t.isDeadEnd);
    const level2DeadEnds = level2.filter((t) => t.isDeadEnd);

    expect(level1DeadEnds).toHaveLength(0);
    expect(level2DeadEnds.length).toBeGreaterThanOrEqual(1);
  });

  it('finds path forward, backward, and back out of dead ends via findShortestPath', () => {
    const level3 = generateLevelPath(2, false);
    const deadEndTile = level3.find((t) => t.isDeadEnd);
    expect(deadEndTile).toBeDefined();

    if (deadEndTile) {
      // 1. Path from start (0) into dead-end branch
      const pathIntoDeadEnd = findShortestPath(level3, 0, deadEndTile.id);
      expect(pathIntoDeadEnd.length).toBeGreaterThan(0);
      expect(pathIntoDeadEnd[pathIntoDeadEnd.length - 1]).toBe(deadEndTile.id);

      // 2. Path backward out of dead-end back to start (0)
      const pathBackToStart = findShortestPath(level3, deadEndTile.id, 0);
      expect(pathBackToStart.length).toBeGreaterThan(0);
      expect(pathBackToStart[pathBackToStart.length - 1]).toBe(0);

      // 3. Regular backward stepping on main path (e.g. from 3 to 1)
      const stepBack = findShortestPath(level3, 3, 1);
      expect(stepBack).toEqual([2, 1]);
    }
  });

  it('guarantees hitbox radius >= 40px on all stones across levels', () => {
    for (let lvl = 0; lvl < 10; lvl++) {
      const tiles = generateLevelPath(lvl, false);
      tiles.forEach((t) => {
        expect(t.hitboxRadius).toBeGreaterThanOrEqual(40);
      });
    }
  });

  it('calculates Euclidean distance properly', () => {
    const dist = distanceBetween({ x: 0, y: 0 }, { x: 3, y: 4 });
    expect(dist).toBe(5);
  });
});

describe('Pentatonic Frequencies', () => {
  it('includes core C4-C5 scale frequencies from specification', () => {
    expect(PENTATONIC_FREQUENCIES[0]).toBeCloseTo(261.63, 1); // C4
    expect(PENTATONIC_FREQUENCIES[1]).toBeCloseTo(293.66, 1); // D4
    expect(PENTATONIC_FREQUENCIES[2]).toBeCloseTo(329.63, 1); // E4
    expect(PENTATONIC_FREQUENCIES[3]).toBeCloseTo(392.00, 1); // G4
    expect(PENTATONIC_FREQUENCIES[4]).toBeCloseTo(440.00, 1); // A4
    expect(PENTATONIC_FREQUENCIES[5]).toBeCloseTo(523.25, 1); // C5
  });
});
