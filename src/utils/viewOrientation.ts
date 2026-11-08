import type { Point, TileNode } from '../types';

/** Portrait stretch across the narrow screen width (world y → screen x). */
export const PORTRAIT_STRETCH = 1.2;

/** Diagonal flip for portrait: world x runs down the screen, world y runs across, stretched about the centre. */
export function toPortraitPoint(p: Point): Point {
  return { x: Math.round((50 + (p.y - 50) * PORTRAIT_STRETCH) * 10) / 10, y: p.x };
}

/** Same affine map for SVG content drawn in the 0–100 world viewBox: x' = 1.2·y − 10, y' = x. */
export const PORTRAIT_SVG_TRANSFORM = `matrix(0 1 ${PORTRAIT_STRETCH} 0 ${50 - 50 * PORTRAIT_STRETCH} 0)`;

export function projectTiles(tiles: TileNode[], isPortrait: boolean): TileNode[] {
  return isPortrait ? tiles.map((t) => ({ ...t, position: toPortraitPoint(t.position) })) : tiles;
}
