/**
 * Shared types for the Rekalibrasi Control Lab simulation engine.
 *
 * The engine is intentionally framework-agnostic and side-effect free so it can
 * later be lifted into a Web Worker or a FastAPI backend without changes to the
 * UI layer.
 */

/** Controller algorithm variants. */
export type ControllerAlgorithm = 'P' | 'PI' | 'PID';

/** Operating mode of the controller. */
export type ControllerMode = 'MAN' | 'AUTO';

/**
 * Controller direction.
 * - REV (reverse acting): output increases when PV is below SP (heating).
 * - DIR (direct acting): output increases when PV is above SP (cooling).
 */
export type ControllerAction = 'REV' | 'DIR';

/** Supported plant model identifiers. */
export type PlantModel = 'first' | 'fopdt' | 'second' | 'sopdt' | 'integrating' | 'inverse';

/** Auto-tuning method identifiers. */
export type TuningMethod = 'ZN' | 'CC' | 'IMC' | 'TL';

/** Tunable PID gains plus configuration. */
export interface PidConfig {
  algorithm: ControllerAlgorithm;
  mode: ControllerMode;
  action: ControllerAction;
  kp: number;
  ki: number; // integral gain (1/s)
  kd: number; // derivative gain (s)
  setpoint: number; // engineering units
  /** Manual output value (%) used when mode === 'MAN'. */
  manualOutput: number;
  /** Controller scan/sample time (s). */
  scanTime: number;
  /** Output low limit (%). */
  outLow: number;
  /** Output high limit (%). */
  outHigh: number;
  /** Enables back-calculation anti-windup. */
  antiWindup: boolean;
  /** Derivative filter time constant (s); 0 disables filtering. */
  derivativeFilter: number;
}

/** Mutable PID controller state carried between scans. */
export interface PidState {
  integral: number;
  lastPv: number;
  lastError: number;
  filteredDerivative: number;
  output: number;
  pTerm: number;
  iTerm: number;
  dTerm: number;
  /** True if the unsaturated output exceeded the output limits last scan. */
  saturated: boolean;
}

/** Result of evaluating the PID controller for one scan. */
export interface PidResult {
  output: number;
  pTerm: number;
  iTerm: number;
  dTerm: number;
  error: number;
  saturated: boolean;
}

/** Plant parameters shared across model types (unused fields are ignored). */
export interface PlantConfig {
  model: PlantModel;
  gain: number; // process gain K
  tau: number; // time constant (s)
  deadTime: number; // dead time θ (s)
  zeta: number; // damping ratio
  omegaN: number; // natural frequency (rad/s)
  initialCondition: number; // initial PV (EU)
}

/** Mutable plant state. */
export interface PlantState {
  /** Primary process value (EU). */
  y: number;
  /** Velocity term for second-order systems. */
  velocity: number;
  /** Ring buffer of historical inputs for dead-time emulation. */
  delayBuffer: number[];
}

/** Measurement / transmitter configuration. */
export interface MeasurementConfig {
  engineeringUnit: string;
  lrv: number; // 0% / 4 mA
  urv: number; // 100% / 20 mA
  sensorLag: number; // first-order sensor lag (s)
  transmitterDamping: number; // additional damping (s)
  noiseSigma: number; // sensor noise std-dev (EU)
}

/** Disturbance / actuator configuration. */
export interface DisturbanceConfig {
  loadDisturbance: number; // steady load offset (EU)
  slewRate: number; // actuator slew limit (%/s)
}

/** A single sample produced by the simulation. */
export interface SimulationPoint {
  time: number;
  setpoint: number;
  processVariable: number;
  controllerOutput: number;
  error: number;
  proportional: number;
  integral: number;
  derivative: number;
  disturbance?: number;
  sensorNoise?: number;
}

/** Calculated step-response performance metrics. */
export interface PerformanceMetrics {
  overshoot: number; // %
  riseTime: number | null; // s
  peakTime: number | null; // s
  settlingTime: number | null; // s
  steadyStateError: number; // EU
  iae: number;
  ise: number;
  itae: number;
  maxPv: number;
  minPv: number;
  maxOutput: number;
  controlEffort: number;
}

/** Recommended gains returned by an auto-tuning method. */
export interface TuningResult {
  kp: number;
  ki: number;
  kd: number;
  method: TuningMethod;
  note: string;
}
