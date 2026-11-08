export interface Point {
  x: number;
  y: number;
}

export interface TileNode {
  id: number;
  position: Point;
  hitboxRadius: number; // Minimal 40px (diameter 80px)
  neighbors: number[]; // Connected tile IDs (bidirectional graph for branching and backtracking)
  isFinish?: boolean;
  isDeadEnd?: boolean;
  hasDew: boolean;
  dewTimestamp?: number;
}

export interface SnailState {
  currentTileIndex: number;
  targetTileIndex: number;
  movementQueue: number[]; // Queue of target tile IDs
  isMoving: boolean;
  orientation: 'left' | 'right';
  isWiggling: boolean;
  isEating: boolean;
  isPeeking?: boolean;
}

// Pentatonic scale frequencies in Hz
// C4 (261.63), D4 (293.66), E4 (329.63), G4 (392.00), A4 (440.00), C5 (523.25), ...
export const PENTATONIC_FREQUENCIES = [
  261.63, // C4
  293.66, // D4
  329.63, // E4
  392.00, // G4
  440.00, // A4
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.00, // A5
  987.77, // B5
  1046.50, // C6
];
