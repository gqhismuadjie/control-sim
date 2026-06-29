/** Inline SVG icons used across the app (stroke inherits currentColor). */
import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const stroke = (props: IconProps) => ({
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  ...props,
});

export const PlayIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
    <path d="M8 5v14l11-7z" />
  </svg>
);

export const PauseIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
    <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
  </svg>
);

export const StepIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
    <path d="M6 5v14l8-7zM16 5h2.4v14H16z" />
  </svg>
);

export const ResetIcon = (p: IconProps) => (
  <svg {...stroke(p)}>
    <path d="M4 4v6h6" />
    <path d="M4 10a8 8 0 1 1 1.6 5" />
  </svg>
);

export const CameraIcon = (p: IconProps) => (
  <svg {...stroke(p)}>
    <rect x="3" y="6" width="18" height="13" rx="2" />
    <circle cx="12" cy="12.5" r="3.3" />
    <path d="M8 6l1.5-2h5L16 6" />
  </svg>
);

export const SunIcon = (p: IconProps) => (
  <svg {...stroke(p)}>
    <circle cx="12" cy="12" r="4.5" />
    <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8" />
  </svg>
);

export const MoonIcon = (p: IconProps) => (
  <svg {...stroke(p)}>
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
  </svg>
);

export const WarnIcon = (p: IconProps) => (
  <svg {...stroke(p)}>
    <path d="M12 3l9 16H3z" />
    <path d="M12 10v4M12 17h.01" />
  </svg>
);

export const PulseIcon = (p: IconProps) => (
  <svg {...stroke(p)}>
    <path d="M3 12h4l2 7 4-14 2 7h6" />
  </svg>
);

export const ScopeIcon = (p: IconProps) => (
  <svg {...stroke(p)}>
    <path d="M3 12h3l2-5 4 10 2-7 2 4h5" />
  </svg>
);

export const DiagramIcon = (p: IconProps) => (
  <svg {...stroke(p)}>
    <rect x="2" y="9" width="6" height="6" rx="1" />
    <rect x="16" y="9" width="6" height="6" rx="1" />
    <path d="M8 12h8" />
  </svg>
);

export const FaceplateIcon = (p: IconProps) => (
  <svg {...stroke(p)}>
    <rect x="5" y="3" width="14" height="18" rx="2" />
    <path d="M9 7v10M15 7v10" />
  </svg>
);

export const CheckIcon = (p: IconProps) => (
  <svg {...stroke(p)}>
    <path d="M20 6L9 17l-5-5" />
  </svg>
);

export const DownloadIcon = (p: IconProps) => (
  <svg {...stroke(p)}>
    <path d="M12 3v12M8 11l4 4 4-4" />
    <path d="M5 19h14" />
  </svg>
);

export const InfoIcon = (p: IconProps) => (
  <svg {...stroke(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 16v-4M12 8h.01" />
  </svg>
);

export const PlusIcon = (p: IconProps) => (
  <svg {...stroke(p)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const MinusIcon = (p: IconProps) => (
  <svg {...stroke(p)}>
    <path d="M5 12h14" />
  </svg>
);

export const ChevronIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" {...p}>
    <path d="M9 6l6 6-6 6" />
  </svg>
);

export const BrandMark = (p: IconProps) => (
  <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" {...p}>
    <rect x="1" y="1" width="38" height="38" rx="9" fill="var(--panel-2)" stroke="var(--edge)" />
    <circle cx="20" cy="20" r="12.5" fill="none" stroke="var(--cyan)" strokeWidth="2" />
    <path
      d="M20 7.5 A12.5 12.5 0 0 1 32.5 20"
      fill="none"
      stroke="var(--green)"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <circle cx="20" cy="20" r="3.2" fill="var(--amber)" />
    <path d="M32.5 20 l3 -2.4 v4.8 z" fill="var(--cyan)" />
  </svg>
);
