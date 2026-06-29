'use client';

import { useSimStore } from '@/store/useSimStore';
import { Segmented } from '@/components/ui/Segmented';
import { clamp, euToPercent } from '@/lib/simulation/units';
import type { ControllerMode } from '@/lib/simulation/types';

export function Faceplate() {
  const live = useSimStore((s) => s.live);
  const pid = useSimStore((s) => s.pid);
  const measurement = useSimStore((s) => s.measurement);
  const setPid = useSimStore((s) => s.setPid);

  const pvPct = live ? clamp(live.pvPercent, 0, 100) : 0;
  const spPct = clamp(euToPercent(pid.setpoint, measurement.lrv, measurement.urv), 0, 100);
  const outPct = live ? clamp(live.valvePercent, 0, 100) : 0;
  const err = live ? live.errorPercent : 0;

  return (
    <div className="faceplate">
      <div className="fp-bar">
        <span className="fp-cap">PV</span>
        <div className="fp-track">
          <div className="fp-fill pv" style={{ height: `${pvPct}%` }} />
          <div className="fp-marker" style={{ bottom: `${spPct}%` }} />
        </div>
        <span className="fp-val mono" style={{ color: 'var(--green)' }}>
          {live ? live.pvEu.toFixed(1) : '—'}
        </span>
      </div>
      <div className="fp-bar">
        <span className="fp-cap">SP</span>
        <div className="fp-track">
          <div className="fp-fill sp" style={{ height: `${spPct}%` }} />
        </div>
        <span className="fp-val mono" style={{ color: 'var(--amber)' }}>
          {pid.setpoint.toFixed(1)}
        </span>
      </div>
      <div className="fp-bar">
        <span className="fp-cap">OUT</span>
        <div className="fp-track">
          <div className="fp-fill out" style={{ height: `${outPct}%` }} />
        </div>
        <span className="fp-val mono" style={{ color: 'var(--cyan)' }}>
          {outPct.toFixed(1)}
        </span>
      </div>
      <div className="fp-side">
        <div className="field">
          <span className="field-label">Mode</span>
          <Segmented<ControllerMode>
            ariaLabel="Faceplate mode"
            amber
            options={[
              { value: 'MAN', label: 'M' },
              { value: 'AUTO', label: 'A' },
            ]}
            value={pid.mode}
            onChange={(v) => setPid({ mode: v })}
          />
        </div>
        <div className="well" style={{ padding: '11px 13px', display: 'flex', flexDirection: 'column', gap: 7 }}>
          <Row label="Error" value={`${err >= 0 ? '+' : ''}${err.toFixed(1)} %`} />
          <Row label="Tag" value="PIC-101" />
          <Row label="Range" value={`${measurement.lrv}–${measurement.urv} ${measurement.engineeringUnit}`} />
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--t-xs)', color: 'var(--text-dim)' }}>
      {label}
      <b className="mono" style={{ color: 'var(--text)' }}>
        {value}
      </b>
    </div>
  );
}
