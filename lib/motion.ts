// The site's shared timing, mirrored from the CSS variables in
// app/globals.css (--motion-duration, --motion-easing) for the few
// movements JavaScript makes itself. Change both together.
export const MOTION_EASING = [0.4, 0, 0.2, 1] as const;

// A CSS cubic-bezier() timing function as a plain function: progress in
// time (0 to 1) in, progress in distance (0 to 1) out, so a scripted
// movement eases exactly like the CSS transitions around it.
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  // Each coordinate of the curve at its own parameter s.
  const coordinate = (s: number, p1: number, p2: number) =>
    3 * (1 - s) * (1 - s) * s * p1 + 3 * (1 - s) * s * s * p2 + s * s * s;
  const slope = (s: number, p1: number, p2: number) =>
    3 * (1 - s) * (1 - s) * p1 + 6 * (1 - s) * s * (p2 - p1) + 3 * s * s * (1 - p2);

  return (t: number) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    // Find the parameter whose x is t: Newton's method converges in a few
    // steps for timing curves; halving is the fallback where the slope is
    // too flat for it.
    let s = t;
    for (let i = 0; i < 8; i++) {
      const error = coordinate(s, x1, x2) - t;
      if (Math.abs(error) < 1e-6) return coordinate(s, y1, y2);
      const d = slope(s, x1, x2);
      if (Math.abs(d) < 1e-6) break;
      s -= error / d;
    }
    let low = 0;
    let high = 1;
    s = t;
    for (let i = 0; i < 30; i++) {
      const x = coordinate(s, x1, x2);
      if (Math.abs(x - t) < 1e-6) break;
      if (x < t) low = s;
      else high = s;
      s = (low + high) / 2;
    }
    return coordinate(s, y1, y2);
  };
}

export const motionEase = cubicBezier(...MOTION_EASING);
