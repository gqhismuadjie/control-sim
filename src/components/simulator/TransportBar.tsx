'use client';

import { useSimStore } from '@/store/useSimStore';
import { Segmented } from '@/components/ui/Segmented';
import {
  CameraIcon,
  PauseIcon,
  PlayIcon,
  ResetIcon,
  StepIcon,
  WarnIcon,
} from '@/components/ui/icons';

const SPEEDS = [
  { value: '0.5', label: '0.5×' },
  { value: '1', label: '1×' },
  { value: '2', label: '2×' },
  { value: '5', label: '5×' },
];

const WINDOWS = [
  { value: '30', label: '30s' },
  { value: '60', label: '60s' },
  { value: '120', label: '2m' },
  { value: '300', label: '5m' },
];

export function TransportBar() {
  const running = useSimStore((s) => s.running);
  const speed = useSimStore((s) => s.speed);
  const windowSec = useSimStore((s) => s.windowSec);
  const toggleRun = useSimStore((s) => s.toggleRun);
  const step = useSimStore((s) => s.step);
  const reset = useSimStore((s) => s.reset);
  const snapshot = useSimStore((s) => s.snapshot);
  const setSpeed = useSimStore((s) => s.setSpeed);
  const setWindow = useSimStore((s) => s.setWindow);

  return (
    <div className="transport">
      <div className="tp-group">
        <button className="btn btn--go" onClick={toggleRun}>
          {running ? <PauseIcon /> : <PlayIcon />}
          {running ? 'Pause' : 'Start'}
        </button>
        <button className="btn" onClick={step} disabled={running}>
          <StepIcon />
          Step
        </button>
        <button className="btn" onClick={reset}>
          <ResetIcon />
          Reset
        </button>
        <button className="btn" onClick={snapshot}>
          <CameraIcon />
          Snapshot
        </button>
      </div>
      <span className="tp-div" />
      <div className="tp-group">
        <span className="tp-lab">Speed</span>
        <Segmented
          ariaLabel="Simulation speed"
          full={false}
          options={SPEEDS}
          value={String(speed)}
          onChange={(v) => setSpeed(parseFloat(v))}
        />
      </div>
      <div className="tp-group">
        <span className="tp-lab">Window</span>
        <Segmented
          ariaLabel="Time window"
          full={false}
          options={WINDOWS}
          value={String(windowSec)}
          onChange={(v) => setWindow(parseFloat(v))}
        />
      </div>
      <span className="disclaimer">
        <WarnIcon />
        Education only — not for live process control
      </span>
    </div>
  );
}
