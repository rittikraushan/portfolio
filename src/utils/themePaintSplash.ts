/**
 * Builds an organic, liquid paint-splash SVG path around (cx, cy) with
 * uneven wobbling lobes + breaking-off leading droplets for View Transitions.
 */

const NUM_POINTS = 28;

// Precomputed harmonic phases per point so each radial lobe wobbles unevenly
const POINT_HARMONICS = Array.from({ length: NUM_POINTS }, (_, i) => {
  const angle = (i / NUM_POINTS) * Math.PI * 2;
  return {
    angle,
    freq1: 3,
    phase1: i * 0.45,
    freq2: 5,
    phase2: i * 1.15,
    freq3: 8,
    phase3: i * 0.72,
    bias: Math.sin(angle * 3 + 0.7) * 0.14 + Math.cos(angle * 5 - 0.4) * 0.08,
  };
});

export interface DropletSpec {
  angleOffset: number;
  distanceFactor: number; // ahead of main wave
  appearAt: number;       // normalized progress [0..1]
  maxRadius: number;
}

export const SPLASH_DROPLETS: DropletSpec[] = [
  { angleOffset: 2.35, distanceFactor: 1.16, appearAt: 0.12, maxRadius: 15 },
  { angleOffset: 2.75, distanceFactor: 1.24, appearAt: 0.18, maxRadius: 10 },
  { angleOffset: 3.35, distanceFactor: 1.15, appearAt: 0.15, maxRadius: 18 },
  { angleOffset: 3.95, distanceFactor: 1.22, appearAt: 0.22, maxRadius: 12 },
  { angleOffset: 1.75, distanceFactor: 1.14, appearAt: 0.16, maxRadius: 11 },
  { angleOffset: 4.55, distanceFactor: 1.18, appearAt: 0.25, maxRadius: 9 },
];

/**
 * Converts a closed loop of 2D points into a smooth SVG cubic Bezier path
 * using Catmull-Rom spline interpolation (C1 continuous, zero sharp corners).
 */
function pointsToSmoothClosedPath(pts: Array<[number, number]>): string {
  const n = pts.length;
  if (n < 3) return "";
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];

    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;

    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return `${d} Z`;
}

/** Fast burst at start, smoothly decelerating spread */
export function easeOutSplash(t: number): number {
  return 1 - Math.pow(1 - t, 3.4);
}

export function buildSplashBlobPath(
  cx: number,
  cy: number,
  maxRadius: number,
  rawT: number
): string {
  const eased = easeOutSplash(rawT);
  const baseRadius = eased * maxRadius * 1.18;

  // Wobble amplitude swells during burst and settles cleanly once screen is covered
  const wobbleEnvelope = Math.sin(Math.min(1, rawT * 1.05) * Math.PI);
  const wobbleStrength = 0.24 * wobbleEnvelope + 0.08 * (1 - rawT);

  const pts: Array<[number, number]> = POINT_HARMONICS.map((h) => {
    const dynamicWave =
      Math.sin(h.angle * h.freq1 + rawT * 6.5 + h.phase1) * 0.55 +
      Math.cos(h.angle * h.freq2 - rawT * 8.2 + h.phase2) * 0.3 +
      Math.sin(h.angle * h.freq3 + rawT * 5.0 + h.phase3) * 0.15;

    const radius = Math.max(
      1,
      baseRadius * (1 + h.bias * (1 - rawT * 0.5) + dynamicWave * wobbleStrength)
    );
    return [cx + Math.cos(h.angle) * radius, cy + Math.sin(h.angle) * radius];
  });

  return pointsToSmoothClosedPath(pts);
}

export function computeDropletState(
  cx: number,
  cy: number,
  maxRadius: number,
  rawT: number,
  spec: DropletSpec
): { x: number; y: number; r: number } {
  if (rawT < spec.appearAt) {
    return { x: cx, y: cy, r: 0 };
  }
  const localT = Math.min(1, (rawT - spec.appearAt) / (1 - spec.appearAt));
  const mainRadius = easeOutSplash(rawT) * maxRadius * 1.18;
  const dist = mainRadius * spec.distanceFactor;

  // Pop in fast, stay crisp ahead of main wave, and blend away as full screen clears
  const pop = Math.min(1, localT * 4.5);
  const radius = spec.maxRadius * pop * (1 - Math.max(0, (rawT - 0.8) / 0.2) * 0.4);

  return {
    x: cx + Math.cos(spec.angleOffset) * dist,
    y: cy + Math.sin(spec.angleOffset) * dist,
    r: Math.max(0, radius),
  };
}
