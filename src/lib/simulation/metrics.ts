/**
 * Step-response performance metrics.
 *
 * All metrics are computed from a slice of simulation samples relative to a step
 * that begins at the slice's first sample. Times are reported relative to that
 * first sample.
 */

import type { PerformanceMetrics, SimulationPoint } from './types';

const EMPTY: PerformanceMetrics = {
  overshoot: 0,
  riseTime: null,
  peakTime: null,
  settlingTime: null,
  steadyStateError: 0,
  iae: 0,
  ise: 0,
  itae: 0,
  maxPv: 0,
  minPv: 0,
  maxOutput: 0,
  controlEffort: 0,
};

/**
 * Compute performance metrics for a window of samples.
 *
 * @param points        Samples ordered by time.
 * @param settlingBand  Fractional settling band (default 2%).
 */
export function computeMetrics(
  points: SimulationPoint[],
  settlingBand = 0.02,
): PerformanceMetrics {
  if (points.length < 3) return { ...EMPTY };

  const t0 = points[0].time;
  const sp = points[points.length - 1].setpoint;
  const initial = points[0].processVariable;
  const stepSize = sp - initial;
  const absStep = Math.abs(stepSize) || 1;

  let maxPv = -Infinity;
  let minPv = Infinity;
  let maxOutput = -Infinity;
  let peakValue = -Infinity;
  let peakTime: number | null = null;
  let iae = 0;
  let ise = 0;
  let itae = 0;
  let controlEffort = 0;
  let prev: SimulationPoint | null = null;

  // Rise time: 10% → 90% of the step (handles rising and falling steps).
  const tenPct = initial + 0.1 * stepSize;
  const ninetyPct = initial + 0.9 * stepSize;
  let tRise10: number | null = null;
  let tRise90: number | null = null;

  for (const p of points) {
    const pv = p.processVariable;
    maxPv = Math.max(maxPv, pv);
    minPv = Math.min(minPv, pv);
    maxOutput = Math.max(maxOutput, p.controllerOutput);

    // Peak relative to the step direction.
    const directional = stepSize >= 0 ? pv : -pv;
    if (directional > peakValue) {
      peakValue = directional;
      peakTime = p.time - t0;
    }

    if (tRise10 === null && crossed(prev, p, tenPct, stepSize)) tRise10 = p.time - t0;
    if (tRise90 === null && crossed(prev, p, ninetyPct, stepSize)) tRise90 = p.time - t0;

    const err = Math.abs(sp - pv);
    const tRel = p.time - t0;
    if (prev) {
      const dt = p.time - prev.time;
      iae += err * dt;
      ise += err * err * dt;
      itae += tRel * err * dt;
      controlEffort += Math.abs(p.controllerOutput - prev.controllerOutput);
    }
    prev = p;
  }

  // Overshoot relative to the commanded step.
  const peakPv = stepSize >= 0 ? maxPv : minPv;
  const overshoot = Math.max(0, ((peakPv - sp) * Math.sign(stepSize)) / absStep) * 100;

  // Settling time: last time the response leaves the ±band around SP.
  const band = settlingBand * absStep;
  let settlingTime: number | null = null;
  for (let i = points.length - 1; i >= 0; i--) {
    if (Math.abs(points[i].processVariable - sp) > band) {
      settlingTime = i < points.length - 1 ? points[i + 1].time - t0 : null;
      break;
    }
    if (i === 0) settlingTime = 0; // never left the band
  }

  const steadyStateError = Math.abs(sp - points[points.length - 1].processVariable);
  const riseTime = tRise10 !== null && tRise90 !== null ? tRise90 - tRise10 : null;

  return {
    overshoot,
    riseTime,
    peakTime,
    settlingTime,
    steadyStateError,
    iae,
    ise,
    itae,
    maxPv,
    minPv,
    maxOutput: maxOutput === -Infinity ? 0 : maxOutput,
    controlEffort,
  };
}

/** True if the segment prev→cur crosses `threshold` in the step direction. */
function crossed(
  prev: SimulationPoint | null,
  cur: SimulationPoint,
  threshold: number,
  stepSize: number,
): boolean {
  const v = cur.processVariable;
  if (stepSize >= 0) {
    return prev ? prev.processVariable < threshold && v >= threshold : v >= threshold;
  }
  return prev ? prev.processVariable > threshold && v <= threshold : v <= threshold;
}
