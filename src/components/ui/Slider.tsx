import type { ReactNode } from 'react';

interface SliderProps {
  id: string;
  label: ReactNode;
  value: number;
  min: number;
  max: number;
  step: number;
  decimals?: number;
  onChange: (value: number) => void;
  /** Optional unit shown after the value. */
  unit?: string;
}

/** Instrument knob slider with a live numeric readout. */
export function Slider({ id, label, value, min, max, step, decimals = 2, onChange, unit }: SliderProps) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div className="slider-row">
      <div className="slider-top">
        <label className="field-label" htmlFor={id}>
          {label}
          {unit && <span className="input-unit"> {unit}</span>}
        </label>
        <span className="slider-val mono">{value.toFixed(decimals)}</span>
      </div>
      <input
        id={id}
        type="range"
        className="knob"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ ['--fill' as string]: `${fill}%` }}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
    </div>
  );
}
