import type { Point } from '../types';

export const POND = { cx: 50, cy: 50, rx: 34, ry: 36 } as const;

/** Superellipse value: <1 inside water, 1 on the shoreline, >1 on the meadow. */
export function pondValue(p: Point): number {
  return Math.abs((p.x - POND.cx) / POND.rx) ** 4 + Math.abs((p.y - POND.cy) / POND.ry) ** 4;
}

/** Closed SVG path of the shoreline at `scale` (1 = shoreline), in the 0–100 viewBox. */
export function pondOutlinePath(scale: number = 1): string {
  return pondRingPath(scale, 0);
}

/**
 * Closed shoreline path with a gentle deterministic undulation, for decorative bank
 * rings (moss shelf, beach, wet silt). Integer harmonics keep the ring seamless;
 * `wobble` is a fractional radius drift, so a ring drawn at scale ≥ 1 never crosses
 * the authoritative scale-1 waterline that stepping-stone placement relies on.
 */
export function organicPondOutline(scale: number = 1, wobble: number = 0.015): string {
  return pondRingPath(scale, wobble);
}

function pondRingPath(scale: number, wobble: number): string {
  const SAMPLES = 96;
  const points = Array.from({ length: SAMPLES }, (_, i) => {
    const a = (i / SAMPLES) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const drift =
      wobble *
      (0.55 * Math.sin(3 * a + 0.7) + 0.3 * Math.sin(5 * a + 2.1) + 0.15 * Math.sin(7 * a + 4.4));
    const r = scale * (1 + drift);
    const x = POND.cx + POND.rx * r * Math.sign(c) * Math.sqrt(Math.abs(c));
    const y = POND.cy + POND.ry * r * Math.sign(s) * Math.sqrt(Math.abs(s));
    return `${x.toFixed(2)} ${y.toFixed(2)}`;
  });
  return `M ${points.join(' L ')} Z`;
}
