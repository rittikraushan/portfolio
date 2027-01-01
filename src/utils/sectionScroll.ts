/** Keep short jumps snappy and long jumps readable without a fixed delay. */
export function sectionScrollDuration(distance: number) {
  return Math.min(700, Math.max(340, 340 + Math.abs(distance) * 0.14));
}

export function sectionScrollPosition(start: number, destination: number, progress: number) {
  const t = Math.max(0, Math.min(1, progress));
  // Smootherstep keeps both acceleration and velocity gradual at the endpoints.
  const eased = t ** 3 * (t * (6 * t - 15) + 10);
  return start + (destination - start) * eased;
}
