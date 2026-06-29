/**
 * Process (plant) models.
 *
 * Every model is integrated explicitly with a small fixed timestep by the
 * engine. The actuator + disturbance are collapsed into a single steady-state
 * `target` (in engineering units) that the plant dynamics relax toward; this
 * keeps the model equations close to the textbook forms while letting the
 * engine own the actuator/disturbance bookkeeping.
 *
 *   First order   : dy/dt = (target − y) / τ
 *   FOPDT         : First order driven by a dead-time-delayed target
 *   Second order  : ÿ = ωₙ²(target − y) − 2ζωₙ ẏ
 *   SOPDT         : Second order driven by a dead-time-delayed target
 *   Integrating   : dy/dt = (K/τ)(u − 0.5)·span   (ramps; balanced at 50% valve)
 *   Inverse resp. : Non-minimum-phase: fast wrong-way term + slow correct term
 */

import type { PlantConfig, PlantState } from './types';

/** Create the initial plant state at the configured initial condition. */
export function createPlantState(config: PlantConfig): PlantState {
  return {
    y: config.initialCondition,
    velocity: 0,
    delayBuffer: [],
  };
}

/** Number of buffered samples needed to emulate the configured dead time. */
function delaySamples(deadTime: number, dt: number): number {
  return Math.max(0, Math.round(deadTime / Math.max(1e-6, dt)));
}

/**
 * Push the latest target into the delay buffer and return the value that should
 * be applied now (i.e. delayed by θ). Models without dead time pass through.
 *
 * On first use the line is primed with `baseline` (the pre-step steady value) so
 * the output is genuinely delayed instead of jumping immediately.
 */
function applyDeadTime(
  state: PlantState,
  target: number,
  deadTime: number,
  dt: number,
  baseline: number,
): number {
  const n = delaySamples(deadTime, dt);
  if (n <= 0) return target;
  if (state.delayBuffer.length === 0) {
    for (let i = 0; i < n; i++) state.delayBuffer.push(baseline);
  }
  state.delayBuffer.push(target);
  return state.delayBuffer.shift() as number;
}

/**
 * Advance the plant by `dt` seconds.
 *
 * @param config Plant configuration.
 * @param state  Mutable plant state (updated in place).
 * @param target Steady-state EU value commanded by actuator + disturbance.
 * @param dt     Integration step (s).
 * @param lrv    Lower range value (used by the integrating model's balance point).
 * @param span   Measurement span (URV − LRV).
 * @returns The new process value `y` (EU).
 */
export function stepPlant(
  config: PlantConfig,
  state: PlantState,
  target: number,
  dt: number,
  lrv: number,
  span: number,
): number {
  const tau = Math.max(0.05, config.tau);

  switch (config.model) {
    case 'first':
    case 'fopdt': {
      const driven = config.model === 'fopdt' ? applyDeadTime(state, target, config.deadTime, dt, state.y) : target;
      state.y += ((driven - state.y) / tau) * dt;
      break;
    }

    case 'second':
    case 'sopdt': {
      const driven = config.model === 'sopdt' ? applyDeadTime(state, target, config.deadTime, dt, state.y) : target;
      // Prefer the explicit ζ/ωₙ form; fall back to ωₙ = 1/τ if ωₙ unset.
      const wn = config.omegaN > 0 ? config.omegaN : 1 / tau;
      const zeta = config.zeta;
      const accel = wn * wn * (driven - state.y) - 2 * zeta * wn * state.velocity;
      state.velocity += accel * dt;
      state.y += state.velocity * dt;
      break;
    }

    case 'integrating': {
      // target = lrv + K·valveFraction·span (+ disturbance). Recover the
      // actuator fraction and ramp around the 50% balance point.
      const driven = applyDeadTime(state, target, config.deadTime, dt, state.y);
      const valveFraction = span > 0 ? (driven - lrv) / Math.max(1e-9, span) : 0;
      state.y += ((config.gain / tau) * (valveFraction - 0.5) * span) * dt;
      break;
    }

    case 'inverse': {
      // Non-minimum-phase approximation: a fast first-order term that initially
      // pushes the output the *wrong* way, plus a slower dominant term.
      const driven = applyDeadTime(state, target, config.deadTime, dt, state.y);
      const fastTau = tau / 3;
      // velocity reused as the fast (wrong-way) state.
      state.velocity += ((driven - state.velocity) / fastTau) * dt;
      const wrongWay = -1.5 * (state.velocity - lrv);
      state.y += ((driven + wrongWay - state.y) / tau) * dt;
      break;
    }

    default:
      state.y += ((target - state.y) / tau) * dt;
  }

  return state.y;
}

/** Human-readable labels for each plant model (used by the UI selector). */
export const PLANT_MODELS: { value: PlantConfig['model']; label: string }[] = [
  { value: 'fopdt', label: 'FOPDT — 1st order + dead time' },
  { value: 'first', label: '1st order' },
  { value: 'second', label: '2nd order' },
  { value: 'sopdt', label: 'SOPDT — 2nd order + dead time' },
  { value: 'integrating', label: 'Integrating' },
  { value: 'inverse', label: 'Inverse response' },
];
