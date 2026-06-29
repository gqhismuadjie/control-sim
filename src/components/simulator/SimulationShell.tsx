'use client';

import { useEffect } from 'react';
import { useSimulationLoop } from '@/hooks/useSimulationLoop';
import { useSimStore } from '@/store/useSimStore';
import { AppHeader } from './AppHeader';
import { TransportBar } from './TransportBar';
import { PIDParameterPanel } from './PIDParameterPanel';
import { PlantParameterPanel } from './PlantParameterPanel';
import { MeasurementPanel } from './MeasurementPanel';
import { DisturbancePanel } from './DisturbancePanel';
import { LiveView } from './LiveView';
import { PerformanceMetricsCard } from './PerformanceMetricsCard';
import { AutoTuningPanel } from './AutoTuningPanel';
import { ExportPanel } from './ExportPanel';

interface SimulationShellProps {
  /** Optional scenario id to preload (from the dashboard quick-launch cards). */
  scenario?: string | null;
}

export function SimulationShell({ scenario }: SimulationShellProps) {
  useSimulationLoop();
  const loadScenario = useSimStore((s) => s.loadScenario);

  useEffect(() => {
    if (scenario) loadScenario(scenario);
  }, [scenario, loadScenario]);

  return (
    <>
      <AppHeader />
      <TransportBar />
      <main className="workspace">
        <div className="col col-config">
          <PIDParameterPanel />
          <PlantParameterPanel />
          <MeasurementPanel />
          <DisturbancePanel />
        </div>

        <LiveView />

        <div className="col col-analysis">
          <PerformanceMetricsCard />
          <AutoTuningPanel />
          <ExportPanel />
        </div>
      </main>
    </>
  );
}
