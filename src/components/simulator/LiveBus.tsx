'use client';

import { useSimStore } from '@/store/useSimStore';
import { Panel } from '@/components/ui/Panel';

function sign(v: number): string {
  return (v >= 0 ? '+' : '') + v.toFixed(1);
}

export function LiveBus() {
  const live = useSimStore((s) => s.live);
  const unit = useSimStore((s) => s.measurement.engineeringUnit);

  const cells: { k: React.ReactNode; v: string; u: string; color?: string }[] = [
    {
      k: (
        <>
          <span className="swatch" style={{ background: 'var(--green)' }} />
          PV
        </>
      ),
      v: live ? live.pvEu.toFixed(1) : '—',
      u: `${unit} (EU)`,
      color: 'var(--green)',
    },
    { k: 'PV %', v: live ? live.pvPercent.toFixed(1) : '—', u: '% of range' },
    { k: 'PV mA', v: live ? live.pvMilliAmps.toFixed(2) : '—', u: 'mA' },
    {
      k: (
        <>
          <span className="swatch" style={{ background: 'var(--amber)' }} />
          SP
        </>
      ),
      v: live ? live.spEu.toFixed(1) : '—',
      u: unit,
      color: 'var(--amber)',
    },
    {
      k: (
        <>
          <span className="swatch" style={{ background: 'var(--violet)' }} />
          Error
        </>
      ),
      v: live ? sign(live.errorPercent) : '—',
      u: '%',
    },
    {
      k: (
        <>
          <span className="swatch" style={{ background: 'var(--cyan)' }} />
          Ctrl out
        </>
      ),
      v: live ? live.outputPercent.toFixed(1) : '—',
      u: '%',
      color: 'var(--cyan)',
    },
    { k: 'Valve', v: live ? live.valvePercent.toFixed(1) : '—', u: '% travel' },
    { k: 'Valve mA', v: live ? live.valveMilliAmps.toFixed(2) : '—', u: 'mA' },
  ];

  return (
    <Panel title="Signal Chain — Live Bus" tag="4–20 mA" bodyClassName="" >
      <div className="bus-grid">
        {cells.map((c, i) => (
          <div className="bus-cell" key={i}>
            <span className="bc-k">{c.k}</span>
            <span className="bc-v" style={c.color ? { color: c.color } : undefined}>
              {c.v}
            </span>
            <span className="bc-u">{c.u}</span>
          </div>
        ))}
      </div>
    </Panel>
  );
}
