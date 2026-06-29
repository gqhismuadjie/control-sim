/**
 * SimulationRunner — a framework-agnostic real-time loop around the engine.
 *
 * It owns the mutable simulation state, a display ring-buffer (capped for the
 * live chart) and a longer history buffer (for export). It is intentionally
 * independent of React/Zustand: the store binds to it via `bind()` and reads
 * published snapshots. A single requestAnimationFrame loop drives it, using a
 * fixed-step accumulator so behaviour is independent of frame rate.
 */

import {
  createSimState,
  readout,
  stepEngine,
  type EngineConfig,
  type LiveReadout,
  type SimState,
} from './simulation/engine';
import { computeMetrics } from './simulation/metrics';
import { injectPulse } from './simulation/disturbances';
import type { PerformanceMetrics, SimulationPoint } from './simulation/types';

export type SimStatus = 'READY' | 'RUNNING' | 'PAUSED' | 'MANUAL' | 'SATURATED';

export interface LiveSnapshot {
  running: boolean;
  simTime: number;
  status: SimStatus;
  live: LiveReadout;
  pidTerms: { p: number; i: number; d: number };
  saturated: boolean;
  metrics: PerformanceMetrics;
}

export interface GhostSample {
  t: number;
  pv: number;
  sp: number;
}

interface Bindings {
  getConfig: () => EngineConfig;
  getWindowSec: () => number;
  getSpeed: () => number;
  publish: (snap: LiveSnapshot) => void;
}

const FIXED_DT = 0.04; // 25 Hz physics
const MAX_HISTORY = 60_000; // ~40 min at FIXED_DT
const PUBLISH_INTERVAL = 0.08; // seconds between store publishes

class SimulationRunner {
  private state: SimState;
  private bindings: Bindings | null = null;
  private running = false;
  private rafId: number | null = null;
  private lastFrame = 0;
  private accumulator = 0;
  private publishAccumulator = 0;
  /** Ring buffer for the live chart (trimmed to the visible window). */
  private display: SimulationPoint[] = [];
  /** Full history for export. */
  private history: SimulationPoint[] = [];
  /** Frozen snapshot for before/after comparison. */
  private ghost: GhostSample[] | null = null;
  /** Time anchor (s) for performance metrics — reset on step/SP change. */
  private metricsAnchor = 0;

  constructor() {
    this.state = createSimState(defaultConfig());
  }

  bind(bindings: Bindings): void {
    this.bindings = bindings;
  }

