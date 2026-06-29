/**
 * Load-disturbance helpers.
 *
 * Disturbances are added to the process input/output to test the controller's
 * rejection capability. We model a steady load offset plus a transient pulse
 * that decays exponentially.
 */

export interface PulseState {
  /** Remaining magnitude of the injected pulse (EU). */
  magnitude: number;
}

/** Create an inactive pulse. */
export function createPulse(): PulseState {
  return { magnitude: 0 };
}

/** Trigger a pulse of the given magnitude. */
export function injectPulse(state: PulseState, magnitude: number): void {
  state.magnitude = magnitude;
}

/**
 * Advance the pulse by `dt` seconds and return its current contribution.
 * The pulse decays at a fixed rate so it appears as a brief transient kick.
 */
export function stepPulse(state: PulseState, dt: number, decayRate = 4): number {
  if (state.magnitude === 0) return 0;
  const current = state.magnitude;
  state.magnitude = Math.max(0, state.magnitude - dt * decayRate * Math.sign(state.magnitude));
  // snap tiny residuals to zero
  if (Math.abs(state.magnitude) < 1e-3) state.magnitude = 0;
  return current;
}

/**
 * Total disturbance contribution = steady load + active pulse.
 */
export function totalDisturbance(loadOffset: number, pulse: number): number {
  return loadOffset + pulse;
}
