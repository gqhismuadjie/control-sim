'use client';

import { useSimStore, type TraceVisibility } from '@/store/useSimStore';
import { LiveChart } from './LiveChart';
import { WarnIcon } from '@/components/ui/icons';

const TRACES: { key: keyof TraceVisibility; label: string; color: string }[] = [
  { key: 'sp', label: 'SP', color: 'var(--amber)' },
  { key: 'pv', label: 'PV', color: 'var(--green)' },
  { key: 'mv', label: 'MV', color: 'var(--cyan)' },
  { key: 'err', label: 'ERR', color: 'var(--violet)' },
];

function fmt(v: number): string {
  return (v >= 0 ? '+' : '') + v.toFixed(1);
}

export function ScopeView() {
  const traces = useSimStore((s) => s.traces);
  const toggleTrace = useSimStore((s) => s.toggleTrace);
  const pidTerms = useSimStore((s) => s.pidTerms);
  const saturated = useSimStore((s) => s.saturated);

  return (
    <>
      <div className="scope-toolbar">
        <div className="legend" role="group" aria-label="Trace visibility">
          {TRACES.map((t) => (
            <button
              key={t.key}
              className="legend-chip"
              aria-pressed={traces[t.key]}
              onClick={() => toggleTrace(t.key)}
            >
              <span className="line" style={{ background: t.color }} />
              {t.label}
            </button>
          ))}
        </div>
        {saturated && (
          <span className="badge badge--alarm">
            <WarnIcon width={12} height={12} />
            Output saturated
          </span>
        )}
        <div className="pid-readout">
          <div className="pid-term">
            <span className="pt-k">P</span>
            <span className="pt-v mono" style={{ color: 'var(--cyan)' }}>
              {fmt(pidTerms.p)}
            </span>
          </div>
          <div className="pid-term">
            <span className="pt-k">I</span>
            <span className="pt-v mono" style={{ color: 'var(--green)' }}>
              {fmt(pidTerms.i)}
            </span>
          </div>
          <div className="pid-term">
            <span className="pt-k">D</span>
            <span className="pt-v mono" style={{ color: 'var(--amber)' }}>
              {fmt(pidTerms.d)}
            </span>
          </div>
        </div>
      </div>
      <div className="scope-wrap">
        <LiveChart />
      </div>
    </>
  );
}
