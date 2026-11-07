import React from 'react';
import type { TileNode } from '../types';

interface TrailPathsProps {
  tiles: TileNode[];
}

/**
 * Dotted pebble trails connecting every pair of neighbouring stones.
 * Drawn on a full-viewport stretched SVG so trails reflow with the
 * percentage-positioned stones; `vectorEffect` keeps pebbles round.
 */
export const TrailPaths: React.FC<TrailPathsProps> = ({ tiles }) => {
  const tileMap = new Map(tiles.map((t) => [t.id, t]));

  // Each undirected edge once: bow direction alternates for an organic weave.
  const edges = tiles.flatMap((tile) =>
    tile.neighbors
      .filter((nId) => nId > tile.id)
      .map((nId) => ({ from: tile.position, to: tileMap.get(nId)!.position, bow: (tile.id + nId) % 2 === 0 ? 1 : -1 }))
  );

  return (
    <svg
      data-testid="trail-paths"
      className="absolute inset-0 w-full h-full pointer-events-none"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      {edges.map((edge, idx) => {
        const dx = edge.to.x - edge.from.x;
        const dy = edge.to.y - edge.from.y;
        const len = Math.hypot(dx, dy) || 1;
        const midX = (edge.from.x + edge.to.x) / 2;
        const midY = (edge.from.y + edge.to.y) / 2;
        // Perpendicular offset makes each trail a soft quadratic curve.
        const controlX = midX + (-dy / len) * edge.bow * 1.6;
        const controlY = midY + (dx / len) * edge.bow * 1.6;

        return (
          <path
            key={idx}
            d={`M ${edge.from.x} ${edge.from.y} Q ${controlX.toFixed(2)} ${controlY.toFixed(2)} ${edge.to.x} ${edge.to.y}`}
            fill="none"
            stroke="#D8D2C4"
            strokeWidth={7}
            strokeLinecap="round"
            strokeDasharray="0.1 2.7"
            vectorEffect="non-scaling-stroke"
            opacity={0.8}
          />
        );
      })}
    </svg>
  );
};
