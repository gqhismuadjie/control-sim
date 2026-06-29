/**
 * Educational auto-tuning correlations.
 *
 * ⚠️  EDUCATIONAL APPROXIMATIONS ONLY.
 * These formulas are the classic textbook correlations expressed for a parallel
 * (ideal) PID form with gains Kp, Ki = Kp/Ti, Kd = Kp·Td. They assume a FOPDT
 * approximation of the plant (gain K, time constant τ, dead time θ) and are
 * intended for teaching and conceptual design. They MUST NOT be applied to a
 * real industrial process without hazard analysis, field validation, and review
 * by a qualified control engineer.
 */

import type { PlantConfig, TuningMethod, TuningResult } from './types';

interface Fopdt {
  K: number;
  tau: number;
  theta: number;
}

/** Derive an FOPDT approximation from any plant configuration. */
export function toFopdt(plant: PlantConfig): Fopdt {
  const K = plant.gain || 1;
  const tau = Math.max(0.1, plant.tau);
  // Second-order systems contribute extra effective lag; approximate it.
  const extraLag = plant.model === 'second' || plant.model === 'sopdt' ? plant.tau * plant.zeta : 0;
  const theta = Math.max(0.1, plant.deadTime + extraLag * 0.3);
  return { K, tau, theta };
}

/**
 * Ziegler–Nichols open-loop (reaction-curve) tuning for a PID controller.
 */
function zieglerNichols({ K, tau, theta }: Fopdt): Omit<TuningResult, 'method' | 'note'> {
  const kp = (1.2 * tau) / (K * theta);
  const ti = 2 * theta;
  const td = 0.5 * theta;
  return { kp, ki: kp / ti, kd: kp * td };
}

/**
 * Cohen–Coon tuning — better for processes with larger dead-time-to-τ ratios.
 */
function cohenCoon({ K, tau, theta }: Fopdt): Omit<TuningResult, 'method' | 'note'> {
  const r = theta / tau;
  const kp = (1 / K) * (tau / theta) * (4 / 3 + r / 4);
  const ti = theta * ((32 + 6 * r) / (13 + 8 * r));
  const td = theta * (4 / (11 + 2 * r));
  return { kp, ki: kp / ti, kd: kp * td };
}

/**
 * Internal Model Control (IMC) / lambda tuning. λ trades robustness for speed;
 * here λ = max(θ, 0.5·τ) gives a moderately robust response.
 */
function imc({ K, tau, theta }: Fopdt): Omit<TuningResult, 'method' | 'note'> {
  const lambda = Math.max(theta, 0.5 * tau);
  const kp = (tau + 0.5 * theta) / (K * (lambda + 0.5 * theta));
  const ti = tau + 0.5 * theta;
  const td = (tau * theta) / (2 * tau + theta);
  return { kp, ki: kp / ti, kd: kp * td };
}

/**
 * Tyreus–Luyben — a conservative variant tuned for reduced oscillation. It is
 * normally stated for the ultimate gain/period; we derive an approximate Ku/Pu
 * from the FOPDT model.
 */
function tyreusLuyben({ K, tau, theta }: Fopdt): Omit<TuningResult, 'method' | 'note'> {
  // Approximate ultimate gain & period from FOPDT.
  const ku = (1 / K) * Math.sqrt(1 + (Math.PI * tau) / theta / (Math.PI / 2));
  const pu = 2 * Math.PI * Math.sqrt(tau * theta);
  const kp = ku / 2.2;
  const ti = 2.2 * pu;
  const td = pu / 6.3;
  return { kp, ki: kp / ti, kd: kp * td };
}

const NOTE =
  'Educational approximation from an FOPDT model — validate before any real-world use.';

/** Compute recommended gains for the chosen method. */
export function autoTune(method: TuningMethod, plant: PlantConfig): TuningResult {
  const fopdt = toFopdt(plant);
  let gains: Omit<TuningResult, 'method' | 'note'>;
  switch (method) {
    case 'CC':
      gains = cohenCoon(fopdt);
      break;
    case 'IMC':
      gains = imc(fopdt);
      break;
    case 'TL':
      gains = tyreusLuyben(fopdt);
      break;
    case 'ZN':
    default:
      gains = zieglerNichols(fopdt);
  }
  return {
    kp: round2(Math.max(0, gains.kp)),
    ki: round2(Math.max(0, gains.ki)),
    kd: round2(Math.max(0, gains.kd)),
    method,
    note: NOTE,
  };
}

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

/** UI labels for tuning methods. */
export const TUNING_METHODS: { value: TuningMethod; label: string; short: string }[] = [
  { value: 'ZN', label: 'Ziegler–Nichols', short: 'ZN' },
  { value: 'CC', label: 'Cohen–Coon', short: 'CC' },
  { value: 'IMC', label: 'IMC', short: 'IMC' },
  { value: 'TL', label: 'Tyreus–Luyben', short: 'TL' },
];
