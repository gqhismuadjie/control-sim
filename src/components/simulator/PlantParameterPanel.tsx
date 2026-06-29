'use client';

import { useSimStore } from '@/store/useSimStore';
import { Panel } from '@/components/ui/Panel';
import { Select } from '@/components/ui/Select';
import { NumberField } from '@/components/ui/NumberField';
import { PLANT_MODELS } from '@/lib/simulation/plants';
import type { PlantModel } from '@/lib/simulation/types';

export function PlantParameterPanel() {
  const plant = useSimStore((s) => s.plant);
  const setPlant = useSimStore((s) => s.setPlant);

  return (
    <Panel title="Process Plant" tag="G(s)">
      <Select
        id="plant-model"
        label="Model"
        value={plant.model}
        options={PLANT_MODELS}
        onChange={(v) => setPlant({ model: v as PlantModel })}
      />
      <div className="grid-3">
        <NumberField id="plant-K" label="Gain K" step={0.05} value={plant.gain} onChange={(v) => setPlant({ gain: v })} />
        <NumberField
          id="plant-tau"
          label={<>τ</>}
          unit="s"
          step={0.5}
          value={plant.tau}
          onChange={(v) => setPlant({ tau: v })}
        />
        <NumberField
          id="plant-theta"
          label={<>θ</>}
          unit="s"
          step={0.1}
          value={plant.deadTime}
          onChange={(v) => setPlant({ deadTime: v })}
        />
      </div>
      <div className="grid-3">
        <NumberField
          id="plant-zeta"
          label={<>ζ</>}
          step={0.05}
          value={plant.zeta}
          onChange={(v) => setPlant({ zeta: v })}
        />
        <NumberField
          id="plant-wn"
          label={
            <>
              ω<sub>n</sub>
            </>
          }
          step={0.05}
          value={plant.omegaN}
          onChange={(v) => setPlant({ omegaN: v })}
        />
        <NumberField
          id="plant-ic"
          label="IC"
          step={1}
          value={plant.initialCondition}
          onChange={(v) => setPlant({ initialCondition: v })}
        />
      </div>
    </Panel>
  );
}
