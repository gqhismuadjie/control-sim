'use client';

import { useSimStore } from '@/store/useSimStore';
import { getRunner } from '@/lib/runner';
import { Panel } from '@/components/ui/Panel';
import { buildReport, downloadFile, historyToCsv, reportToJson } from '@/lib/report';
import { DownloadIcon, InfoIcon } from '@/components/ui/icons';

export function ExportPanel() {
  const engineConfig = useSimStore((s) => s.engineConfig);

  const onExport = (kind: 'json' | 'csv') => {
    const history = getRunner().getHistory();
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    if (kind === 'json') {
      const report = buildReport(engineConfig(), history, new Date().toISOString());
      downloadFile(`rekalibrasi-report-${stamp}.json`, reportToJson(report), 'application/json');
    } else {
      downloadFile(`rekalibrasi-history-${stamp}.csv`, historyToCsv(history), 'text/csv');
    }
  };

  return (
    <Panel title="Export & Learn">
      <div className="grid-2">
        <button className="btn btn--sm" onClick={() => onExport('json')}>
          <DownloadIcon />
          JSON
        </button>
        <button className="btn btn--sm" onClick={() => onExport('csv')}>
          <DownloadIcon />
          CSV
        </button>
      </div>
      <div className="well" style={{ padding: '13px 15px', display: 'flex', gap: 11, alignItems: 'flex-start' }}>
        <InfoIcon width={20} height={20} style={{ flex: 'none', marginTop: 2, color: 'var(--cyan)' }} />
        <div>
          <div className="subhead" style={{ color: 'var(--cyan)', marginBottom: 4 }}>
            Learning hint
          </div>
          <LearningHint />
        </div>
      </div>
    </Panel>
  );
}

/** Context-aware tuning hint derived from current metrics. */
function LearningHint() {
  const metrics = useSimStore((s) => s.metrics);
  const ki = useSimStore((s) => s.pid.ki);
  const antiWindup = useSimStore((s) => s.pid.antiWindup);

  let hint =
    'Adjust Kp, Ki and Kd and watch the P/I/D readout. Start with proportional action, add integral to remove steady-state error, then a little derivative to damp overshoot.';

  if (metrics) {
    if (metrics.overshoot > 20) {
      hint = `Overshoot is high (${metrics.overshoot.toFixed(0)}%). Integral action may be winding up during the dead time θ. Try lowering Ki${
        antiWindup ? '' : ' or enabling anti-windup'
      }, or add a little Kd.`;
    } else if (metrics.steadyStateError > 2 && ki < 0.05) {
      hint =
        'A persistent steady-state error remains. Add integral action (increase Ki) to drive the error to zero.';
    } else if (metrics.settlingTime !== null && metrics.settlingTime > 40) {
      hint =
        'The loop is sluggish — settling is slow. Increase Kp for a faster response, watching that overshoot stays acceptable.';
    } else if (metrics.overshoot < 10 && metrics.steadyStateError < 1) {
      hint = 'Nicely tuned — low overshoot and small steady-state error. Try injecting a disturbance to test rejection.';
    }
  }

  return <p style={{ fontSize: 'var(--t-sm)', color: 'var(--text-dim)', lineHeight: 1.5 }}>{hint}</p>;
}
