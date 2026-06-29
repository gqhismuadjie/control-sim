/**
 * Engineering-unit ↔ percent-of-range ↔ 4-20 mA conversions.
 *
 * Industrial transmitters map a measured engineering value linearly onto a
 * 0–100% range (LRV → URV) and onto a 4–20 mA current loop. These helpers keep
 * that mapping in one place.
 */

/** Engineering units offered in the UI, with a human label. */
export const ENGINEERING_UNITS: { value: string; label: string }[] = [
  { value: '°C', label: 'Temperature — °C' },
  { value: 'm³/h', label: 'Flow — m³/h' },
  { value: 'bar', label: 'Pressure — bar' },
  { value: 'm', label: 'Level — m' },
  { value: 'pH', label: 'pH' },
];

/** Clamp a value to the inclusive [lo, hi] range. */
export function clamp(value: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, value));
}

/** Convert an engineering value to percent of span. */
export function euToPercent(value: number, lrv: number, urv: number): number {
  const span = Math.max(1e-9, urv - lrv);
  return ((value - lrv) / span) * 100;
}

/** Convert percent of span back to engineering units. */
export function percentToEu(percent: number, lrv: number, urv: number): number {
  const span = urv - lrv;
  return lrv + (percent / 100) * span;
}

/** Convert percent of span to a 4–20 mA loop current. */
export function percentToMilliAmps(percent: number): number {
  return 4 + 16 * (clamp(percent, 0, 100) / 100);
}

/** Convert a 4–20 mA loop current to percent of span. */
export function milliAmpsToPercent(mA: number): number {
  return ((clamp(mA, 4, 20) - 4) / 16) * 100;
}
