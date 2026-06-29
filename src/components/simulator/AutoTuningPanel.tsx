'use client';

import { useSimStore, TUNING_METHODS } from '@/store/useSimStore';
import { Panel } from '@/components/ui/Panel';
import { Segmented } from '@/components/ui/Segmented';
import { CheckIcon } from '@/components/ui/icons';
import type { TuningMethod } from '@/lib/simulation/types';

export function AutoTuningPanel() {
  const tuneMethod = useSimStore((s) => s.tuneMethod);
  const tunePreview = useSimStore((s) => s.tunePreview);
  const setTuneMethod = useSimStore((s) => s.setTuneMethod);
  const applyTuning = useSimStore((s) => s.applyTuning);

  return (
    <Panel title="Auto-Tuning Lab" tag="model-based">
      <div className="field">
        <span className="field-label">Method</span>
        <Segmented<TuningMethod>
          ariaLabel="Tuning method"
          options={TUNING_METHODS.map((m) => ({ value: m.value, label: m.short }))}
          value={tuneMethod}
          onChange={setTuneMethod}
        />
      </div>
      <div className="grid-3">
        <div className="metric-cell">
          <span className="mc-label">
            K<sub>p</sub>
          </span>
          <span className="mc-val">{tunePreview.kp.toFixed(2)}</span>
        </div>
        <div className="metric-cell">
          <span className="mc-label">
            K<sub>i</sub>
          </span>
          <span className="mc-val">{tunePreview.ki.toFixed(2)}</span>
        </div>
        <div className="metric-cell">
          <span className="mc-label">
            K<sub>d</sub>
          </span>
          <span className="mc-val">{tunePreview.kd.toFixed(2)}</span>
        </div>
      </div>
      <button className="btn btn--primary" style={{ width: '100%' }} onClick={applyTuning}>
        <CheckIcon />
        Apply to controller
      </button>
      <p style={{ fontSize: 'var(--t-2xs)', color: 'var(--text-faint)', lineHeight: 1.5 }}>
        {tunePreview.note}
      </p>
    </Panel>
  );
}
