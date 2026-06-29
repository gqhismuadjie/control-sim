import type { ReactNode } from 'react';

interface LedToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: ReactNode;
}

/** LED switch styled toggle (used for anti-windup, etc.). */
export function LedToggle({ checked, onChange, label }: LedToggleProps) {
  return (
    <div
      className="led-toggle"
      role="switch"
      aria-checked={checked}
      tabIndex={0}
      onClick={() => onChange(!checked)}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          onChange(!checked);
        }
      }}
    >
      <span className="led-track">
        <span className="led-knob" />
      </span>
      <span className="lt-label">{label}</span>
    </div>
  );
}
