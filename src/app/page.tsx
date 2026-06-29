'use client';

import Link from 'next/link';
import { AppRoot, useTheme } from '@/components/ui/AppRoot';
import { ScenarioSelector } from '@/components/dashboard/ScenarioSelector';
import { SAFETY_DISCLAIMER } from '@/lib/report';
import { BrandMark, MoonIcon, PlayIcon, SunIcon, WarnIcon } from '@/components/ui/icons';

const FEATURES = [
  { title: 'Live PID Tuning', body: 'Adjust Kp, Ki, Kd in real time and watch P/I/D terms on a CRT-style strip chart.' },
  { title: 'Process Models', body: 'First/second order, FOPDT, SOPDT, integrating and inverse-response plants.' },
  { title: 'Disturbance & Noise', body: 'Inject load steps and pulses, add sensor noise, and observe actuator saturation.' },
  { title: 'Auto-Tuning Lab', body: 'Ziegler–Nichols, Cohen–Coon, IMC and Tyreus–Luyben recommendations.' },
  { title: 'Performance Metrics', body: 'Overshoot, rise/peak/settling time, steady-state error, IAE/ISE/ITAE, control effort.' },
  { title: 'Export & Report', body: 'Download the full run as JSON or CSV — PDF-ready report architecture.' },
];

function DashboardHeader() {
  const { theme, toggleTheme } = useTheme();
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
        <Link href="/simulator" className="btn btn--primary">
          <PlayIcon />
          Start Simulation
        </Link>
        <button
          className="btn btn--icon"
          onClick={toggleTheme}
          aria-label="Toggle light / dark theme"
          title="Toggle theme"
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
      </div>
    </header>
  );
}

export default function DashboardPage() {
  return (
    <AppRoot>
      <DashboardHeader />
      <div className="page-wrap">
        <section className="hero">
          <h1>Industrial Control System Simulator</h1>
          <p>
            Rekalibrasi Control Lab is an interactive process-control playground for education, PID
            tuning, control-system analysis, and instrumentation engineering training. Build a loop,
            tune it live, inject disturbances, and measure the response — a lightweight DCS/PLC-style
            training environment in your browser.
          </p>
          <div style={{ display: 'flex', gap: 'var(--s3)', flexWrap: 'wrap' }}>
            <Link href="/simulator" className="btn btn--go">
              <PlayIcon />
              Launch PID Live Tuning Simulator
            </Link>
          </div>
        </section>

        <span className="disclaimer" style={{ marginLeft: 0 }}>
          <WarnIcon />
          {SAFETY_DISCLAIMER}
        </span>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s4)' }}>
          <h2 className="section-title">Industrial Scenarios</h2>
          <ScenarioSelector />
        </section>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s4)' }}>
          <h2 className="section-title">Capabilities</h2>
          <div className="card-grid">
            {FEATURES.map((f) => (
              <div key={f.title} className="panel launch-card">
                <span className="lc-title">{f.title}</span>
                <span className="lc-sum">{f.body}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppRoot>
  );
}
