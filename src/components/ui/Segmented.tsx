interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  /** Use the amber accent for the active option (e.g. MAN/AUTO). */
  amber?: boolean;
  full?: boolean;
}

/** Accessible segmented control mirroring the comp's `.seg` widget. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  amber,
  full = true,
}: SegmentedProps<T>) {
  return (
    <div
      className={`seg${full ? ' seg--full' : ''}${amber ? ' seg--amber' : ''}`}
      role="group"
      aria-label={ariaLabel}
    >
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          className="seg-opt"
          aria-pressed={value === opt.value}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
