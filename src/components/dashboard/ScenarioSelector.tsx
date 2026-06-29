'use client';

import Link from 'next/link';
import { SCENARIOS } from '@/lib/simulation/scenarios';

/** Grid of industrial-scenario quick-launch cards. */
export function ScenarioSelector() {
  return (
    <div className="card-grid">
      {SCENARIOS.map((s) => (
        <Link key={s.id} href={`/simulator?scenario=${s.id}`} className="panel launch-card">
          <span className="panel-tag" style={{ marginLeft: 0 }}>
            {s.tag}
          </span>
          <span className="lc-title">{s.title}</span>
          <span className="lc-sum">{s.summary}</span>
        </Link>
      ))}
    </div>
  );
}
