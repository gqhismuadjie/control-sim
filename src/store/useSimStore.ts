/**
 * Zustand store — the single source of truth for configuration, transport, and
 * the latest published live snapshot. Heavy per-frame data (the chart buffers
 * and full history) lives in the {@link getRunner} singleton, not here, so that
 * 60 fps updates never trigger React re-renders of the config panels.
 */

import { create } from 'zustand';
import { getRunner, defaultConfig, type LiveSnapshot, type SimStatus } from '@/lib/runner';
import { autoTune, TUNING_METHODS } from '@/lib/simulation/autotuning';
import { findScenario } from '@/lib/simulation/scenarios';
import type {
  DisturbanceConfig,
  MeasurementConfig,
  PerformanceMetrics,
  PidConfig,
  PlantConfig,
  TuningMethod,
  TuningResult,
} from '@/lib/simulation/types';
import type { EngineConfig, LiveReadout } from '@/lib/simulation/engine';

export type LiveView = 'scope' | 'pid' | 'face';

export interface TraceVisibility {
  sp: boolean;
  pv: boolean;
  mv: boolean;
  err: boolean;
}

interface SimStore {
  // ----- configuration -----
  pid: PidConfig;
  plant: PlantConfig;
  measurement: MeasurementConfig;
  disturbance: DisturbanceConfig;

  // ----- transport / view -----
  running: boolean;
  speed: number;
  windowSec: number;
  view: LiveView;
  traces: TraceVisibility;

  // ----- published live data -----
  simTime: number;
  status: SimStatus;
  live: LiveReadout | null;
  pidTerms: { p: number; i: number; d: number };
  saturated: boolean;
  metrics: PerformanceMetrics | null;

  // ----- auto-tuning -----
  tuneMethod: TuningMethod;
  tunePreview: TuningResult;

  // ----- derived -----
  engineConfig: () => EngineConfig;

  // ----- actions -----
  setPid: (partial: Partial<PidConfig>) => void;
  setPlant: (partial: Partial<PlantConfig>) => void;
  setMeasurement: (partial: Partial<MeasurementConfig>) => void;
  setDisturbance: (partial: Partial<DisturbanceConfig>) => void;
  setSetpoint: (value: number) => void;

  toggleRun: () => void;
  reset: () => void;
  step: () => void;
  setSpeed: (speed: number) => void;
  setWindow: (windowSec: number) => void;
  injectPulse: () => void;
  snapshot: () => void;

  setView: (view: LiveView) => void;
  toggleTrace: (trace: keyof TraceVisibility) => void;

  setTuneMethod: (method: TuningMethod) => void;
  applyTuning: () => void;

  loadScenario: (id: string) => void;

  /** Called by the runner to push a live snapshot into the store. */
  _publish: (snap: LiveSnapshot) => void;
}

const base = defaultConfig();

function recomputeTuning(plant: PlantConfig, method: TuningMethod): TuningResult {
  return autoTune(method, plant);
}

export const useSimStore = create<SimStore>((set, get) => ({
  ...base,

  running: false,
  speed: 1,
  windowSec: 60,
  view: 'scope',
  traces: { sp: true, pv: true, mv: true, err: false },

  simTime: 0,
  status: 'READY',
  live: null,
  pidTerms: { p: 0, i: 0, d: 0 },
  saturated: false,
  metrics: null,

  tuneMethod: 'ZN',
  tunePreview: recomputeTuning(base.plant, 'ZN'),

  engineConfig: () => {
    const s = get();
    return { pid: s.pid, plant: s.plant, measurement: s.measurement, disturbance: s.disturbance };
  },

  setPid: (partial) => set((s) => ({ pid: { ...s.pid, ...partial } })),
  setPlant: (partial) =>
    set((s) => {
      const plant = { ...s.plant, ...partial };
      return { plant, tunePreview: recomputeTuning(plant, s.tuneMethod) };
    }),
  setMeasurement: (partial) => set((s) => ({ measurement: { ...s.measurement, ...partial } })),
  setDisturbance: (partial) => set((s) => ({ disturbance: { ...s.disturbance, ...partial } })),
  setSetpoint: (value) => {
    set((s) => ({ pid: { ...s.pid, setpoint: value } }));
    getRunner().anchorMetrics();
  },

  toggleRun: () => set({ running: getRunner().toggleRunning() }),
  reset: () => {
    getRunner().reset();
    set({ running: false });
  },
  step: () => getRunner().stepOnce(),
  setSpeed: (speed) => set({ speed }),
  setWindow: (windowSec) => set({ windowSec }),
  injectPulse: () => getRunner().injectPulse(),
  snapshot: () => getRunner().snapshot(),

  setView: (view) => set({ view }),
  toggleTrace: (trace) => set((s) => ({ traces: { ...s.traces, [trace]: !s.traces[trace] } })),

  setTuneMethod: (method) =>
    set((s) => ({ tuneMethod: method, tunePreview: recomputeTuning(s.plant, method) })),
  applyTuning: () => {
    const { tunePreview } = get();
    set((s) => ({ pid: { ...s.pid, kp: tunePreview.kp, ki: tunePreview.ki, kd: tunePreview.kd } }));
  },

  loadScenario: (id) => {
    const scenario = findScenario(id);
    if (!scenario) return;
    set((s) => {
      const plant = { ...s.plant, ...scenario.plant };
      return {
        pid: { ...s.pid, ...scenario.pid },
        plant,
        measurement: { ...s.measurement, ...scenario.measurement },
        disturbance: { ...s.disturbance, ...scenario.disturbance },
        tunePreview: recomputeTuning(plant, s.tuneMethod),
      };
    });
    getRunner().reset();
  },

  _publish: (snap) =>
    set({
      simTime: snap.simTime,
      status: snap.status,
      live: snap.live,
      pidTerms: snap.pidTerms,
      saturated: snap.saturated,
      metrics: snap.metrics,
      running: snap.running,
    }),
}));

export { TUNING_METHODS };
