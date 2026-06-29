import { describe, expect, it } from 'vitest';
import { createPidState, stepPid } from '@/lib/simulation/pid';
import type { PidConfig } from '@/lib/simulation/types';

function baseConfig(overrides: Partial<PidConfig> = {}): PidConfig {
  return {
    algorithm: 'PID',
    mode: 'AUTO',
    action: 'REV',
    kp: 2,
    ki: 0.5,
    kd: 0.1,
    setpoint: 50,
    manualOutput: 0,
    scanTime: 0.5,
    outLow: 0,
    outHigh: 100,
    antiWindup: true,
    derivativeFilter: 0,
    ...overrides,
  };
}

describe('PID controller', () => {
  it('produces a positive output for a positive error (reverse acting)', () => {
    const config = baseConfig();
    const state = createPidState(0);
    const result = stepPid(config, state, 50, 20, 100, 0.5);
    expect(result.output).toBeGreaterThan(0);
    expect(result.error).toBeCloseTo(30, 5);
  });

  it('reverses sign for direct-acting controllers', () => {
    const rev = stepPid(baseConfig({ action: 'REV' }), createPidState(50), 50, 20, 100, 0.5);
    const dir = stepPid(baseConfig({ action: 'DIR' }), createPidState(50), 50, 20, 100, 0.5);
    expect(rev.pTerm).toBeGreaterThan(0);
    expect(dir.pTerm).toBeLessThan(0);
  });

  it('clamps the output to the configured limits', () => {
    const config = baseConfig({ kp: 100, outHigh: 80 });
    const result = stepPid(config, createPidState(0), 50, 0, 100, 0.5);
    expect(result.output).toBeLessThanOrEqual(80);
    expect(result.saturated).toBe(true);
  });

  it('holds the manual output in MAN mode', () => {
    const config = baseConfig({ mode: 'MAN', manualOutput: 42 });
    const result = stepPid(config, createPidState(0), 50, 10, 100, 0.5);
    expect(result.output).toBeCloseTo(42, 5);
  });

  it('limits integral windup when anti-windup is enabled', () => {
    const config = baseConfig({ kp: 50, ki: 5, outHigh: 100, antiWindup: true });
    const state = createPidState(0);
    // Drive saturated for many scans.
    for (let i = 0; i < 50; i++) stepPid(config, state, 50, 0, 100, 0.5);
    const noWind = createPidState(0);
    const cfgOff = baseConfig({ kp: 50, ki: 5, outHigh: 100, antiWindup: false });
    for (let i = 0; i < 50; i++) stepPid(cfgOff, noWind, 50, 0, 100, 0.5);
    // The anti-windup integral must not exceed the windup-prone one.
    expect(state.integral).toBeLessThan(noWind.integral);
  });

  it('does not integrate for a pure P controller', () => {
    const config = baseConfig({ algorithm: 'P' });
    const state = createPidState(0);
    stepPid(config, state, 50, 20, 100, 0.5);
    stepPid(config, state, 50, 20, 100, 0.5);
    // Integral should sit at mid-range, not accumulate.
    expect(state.integral).toBeCloseTo(50, 5);
  });
});
