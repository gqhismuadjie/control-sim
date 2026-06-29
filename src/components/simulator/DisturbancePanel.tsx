'use client';

import { useSimStore } from '@/store/useSimStore';
import { Panel } from '@/components/ui/Panel';
import { Slider } from '@/components/ui/Slider';
import { PulseIcon } from '@/components/ui/icons';

export function DisturbancePanel() {
  const disturbance = useSimStore((s) => s.disturbance);
  const noiseSigma = useSimStore((s) => s.measurement.noiseSigma);
  const saturated = useSimStore((s) => s.saturated);
  const setDisturbance = useSimStore((s) => s.setDisturbance);
  const setMeasurement = useSimStore((s) => s.setMeasurement);
  const injectPulse = useSimStore((s) => s.injectPulse);

  return (
    <Panel title="Disturbance & Noise" tag="DST">
      <Slider
        id="load-dist"
        label="Load disturbance"
        value={disturbance.loadDisturbance}
        min={-20}
        max={20}
        step={0.5}
        decimals={1}
        onChange={(v) => setDisturbance({ loadDisturbance: v })}
      />
      <button className="btn btn--sm" style={{ alignSelf: 'flex-start' }} onClick={injectPulse}>
        <PulseIcon />
        Inject pulse
      </button>
      <Slider
        id="sensor-noise"
        label={<>Sensor noise σ</>}
        value={noiseSigma}
        min={0}
        max={3}
        step={0.05}
        onChange={(v) => setMeasurement({ noiseSigma: v })}
      />
      <Slider
        id="slew-rate"
        label="Actuator slew"
        unit="%/s"
        value={disturbance.slewRate}
        min={1}
        max={100}
        step={1}
        decimals={0}
        onChange={(v) => setDisturbance({ slewRate: v })}
      />
      <div
        className={`badge ${saturated ? 'badge--alarm' : 'badge--ok'}`}
        style={{ alignSelf: 'flex-start' }}
      >
        <span className="swatch" style={{ background: saturated ? 'var(--red)' : 'var(--green)' }} />
        {saturated ? 'Actuator saturated' : 'Actuator in range'}
      </div>
    </Panel>
  );
}
