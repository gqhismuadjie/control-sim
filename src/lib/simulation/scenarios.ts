/**
 * Industrial scenario presets.
 *
 * Each scenario seeds the controller, plant, and measurement configuration with
 * values representative of a real loop. They double as quick-launch cards on the
 * dashboard and as presets inside the simulator.
 */

import type {
  DisturbanceConfig,
  MeasurementConfig,
  PidConfig,
  PlantConfig,
} from './types';

export interface Scenario {
  id: string;
  title: string;
  tag: string;
  summary: string;
  /** Partial overrides merged over the defaults. */
  pid: Partial<PidConfig>;
  plant: Partial<PlantConfig>;
  measurement: Partial<MeasurementConfig>;
  disturbance?: Partial<DisturbanceConfig>;
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'tank-level',
    title: 'Tank Level Control',
    tag: 'LIC-201',
    summary: 'Integrating level loop — inlet/outlet flow balance with a control valve.',
    pid: { setpoint: 60, action: 'DIR', kp: 1.5, ki: 0.1, kd: 0 },
    plant: { model: 'integrating', gain: 1.0, tau: 12, deadTime: 1, initialCondition: 40 },
    measurement: { engineeringUnit: 'm', lrv: 0, urv: 5, sensorLag: 0.8, noiseSigma: 0.02 },
  },
  {
    id: 'temperature',
    title: 'Temperature Control',
    tag: 'TIC-101',
    summary: 'Heater with cooling jacket — slow first-order-plus-dead-time thermal response.',
    pid: { setpoint: 75, action: 'REV', kp: 2.4, ki: 0.35, kd: 0.8 },
    plant: { model: 'fopdt', gain: 1.2, tau: 18, deadTime: 4, initialCondition: 25 },
    measurement: { engineeringUnit: '°C', lrv: 0, urv: 150, sensorLag: 2.0, noiseSigma: 0.3 },
  },
  {
    id: 'flow',
    title: 'Flow Control',
    tag: 'FIC-301',
    summary: 'Fast flow loop — small time constant, requires gentle gains and noise filtering.',
    pid: { setpoint: 40, action: 'REV', kp: 0.6, ki: 1.2, kd: 0 },
    plant: { model: 'first', gain: 1.0, tau: 1.5, deadTime: 0.3, initialCondition: 10 },
    measurement: { engineeringUnit: 'm³/h', lrv: 0, urv: 100, sensorLag: 0.3, noiseSigma: 0.8 },
  },
  {
    id: 'pressure',
    title: 'Pressure Control',
    tag: 'PIC-401',
    summary: 'Gas vessel pressure — compressible, fast second-order dynamics.',
    pid: { setpoint: 6, action: 'DIR', kp: 1.8, ki: 0.6, kd: 0.2 },
    plant: { model: 'second', gain: 1.1, tau: 4, zeta: 0.6, omegaN: 0.25, initialCondition: 2 },
    measurement: { engineeringUnit: 'bar', lrv: 0, urv: 10, sensorLag: 0.4, noiseSigma: 0.05 },
  },
  {
    id: 'heat-exchanger',
    title: 'Heat Exchanger',
    tag: 'TIC-501',
    summary: 'Outlet temperature with inlet-temperature disturbance — SOPDT behaviour.',
    pid: { setpoint: 65, action: 'REV', kp: 2.0, ki: 0.25, kd: 1.0 },
    plant: { model: 'sopdt', gain: 1.0, tau: 10, deadTime: 3, zeta: 0.7, omegaN: 0.12, initialCondition: 40 },
    measurement: { engineeringUnit: '°C', lrv: 0, urv: 120, sensorLag: 1.5, noiseSigma: 0.25 },
    disturbance: { loadDisturbance: 0 },
  },
  {
    id: 'conveyor-speed',
    title: 'Conveyor Speed Control',
    tag: 'SIC-601',
    summary: 'Motor-driven conveyor — fast first-order with driver saturation.',
    pid: { setpoint: 70, action: 'REV', kp: 1.0, ki: 0.8, kd: 0.05 },
    plant: { model: 'first', gain: 1.0, tau: 2.5, deadTime: 0.2, initialCondition: 0 },
    measurement: { engineeringUnit: 'm³/h', lrv: 0, urv: 100, sensorLag: 0.3, noiseSigma: 0.4 },
    disturbance: { slewRate: 15 },
  },
];

export function findScenario(id: string | null): Scenario | undefined {
  if (!id) return undefined;
  return SCENARIOS.find((s) => s.id === id);
}
