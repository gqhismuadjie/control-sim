import type { Config } from 'tailwindcss';

/**
 * Tailwind is configured to consume the CSS custom properties (design tokens)
 * defined in `globals.css`. This keeps the dark/light instrument themes in one
 * place while still allowing utility classes (e.g. `text-cyan`, `bg-panel`).
 */
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        panel: 'var(--panel)',
        'panel-2': 'var(--panel-2)',
        'panel-hi': 'var(--panel-hi)',
        well: 'var(--well)',
        'well-2': 'var(--well-2)',
        edge: 'var(--edge)',
        'edge-soft': 'var(--edge-soft)',
        text: 'var(--text)',
        'text-dim': 'var(--text-dim)',
        'text-faint': 'var(--text-faint)',
        'text-inv': 'var(--text-inv)',
        cyan: 'var(--cyan)',
        'cyan-dim': 'var(--cyan-dim)',
        amber: 'var(--amber)',
        'amber-dim': 'var(--amber-dim)',
        green: 'var(--green)',
        'green-dim': 'var(--green-dim)',
        red: 'var(--red)',
        'red-dim': 'var(--red-dim)',
        violet: 'var(--violet)',
      },
      fontFamily: {
        sans: ['var(--fs)'],
        mono: ['var(--fm)'],
      },
    },
  },
  plugins: [],
};

export default config;
