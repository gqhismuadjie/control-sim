'use client';

import { useEffect, useState } from 'react';
import { AppRoot } from '@/components/ui/AppRoot';
import { SimulationShell } from '@/components/simulator/SimulationShell';

/**
 * PID Live Tuning Simulator page.
 *
 * The optional `?scenario=<id>` query parameter (set by the dashboard
 * quick-launch cards) preloads an industrial scenario. We read it from
 * `window.location` rather than `useSearchParams` to avoid the Suspense
 * requirement under static export.
 */
export default function SimulatorPage() {
  const [scenario, setScenario] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setScenario(params.get('scenario'));
  }, []);

  return (
    <AppRoot>
      <SimulationShell scenario={scenario} />
    </AppRoot>
  );
}
