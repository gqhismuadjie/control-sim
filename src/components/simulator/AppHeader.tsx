'use client';

import Link from 'next/link';
import { useSimStore } from '@/store/useSimStore';
import { useTheme } from '@/components/ui/AppRoot';
import { BrandMark, MoonIcon, SunIcon } from '@/components/ui/icons';

function formatClock(t: number): string {
  const hh = String(Math.floor(t / 3600)).padStart(2, '0');
  const mm = String(Math.floor(t / 60) % 60).padStart(2, '0');
  const ss = String(Math.floor(t) % 60).padStart(2, '0');
  const tenths = Math.floor((t % 1) * 10);
  return `${hh}:${mm}:${ss}.${tenths}`;
}

const LAMP_STATE: Record<string, string> = {
  READY: 'ready',
  RUNNING: 'running',
  PAUSED: 'paused',
  MANUAL: 'manual',
  SATURATED: 'saturated',
};

export function AppHeader() {
  const status = useSimStore((s) => s.status);
  const simTime = useSimStore((s) => s.simTime);
  const { theme, toggleTheme } = useTheme();
  const pulse = status === 'RUNNING' || status === 'SATURATED';

  return (
    <header className="app-header">
      <Link href="/" className="brand">
        <BrandMark className="brand-mark" />
        <span className="brand-text">
          <span className="brand-name">Rekalibrasi</span>
          <span className="brand-sub">Control&middot;Lab</span>
        </span>
      </Link>
      <div className="header-mid">
        <span
          className={`lamp${pulse ? ' is-pulse' : ''}`}
          data-state={LAMP_STATE[status]}
          role="status"
          aria-live="polite"
        >
          <span className="lamp-dot" />
          <span className="lamp-txt">{status}</span>
        </span>
        <div className="sim-clock">
          <span className="sc-t mono">{formatClock(simTime)}</span>
          <span className="sc-l">sim&nbsp;time</span>
        </div>
        <button
          className="btn btn--icon"
          onClick={toggleTheme}
          aria-label="Toggle light / dark instrument theme"
          title="Toggle theme"
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
      </div>
    </header>
  );
}
