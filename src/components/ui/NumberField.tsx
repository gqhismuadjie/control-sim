import type { ReactNode } from 'react';

interface NumberFieldProps {
  id: string;
  label: ReactNode;
  value: number;
  step?: number;
  unit?: ReactNode;
  onChange: (value: number) => void;
}

/**
 * Numeric input with an inline unit. Keeps the raw text while editing so partial
 * values (e.g. "-", "1.") don't snap, committing the parsed number on change.
 */
export function NumberField({ id, label, value, step = 1, unit, onChange }: NumberFieldProps) {
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <div className="field-row">
        <input
          id={id}
          className="input"
          type="number"
          value={Number.isFinite(value) ? value : ''}
          step={step}
          onChange={(e) => {
            const v = parseFloat(e.target.value);
            if (!Number.isNaN(v)) onChange(v);
          }}
        />
        {unit && <span className="input-unit">{unit}</span>}
      </div>
    </div>
  );
}
