import { describe, expect, it } from 'vitest';
import { createPlantState, stepPlant } from '@/lib/simulation/plants';
import { euToPercent, percentToMilliAmps } from '@/lib/simulation/units';
import type { PlantConfig } from '@/lib/simulation/types';

function config(overrides: Partial<PlantConfig> = {}): PlantConfig {
  return {
    model: 'first',
    gain: 1,
    tau: 5,
    deadTime: 0,
    zeta: 0.7,
    omegaN: 0.2,
    initialCondition: 0,
    ...overrides,
  };
}

describe('plant models', () => {
  it('first-order response approaches the target', () => {
    const cfg = config({ model: 'first', tau: 2 });
    const state = createPlantState(cfg);
    for (let i = 0; i < 2000; i++) stepPlant(cfg, state, 50, 0.02, 0, 100);
    expect(state.y).toBeCloseTo(50, 0);
  });

  it('FOPDT delays the response by the dead time', () => {
    const cfg = config({ model: 'fopdt', tau: 1, deadTime: 2 });
    const state = createPlantState(cfg);
    const dt = 0.02;
    let yAtOneSecond = 0;
    // Dead time = 2 s (100 steps). Run 5 s.
    for (let i = 0; i < 250; i++) {
      stepPlant(cfg, state, 100, dt, 0, 100);
      if (i === 50) yAtOneSecond = state.y; // 1 s in — still inside the dead time
    }
    // No movement before the dead time elapses…
    expect(yAtOneSecond).toBeLessThan(1);
    // …but a clear response once it does.
    expect(state.y).toBeGreaterThan(50);
  });

  it('integrating model holds at the 50% balance point', () => {
    const cfg = config({ model: 'integrating', gain: 1, tau: 5, initialCondition: 25 });
    const state = createPlantState(cfg);
    // target corresponding to exactly 50% valve over a 0..100 range with lrv=0
    const target = 0 + 0.5 * 100; // span = 100
    for (let i = 0; i < 500; i++) stepPlant(cfg, state, target, 0.02, 0, 100);
    expect(state.y).toBeCloseTo(25, 1);
  });
});

describe('unit conversions', () => {
  it('maps EU to percent of span', () => {
    expect(euToPercent(50, 0, 100)).toBeCloseTo(50, 5);
    expect(euToPercent(0, 0, 200)).toBeCloseTo(0, 5);
  });

  it('maps percent to 4-20 mA', () => {
    expect(percentToMilliAmps(0)).toBeCloseTo(4, 5);
    expect(percentToMilliAmps(100)).toBeCloseTo(20, 5);
    expect(percentToMilliAmps(50)).toBeCloseTo(12, 5);
  });
});
