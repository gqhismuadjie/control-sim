import { describe, expect, it } from 'vitest';
import { computeMetrics } from '@/lib/simulation/metrics';
import type { SimulationPoint } from '@/lib/simulation/types';

function point(time: number, pv: number, sp = 100, mv = 50): SimulationPoint {
  return {
    time,
    setpoint: sp,
    processVariable: pv,
    controllerOutput: mv,
    error: sp - pv,
    proportional: 0,
    integral: 0,
    derivative: 0,
  };
}

describe('performance metrics', () => {
  it('returns empty metrics for too few samples', () => {
    const m = computeMetrics([point(0, 0)]);
    expect(m.overshoot).toBe(0);
    expect(m.riseTime).toBeNull();
  });

  it('detects overshoot on a step response', () => {
    // step from 0 to 100, peaks at 120 then settles at 100.
    const pts: SimulationPoint[] = [];
    for (let i = 0; i <= 10; i++) pts.push(point(i, i * 12)); // rising 0..120
    for (let i = 11; i <= 30; i++) pts.push(point(i, 100)); // settle at SP
    const m = computeMetrics(pts);
    expect(m.overshoot).toBeGreaterThan(15);
    expect(m.maxPv).toBeCloseTo(120, 0);
  });

  it('computes a near-zero steady-state error when PV reaches SP', () => {
    const pts: SimulationPoint[] = [];
    for (let i = 0; i <= 40; i++) {
      const pv = 100 * (1 - Math.exp(-i / 5));
      pts.push(point(i, pv));
    }
    const m = computeMetrics(pts);
    expect(m.steadyStateError).toBeLessThan(1);
    expect(m.iae).toBeGreaterThan(0);
    expect(m.ise).toBeGreaterThan(0);
  });

  it('reports settling time within the band', () => {
    const pts: SimulationPoint[] = [];
    for (let i = 0; i <= 50; i++) {
      const pv = 100 * (1 - Math.exp(-i / 4));
      pts.push(point(i, pv));
    }
    const m = computeMetrics(pts, 0.02);
    expect(m.settlingTime).not.toBeNull();
    expect(m.settlingTime!).toBeGreaterThan(0);
  });
});
