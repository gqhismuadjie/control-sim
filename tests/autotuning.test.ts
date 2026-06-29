import { describe, expect, it } from 'vitest';
import { autoTune, toFopdt } from '@/lib/simulation/autotuning';
import type { PlantConfig, TuningMethod } from '@/lib/simulation/types';

const plant: PlantConfig = {
  model: 'fopdt',
  gain: 1.2,
  tau: 8,
  deadTime: 1.5,
  zeta: 0.65,
  omegaN: 0.3,
  initialCondition: 20,
};

describe('auto-tuning', () => {
  it('derives a sane FOPDT approximation', () => {
    const f = toFopdt(plant);
    expect(f.K).toBeCloseTo(1.2, 5);
    expect(f.tau).toBeCloseTo(8, 5);
    expect(f.theta).toBeGreaterThan(0);
  });

  it.each<TuningMethod>(['ZN', 'CC', 'IMC', 'TL'])(
    'returns non-negative finite gains for %s',
    (method) => {
      const r = autoTune(method, plant);
      expect(r.method).toBe(method);
      for (const g of [r.kp, r.ki, r.kd]) {
        expect(Number.isFinite(g)).toBe(true);
        expect(g).toBeGreaterThanOrEqual(0);
      }
      expect(r.note).toMatch(/educational/i);
    },
  );

  it('produces a more conservative Kp for Tyreus–Luyben than Ziegler–Nichols', () => {
    const zn = autoTune('ZN', plant);
    const tl = autoTune('TL', plant);
    expect(tl.kp).toBeLessThan(zn.kp);
  });
});