  /** Start (or restart) the animation loop. Safe to call multiple times. */
  startLoop(): void {
    if (this.rafId !== null) return;
    this.lastFrame = performance.now();
    const loop = (now: number) => {
      this.frame(now);
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  setRunning(running: boolean): void {
    this.running = running;
    this.publish();
  }

  toggleRunning(): boolean {
    this.running = !this.running;
    this.publish();
    return this.running;
  }

  isRunning(): boolean {
    return this.running;
  }

  /** Reset all state to the current configuration's initial conditions. */
  reset(): void {
    if (!this.bindings) return;
    const config = this.bindings.getConfig();
    this.state = createSimState(config);
    this.display = [];
    this.history = [];
    this.ghost = null;
    this.metricsAnchor = 0;
    this.running = false;
    this.accumulator = 0;
    // Seed a short flat segment so the chart isn't empty.
    this.seed(config);
    this.publish();
  }

  /** Advance a fixed number of integration steps (used by Step button). */
  stepOnce(count = 12): void {
    if (!this.bindings) return;
    const config = this.bindings.getConfig();
    for (let i = 0; i < count; i++) this.advance(config);
    this.publish();
  }

  injectPulse(magnitude = 8): void {
    injectPulse(this.state.pulse, magnitude);
  }

  /** Freeze the current PV trace for before/after comparison. */
  snapshot(): void {
    this.ghost = this.display.map((p) => ({ t: p.time, pv: p.processVariable, sp: p.setpoint }));
  }

  /** Re-anchor performance metrics to "now" (call on setpoint changes). */
  anchorMetrics(): void {
    this.metricsAnchor = this.state.time;
  }

  getDisplayBuffer(): SimulationPoint[] {
    return this.display;
  }

  getGhost(): GhostSample[] | null {
    return this.ghost;
  }

  getHistory(): SimulationPoint[] {
    return this.history;
  }

  getState(): SimState {
    return this.state;
  }

  // ----- internals -----

  private seed(config: EngineConfig): void {
    for (let i = 0; i < 60; i++) this.advance(config);
    // Shift the seeded samples so they sit just before t = 0.
    const last = this.state.time;
    this.display.forEach((p) => (p.time -= last));
    this.state.time = 0;
    this.state.nextScan = 0;
    this.state.saturationTimer = 0;
    this.metricsAnchor = 0;
    this.history = [...this.display];
  }

  private advance(config: EngineConfig): void {
    const sample = stepEngine(this.state, config, FIXED_DT);
    this.display.push(sample);
    this.history.push(sample);
    if (this.history.length > MAX_HISTORY) this.history.shift();
  }

  private trimDisplay(windowSec: number): void {
    const cutoff = this.state.time - (windowSec + 5);
    while (this.display.length && this.display[0].time < cutoff) this.display.shift();
  }

  private frame(now: number): void {
    if (!this.bindings) return;
    const dtReal = Math.min(0.1, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    const config = this.bindings.getConfig();

    if (this.running) {
      const speed = this.bindings.getSpeed();
      this.accumulator += dtReal * speed;
      let steps = 0;
      while (this.accumulator >= FIXED_DT && steps < 64) {
        this.advance(config);
        this.accumulator -= FIXED_DT;
        steps++;
      }
      this.trimDisplay(this.bindings.getWindowSec());
    }

    this.publishAccumulator += dtReal;
    if (this.publishAccumulator >= PUBLISH_INTERVAL) {
      this.publishAccumulator = 0;
      this.publish();
    }
  }

  private status(config: EngineConfig): SimStatus {
    if (this.state.saturationTimer > 0) return 'SATURATED';
    if (config.pid.mode === 'MAN') return 'MANUAL';
    if (this.running) return 'RUNNING';
    if (this.state.time > 0) return 'PAUSED';
    return 'READY';
  }

  private publish(): void {
    if (!this.bindings) return;
    const config = this.bindings.getConfig();
    const live = readout(this.state, config);
    const windowSamples = this.history.filter((p) => p.time >= this.metricsAnchor);
    this.bindings.publish({
      running: this.running,
      simTime: this.state.time,
      status: this.status(config),
      live,
      pidTerms: { p: this.state.pTerm, i: this.state.iTerm, d: this.state.dTerm },
      saturated: this.state.saturationTimer > 0,
      metrics: computeMetrics(windowSamples.length >= 3 ? windowSamples : this.history),
    });
  }
}

/** Default configuration used before the store binds real values. */
function defaultConfig(): EngineConfig {
  return {
    pid: {
      algorithm: 'PID',
      mode: 'AUTO',
      action: 'REV',
      kp: 2.4,
      ki: 0.45,
      kd: 0.8,
      setpoint: 50,
      manualOutput: 50,
      scanTime: 0.5,
      outLow: 0,
      outHigh: 100,
      antiWindup: true,
      derivativeFilter: 0.1,
    },
    plant: {
      model: 'fopdt',
      gain: 1.2,
      tau: 8,
      deadTime: 1.5,
      zeta: 0.65,
      omegaN: 0.3,
      initialCondition: 20,
    },
    measurement: {
      engineeringUnit: '°C',
      lrv: 0,
      urv: 100,
      sensorLag: 1.2,
      transmitterDamping: 0.5,
      noiseSigma: 0.3,
    },
    disturbance: { loadDisturbance: 0, slewRate: 25 },
  };
}

let singleton: SimulationRunner | null = null;

/** Lazily-created shared runner instance (one per browser tab). */
export function getRunner(): SimulationRunner {
  if (!singleton) singleton = new SimulationRunner();
  return singleton;
}

export { defaultConfig };
export type { SimulationRunner };
