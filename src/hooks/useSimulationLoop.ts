'use client';

/**
 * Binds the {@link getRunner} singleton to the Zustand store and starts the
 * real-time loop. Mount this once, near the top of the simulator page.
 */

import { useEffect } from 'react';
import { getRunner } from '@/lib/runner';
import { useSimStore } from '@/store/useSimStore';

export function useSimulationLoop(): void {
  useEffect(() => {
    const runner = getRunner();
    runner.bind({
      getConfig: () => useSimStore.getState().engineConfig(),
      getWindowSec: () => useSimStore.getState().windowSec,
      getSpeed: () => useSimStore.getState().speed,
      publish: (snap) => useSimStore.getState()._publish(snap),
    });
    // Seed the buffers and start the animation loop.
    runner.reset();
    runner.startLoop();
    return () => runner.stopLoop();
  }, []);
}
