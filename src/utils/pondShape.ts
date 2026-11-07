import type { Point } from '../types';

export const POND = { cx: 50, cy: 50, rx: 34, ry: 36 } as const;

/** Superellipse value: <1 inside water, 1 on the shoreline, >1 on the meadow. */
export function pondValue(p: Point): number {
  return Math.abs((p.x - POND.cx) / POND.rx) ** 4 + Math.abs((p.y - POND.cy) / POND.ry) ** 4;
}

/** Closed SVG path of the shoreline at `scale` (1 = shoreline), in the 0–100 viewBox. */
export function pondOutlinePath(scale: number = 1): string {
  const SAMPLES = 96;
  const points = Array.from({ length: SAMPLES }, (_, i) => {
    const a = (i / SAMPLES) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const x = POND.cx + POND.rx * scale * Math.sign(c) * Math.sqrt(Math.abs(c));
    const y = POND.cy + POND.ry * scale * Math.sign(s) * Math.sqrt(Math.abs(s));
    return `${x.toFixed(2)} ${y.toFixed(2)}`;
  });
  return `M ${points.join(' L ')} Z`;
}
