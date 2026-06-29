/**
 * Simulation report generation and export.
 *
 * Produces a structured report object plus JSON and CSV serialisers. The shape
 * is intentionally self-describing so a PDF exporter (or backend) can be layered
 * on later without changing call sites.
 */

import type { EngineConfig } from './simulation/engine';
import { computeMetrics } from './simulation/metrics';
import type { PerformanceMetrics, SimulationPoint } from './simulation/types';

export interface SimulationReport {
  generatedAt: string;
  disclaimer: string;
  config: EngineConfig;
  metrics: PerformanceMetrics;
  sampleCount: number;
  history: SimulationPoint[];
}

export const SAFETY_DISCLAIMER =
  'This simulator is intended solely for education, conceptual design, research, and engineering training. The generated tuning parameters must not be applied directly to real industrial processes without proper hazard analysis, field validation, process safety review, and approval by qualified control engineers.';

/** Build a complete report from the current configuration and history. */
export function buildReport(
  config: EngineConfig,
  history: SimulationPoint[],
  generatedAt: string,
): SimulationReport {
  return {
    generatedAt,
    disclaimer: SAFETY_DISCLAIMER,
    config,
    metrics: computeMetrics(history),
    sampleCount: history.length,
    history,
  };
}

/** Serialise a report to pretty JSON. */
export function reportToJson(report: SimulationReport): string {
  return JSON.stringify(report, null, 2);
}

/** Serialise the sample history to CSV. */
export function historyToCsv(history: SimulationPoint[]): string {
  const headers = [
    'time',
    'setpoint',
    'processVariable',
    'controllerOutput',
    'error',
    'proportional',
    'integral',
    'derivative',
    'disturbance',
    'sensorNoise',
  ];
  const rows = history.map((p) =>
    [
      p.time,
      p.setpoint,
      p.processVariable,
      p.controllerOutput,
      p.error,
      p.proportional,
      p.integral,
      p.derivative,
      p.disturbance ?? 0,
      p.sensorNoise ?? 0,
    ]
      .map((v) => (typeof v === 'number' ? v.toFixed(4) : v))
      .join(','),
  );
  return [headers.join(','), ...rows].join('\n');
}

/** Trigger a browser download of `content` as a file (no-op outside browser). */
export function downloadFile(filename: string, content: string, mime: string): void {
  if (typeof document === 'undefined') return;
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
