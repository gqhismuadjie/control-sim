/**
 * Discrete PID controller.
 *
 * Features:
 *  - P / PI / PID selectable action
 *  - Derivative-on-measurement (avoids derivative kick on setpoint changes)
 *  - First-order derivative filter
 *  - Output saturation with back-calculation anti-windup
 *  - Direct / reverse acting
 *  - Bumpless manual ⇆ auto transfer
 *
 * The controller works in *percent of output* (0–100% valve travel) while the
 * error is computed in percent of measurement span, mirroring real DCS/PLC
 * function blocks.
 */

import type { PidConfig, PidResult, PidState } from './types';
import { clamp } from './units';

/** Create a fresh controller state. */
export function createPidState(initialOutput = 0): PidState {
  return {
    integral: initialOutput,
    lastPv: 0,
    lastError: 0,
    filteredDerivative: 0,
    output: initialOutput,
    pTerm: 0,
    iTerm: initialOutput,
    dTerm: 0,
    saturated: false,
  };
}

/**
 * Bumpless transfer: when switching MAN → AUTO, preload the integral term with
 * the current manual output so the controller output does not jump.
 */
export function prepareBumplessTransfer(state: PidState, currentOutput: number): void {
  state.integral = currentOutput;
  state.output = currentOutput;
}

/**
 * Execute one controller scan.
 *
 * @param config   Controller configuration (gains, limits, mode…).
 * @param state    Mutable controller state (updated in place).
 * @param setpoint Setpoint in engineering units.
 * @param pv       Measured process variable in engineering units.
 * @param span     Measurement span (URV − LRV) used to normalise error to %.
 * @param dt       Scan time (s).
 */
export function stepPid(
  config: PidConfig,
  state: PidState,
  setpoint: number,
  pv: number,
  span: number,
  dt: number,
): PidResult {
  const sign = config.action === 'REV' ? 1 : -1;
  const safeSpan = Math.max(1e-9, span);

  const errorEu = setpoint - pv;
  const errorPct = (errorEu / safeSpan) * 100 * sign;

  // --- Manual mode: hold the manual output, keep integral tracking for bumpless return ---
  if (config.mode === 'MAN') {
    const manual = clamp(config.manualOutput, config.outLow, config.outHigh);
    state.integral = manual;
    state.output = manual;
    state.pTerm = 0;
    state.iTerm = manual;
    state.dTerm = 0;
    state.lastPv = pv;
    state.lastError = errorEu;
    state.saturated = false;
    return {
      output: manual,
      pTerm: 0,
      iTerm: manual,
      dTerm: 0,
      error: errorEu,
      saturated: false,
    };
  }

  // --- Proportional ---
  const p = config.kp * errorPct;

  // --- Integral (skip for pure P) ---
  let integral = state.integral;
  if (config.algorithm !== 'P') {
    const candidate = integral + config.ki * errorPct * dt;
    // Conditional integration anti-windup: only integrate when it would not push
    // the (already saturated) output further out of range.
    const wouldWindUp =
      config.antiWindup &&
      ((state.output >= config.outHigh && errorPct > 0) ||
        (state.output <= config.outLow && errorPct < 0));
    integral = wouldWindUp ? integral : candidate;
  } else {
    // For a pure P controller, bias to mid-range so there is a working point.
    integral = (config.outLow + config.outHigh) / 2;
  }

  // --- Derivative on measurement (PID only) ---
  let derivative = 0;
  if (config.algorithm === 'PID') {
    const dPv = (pv - state.lastPv) / dt;
    const rawD = -config.kd * ((dPv / safeSpan) * 100) * sign;
    if (config.derivativeFilter > 0) {
      // First-order low-pass on the derivative term.
      const alpha = dt / (config.derivativeFilter + dt);
      derivative = state.filteredDerivative + alpha * (rawD - state.filteredDerivative);
    } else {
      derivative = rawD;
    }
  }
  state.filteredDerivative = derivative;

  // --- Sum & saturate ---
  const unsaturated = p + integral + derivative;
  const output = clamp(unsaturated, config.outLow, config.outHigh);
  const saturated = output !== unsaturated;

  // --- Back-calculation anti-windup: bleed the integral toward a feasible value ---
  if (saturated && config.antiWindup && config.algorithm !== 'P') {
    integral += output - unsaturated;
  }

  state.integral = integral;
  state.lastPv = pv;
  state.lastError = errorEu;
  state.output = output;
  state.pTerm = p;
  state.iTerm = integral;
  state.dTerm = derivative;
  state.saturated = saturated;

  return { output, pTerm: p, iTerm: integral, dTerm: derivative, error: errorEu, saturated };
}
