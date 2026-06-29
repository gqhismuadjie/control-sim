/**
 * Simulation engine — orchestrates the controller, actuator, plant, and
 * transmitter into a single fixed-step update.
 *
 * Signal flow each step:
 *
 *   SP ─▶ [PID @ scanTime] ─▶ MV% ─▶ [actuator slew] ─▶ valve%
 *                                                         │
 *                              target_EU = LRV + valve·K·span + disturbance
 *                                                         ▼
 *                                                     [plant G(s)] ─▶ PV
 *                                                         ▼
 *                              [sensor lag + noise + damping] ─▶ measured PV ─▶ (loop back)
 *
 * The engine owns mutable `SimState`; the pure model functions live in their own
 * modules. This separation lets the UI run the loop while keeping the maths
 * testable in isolation.
 */

import { stepPlant, createPlantState } from './plants';
import { stepPid, createPidState, prepareBumplessTransfer } from './pid';
import { createPulse, stepPulse } from './disturbances';
import { gaussianNoise } from './noise';
import { clamp, euToPercent, percentToMilliAmps } from './units';
import type {
  DisturbanceConfig,
  MeasurementConfig,
  PidConfig,
  PidState,
  PlantConfig,
  PlantState,
  SimulationPoint,
} from './types';
import type { PulseState } from './disturbances';

export interface EngineConfig {
  pid: PidConfig;
  plant: PlantConfig;
  measurement: MeasurementConfig;
  disturbance: DisturbanceConfig;
}

export interface SimState {
  time: number;
  pid: PidState;
  plant: PlantState;
  pulse: PulseState;
  /** Actuator (valve) travel %, after slew limiting. */
  valve: number;
  /** Measured / filtered PV (EU) fed back to the controller. */
  measuredPv: number;
  /** Next simulation time at which the controller runs. */
  nextScan: number;
  /** Seconds remaining on the saturation indicator. */
  saturationTimer: number;
  /** Latest controller P/I/D term snapshot. */
  pTerm: number;
  iTerm: number;
  dTerm: number;
  lastMode: PidConfig['mode'];
}

/** Build a fresh simulation state from configuration. */
export function createSimState(config: EngineConfig): SimState {
  const valve = clamp(config.pid.manualOutput, config.pid.outLow, config.pid.outHigh);
  return {
    time: 0,
    pid: createPidState(valve),
    plant: createPlantState(config.plant),
    pulse: createPulse(),
    valve,
    measuredPv: config.plant.initialCondition,
    nextScan: 0,
    saturationTimer: 0,
    pTerm: 0,
    iTerm: valve,
    dTerm: 0,
    lastMode: config.pid.mode,
  };
}

/**
 * Advance the simulation by one integration step `dt`.
 *
 * @returns the sample captured at the end of the step.
 */
export function stepEngine(state: SimState, config: EngineConfig, dt: number): SimulationPoint {
  const { pid, plant, measurement, disturbance } = config;
  const span = Math.max(1e-9, measurement.urv - measurement.lrv);

  // Detect a MAN → AUTO transition for bumpless transfer.
  if (state.lastMode === 'MAN' && pid.mode === 'AUTO') {
    prepareBumplessTransfer(state.pid, state.valve);
  }
  state.lastMode = pid.mode;

  // --- Controller runs on its own (slower) scan clock ---
  if (state.time >= state.nextScan) {
    state.nextScan = state.time + Math.max(0.02, pid.scanTime);
    const result = stepPid(
      pid,
      state.pid,
      pid.setpoint,
      state.measuredPv,
      span,
      Math.max(0.02, pid.scanTime),
    );
    state.pTerm = result.pTerm;
    state.iTerm = result.iTerm;
    state.dTerm = result.dTerm;
    if (result.saturated) state.saturationTimer = 1.2;
  } else if (state.saturationTimer > 0) {
    state.saturationTimer = Math.max(0, state.saturationTimer - dt);
  }

  // --- Actuator slew-rate limiting ---
  const command = state.pid.output;
  const maxStep = disturbance.slewRate * dt;
  const delta = clamp(command - state.valve, -maxStep, maxStep);
  state.valve += delta;

  // --- Disturbance (steady load + transient pulse) ---
  const pulse = stepPulse(state.pulse, dt);
  const disturbanceEu = disturbance.loadDisturbance + pulse;

  // --- Plant ---
  const target = measurement.lrv + (state.valve / 100) * span * plant.gain + disturbanceEu;
  const pv = stepPlant(plant, state.plant, target, dt, measurement.lrv, span);

  // --- Transmitter: sensor lag + noise + damping ---
  const noise = gaussianNoise(measurement.noiseSigma);
  const sensed = pv + noise;
  const lag = Math.max(0.05, measurement.sensorLag + measurement.transmitterDamping);
  state.measuredPv += (sensed - state.measuredPv) * (dt / lag);

  state.time += dt;

  const errorEu = pid.setpoint - state.measuredPv;
  return {
    time: state.time,
    setpoint: pid.setpoint,
    processVariable: pv,
    controllerOutput: state.valve,
    error: euToPercent(errorEu, 0, span),
    proportional: state.pTerm,
    integral: state.iTerm,
    derivative: state.dTerm,
    disturbance: disturbanceEu,
    sensorNoise: noise,
  };
}

/** Derived live readouts for the signal-chain bus / faceplate. */
export interface LiveReadout {
  pvEu: number;
  pvPercent: number;
  pvMilliAmps: number;
  spEu: number;
  errorPercent: number;
  outputPercent: number;
  valvePercent: number;
  valveMilliAmps: number;
}

/** Compute live readout values from the current state. */
export function readout(state: SimState, config: EngineConfig): LiveReadout {
  const { measurement } = config;
  const pvEu = state.plant.y;
  const pvPercent = euToPercent(pvEu, measurement.lrv, measurement.urv);
  const spPercent = euToPercent(config.pid.setpoint, measurement.lrv, measurement.urv);
  return {
    pvEu,
    pvPercent,
    pvMilliAmps: percentToMilliAmps(pvPercent),
    spEu: config.pid.setpoint,
    errorPercent: spPercent - euToPercent(state.measuredPv, measurement.lrv, measurement.urv),
    outputPercent: state.pid.output,
    valvePercent: state.valve,
    valveMilliAmps: percentToMilliAmps(state.valve),
  };
}
