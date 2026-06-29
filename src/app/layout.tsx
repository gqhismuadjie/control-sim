import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Rekalibrasi Control Lab — Industrial Control Simulator',
  description:
    'Interactive industrial process-control simulation platform for education, PID tuning, control-system analysis, and instrumentation engineering training.',
  applicationName: 'Rekalibrasi Control Lab',
  authors: [{ name: 'Rekalibrasi Control Lab' }],
  keywords: [
    'PID',
    'control systems',
    'process control',
    'instrumentation',
    'FOPDT',
    'auto-tuning',
    'simulation',
  ],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0b0e11',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
