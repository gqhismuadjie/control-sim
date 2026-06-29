'use client';

import { useSimStore } from '@/store/useSimStore';
import { Panel } from '@/components/ui/Panel';
import { Segmented } from '@/components/ui/Segmented';
import { Slider } from '@/components/ui/Slider';
import { LedToggle } from '@/components/ui/LedToggle';
import { NumberField } from '@/components/ui/NumberField';
import { ChevronIcon } from '@/components/ui/icons';
import type { ControllerAction, ControllerAlgorithm, ControllerMode } from '@/lib/simulation/types';

export function PIDParameterPanel() {
  const pid = useSimStore((s) => s.pid);
  const setPid = useSimStore((s) => s.setPid);
  const setSetpoint = useSimStore((s) => s.setSetpoint);
  const unit = useSimStore((s) => s.measurement.engineeringUnit);

  return (
    <Panel title="Controller" tag="PIC-101">
      <div className="field">
        <span className="field-label">Algorithm</span>
        <Segmented<ControllerAlgorithm>
          ariaLabel="Controller algorithm"
          options={[
            { value: 'P', label: 'P' },
            { value: 'PI', label: 'PI' },
            { value: 'PID', label: 'PID' },
          ]}
          value={pid.algorithm}
          onChange={(v) => setPid({ algorithm: v })}
        />
      </div>

      <div className="grid-2">
        <div className="field">
          <span className="field-label">Mode</span>
          <Segmented<ControllerMode>
            ariaLabel="Controller mode"
            amber
            options={[
              { value: 'MAN', label: 'MAN' },
              { value: 'AUTO', label: 'AUTO' },
            ]}
            value={pid.mode}
            onChange={(v) => setPid({ mode: v })}
          />
        </div>
        <div className="field">
          <span className="field-label">Action</span>
          <Segmented<ControllerAction>
            ariaLabel="Controller action"
            options={[
              { value: 'REV', label: 'REV' },
              { value: 'DIR', label: 'DIR' },
            ]}
            value={pid.action}
            onChange={(v) => setPid({ action: v })}
          />
        </div>
      </div>

      <NumberField
        id="sp-input"
        label="Setpoint"
        value={pid.setpoint}
        step={0.5}
        unit={unit}
        onChange={setSetpoint}
      />

      {pid.mode === 'MAN' && (
        <Slider
          id="manual-output"
          label="Manual output"
          unit="%"
          value={pid.manualOutput}
          min={0}
          max={100}
          step={1}
          decimals={0}
          onChange={(v) => setPid({ manualOutput: v })}
        />
      )}

      <Slider
        id="kp"
        label={
          <>
            Proportional K<sub>p</sub>
          </>
        }
        value={pid.kp}
        min={0}
        max={10}
        step={0.05}
        onChange={(v) => setPid({ kp: v })}
      />
      <Slider
        id="ki"
        label={
          <>
            Integral K<sub>i</sub>
          </>
        }
        unit="1/s"
        value={pid.ki}
        min={0}
        max={4}
        step={0.01}
        onChange={(v) => setPid({ ki: v })}
      />
      <Slider
        id="kd"
        label={
          <>
            Derivative K<sub>d</sub>
          </>
        }
        unit="s"
        value={pid.kd}
        min={0}
        max={5}
        step={0.05}
        onChange={(v) => setPid({ kd: v })}
      />

      <LedToggle
        checked={pid.antiWindup}
        onChange={(v) => setPid({ antiWindup: v })}
        label="Anti-windup (back-calculation)"
      />

      <details className="well" style={{ padding: 0 }}>
        <summary
          style={{
            padding: '11px 14px',
            cursor: 'pointer',
            fontSize: 'var(--t-xs)',
            fontWeight: 600,
            letterSpacing: '.6px',
            textTransform: 'uppercase',
            color: 'var(--text-dim)',
            listStyle: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            minHeight: 44,
          }}
        >
          <ChevronIcon width={12} height={12} />
          Advanced
        </summary>
        <div style={{ padding: '0 14px 14px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="grid-2">
            <NumberField
              id="scan-time"
              label="Scan time"
              unit="s"
              step={0.05}
              value={pid.scanTime}
              onChange={(v) => setPid({ scanTime: v })}
            />
            <NumberField
              id="deriv-filter"
              label="Deriv filter τ"
              unit="s"
              step={0.05}
              value={pid.derivativeFilter}
              onChange={(v) => setPid({ derivativeFilter: v })}
            />
          </div>
          <div className="grid-2">
            <NumberField
              id="out-lo"
              label="Out min"
              unit="%"
              step={1}
              value={pid.outLow}
              onChange={(v) => setPid({ outLow: v })}
            />
            <NumberField
              id="out-hi"
              label="Out max"
              unit="%"
              step={1}
              value={pid.outHigh}
              onChange={(v) => setPid({ outHigh: v })}
            />
          </div>
        </div>
      </details>
    </Panel>
  );
}
