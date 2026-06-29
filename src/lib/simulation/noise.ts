/**
 * Sensor-noise generation.
 *
 * A small, dependency-free Gaussian generator (Box–Muller) is provided so noise
 * is realistic rather than uniform. A uniform variant is also exported for the
 * simpler "band" noise used in quick demos.
 */

/** Uniform noise in [-sigma, sigma]. */
export function uniformNoise(sigma: number): number {
  if (sigma <= 0) return 0;
  return (Math.random() * 2 - 1) * sigma;
}

/** Zero-mean Gaussian noise with the given standard deviation. */
export function gaussianNoise(sigma: number): number {
  if (sigma <= 0) return 0;
  // Box–Muller transform. Guard against log(0).
  const u1 = Math.random() || 1e-12;
  const u2 = Math.random();
  const mag = Math.sqrt(-2 * Math.log(u1));
  return mag * Math.cos(2 * Math.PI * u2) * sigma;
}
