'use client';

import { useSimStore } from '@/store/useSimStore';
import { Panel } from '@/components/ui/Panel';
import type { PerformanceMetrics } from '@/lib/simulation/types';

type Grade = '' | 'is-good' | 'is-warn' | 'is-alarm';

function grade(value: number, good: number, warn: number): Grade {
  if (value < good) return 'is-good';
  if (value < warn) return 'is-warn';
  return 'is-alarm';
}

function fmt(value: number | null, digits = 1, suffix = ''): string {
  if (value === null || !Number.isFinite(value)) return '—';
  if (Math.abs(value) >= 1000) return `${(value / 1000).toFixed(1)}k${suffix}`;
  return `${value.toFixed(digits)}${suffix}`;
}

interface Cell {
  label: React.ReactNode;
  value: string;
  unit?: string;
  grade?: Grade;
}

export function PerformanceMetricsCard() {
  const metrics = useSimStore((s) => s.metrics);
  const unit = useSimStore((s) => s.measurement.engineeringUnit);
  const sp = useSimStore((s) => s.pid.setpoint);

  const m: PerformanceMetrics = metrics ?? {
    overshoot: 0,
    riseTime: null,
    peakTime: null,
    settlingTime: null,
    steadyStateError: 0,
    iae: 0,
    ise: 0,
    itae: 0,
    maxPv: 0,
    minPv: 0,
    maxOutput: 0,
    controlEffort: 0,
  };

  const cells: Cell[] = [
    { label: 'Overshoot', value: fmt(m.overshoot), unit: '%', grade: grade(m.overshoot, 5, 15) },
    { label: 'Rise time', value: fmt(m.riseTime), unit: 's', grade: 'is-good' },
    { label: 'Peak time', value: fmt(m.peakTime), unit: 's', grade: 'is-good' },
    {
      label: 'Settling 2%',
      value: fmt(m.settlingTime),
      unit: 's',
      grade: m.settlingTime === null ? '' : grade(m.settlingTime, 20, 40),
    },
    {
      label: 'SS error',
      value: fmt(m.steadyStateError, 2),
      unit: 'EU',
      grade: grade(m.steadyStateError, 0.5, 2),
    },
    { label: 'Control effort', value: fmt(m.controlEffort), unit: '%·s' },
    { label: 'IAE', value: fmt(m.iae, 0) },
    { label: 'ISE', value: fmt(m.ise, 0) },
    { label: 'ITAE', value: fmt(m.itae, 0) },
    {
      label: 'Max PV',
      value: fmt(m.maxPv),
      unit,
      grade: grade(Math.abs(m.maxPv - sp), 2, 6),
    },
  ];

  return (
    <Panel title="Performance Metrics" tag="since step">
      <div className="metric-grid">
        {cells.map((c, i) => (
          <div className={`metric-cell ${c.grade ?? ''}`} key={i}>
            <span className="mc-label">{c.label}</span>
            <span className="mc-val">
              {c.value}
              {c.unit && <span className="mc-unit"> {c.unit}</span>}
            </span>
          </div>
        ))}
      </div>
    </Panel>
  );
}
