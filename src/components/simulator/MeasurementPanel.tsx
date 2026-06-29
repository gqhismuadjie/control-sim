'use client';

import { useSimStore } from '@/store/useSimStore';
import { Panel } from '@/components/ui/Panel';
import { Select } from '@/components/ui/Select';
import { NumberField } from '@/components/ui/NumberField';
import { Slider } from '@/components/ui/Slider';
import { ENGINEERING_UNITS } from '@/lib/simulation/units';

export function MeasurementPanel() {
  const m = useSimStore((s) => s.measurement);
  const setMeasurement = useSimStore((s) => s.setMeasurement);

  return (
    <Panel title="Measurement & Transmitter" tag="TT-101">
      <div className="grid-2">
        <Select
          id="eu-select"
          label="Eng. unit"
          value={m.engineeringUnit}
          options={ENGINEERING_UNITS}
          onChange={(v) => setMeasurement({ engineeringUnit: v })}
        />
        <div className="field">
          <span className="field-label">4–20 mA span</span>
          <div
            className="input mono"
            style={{ display: 'flex', alignItems: 'center', color: 'var(--text-dim)' }}
            aria-hidden="true"
          >
            LRV → URV
          </div>
        </div>
      </div>
      <div className="grid-2">
        <NumberField
          id="lrv"
          label="LRV (0%)"
          unit={m.engineeringUnit}
          step={1}
          value={m.lrv}
          onChange={(v) => setMeasurement({ lrv: v })}
        />
        <NumberField
          id="urv"
          label="URV (100%)"
          unit={m.engineeringUnit}
          step={1}
          value={m.urv}
          onChange={(v) => setMeasurement({ urv: v })}
        />
      </div>
      <Slider
        id="sensor-lag"
        label={<>Sensor lag τ</>}
        value={m.sensorLag}
        min={0}
        max={6}
        step={0.1}
        onChange={(v) => setMeasurement({ sensorLag: v })}
      />
      <Slider
        id="txm-damping"
        label="Transmitter damping"
        value={m.transmitterDamping}
        min={0}
        max={5}
        step={0.1}
        onChange={(v) => setMeasurement({ transmitterDamping: v })}
      />
    </Panel>
  );
}
