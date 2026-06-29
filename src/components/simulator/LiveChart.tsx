'use client';

import { useEffect, useRef } from 'react';
import { getRunner } from '@/lib/runner';
import { useSimStore } from '@/store/useSimStore';
import type { SimulationPoint } from '@/lib/simulation/types';

/**
 * Real-time strip chart rendered on a canvas (CRT-style scope). It runs its own
 * animation frame loop and reads the runner's display buffer directly, so it
 * never depends on React re-renders for smooth 60 fps drawing.
 */
export function LiveChart() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const euUnit = useSimStore((s) => s.measurement.engineeringUnit);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;

    const css = (name: string) => getComputedStyle(canvas).getPropertyValue(name).trim();

    const draw = () => {
      const runner = getRunner();
      const buf = runner.getDisplayBuffer();
      const ghost = runner.getGhost();
      const { windowSec, traces, measurement } = useSimStore.getState();
      const lrv = measurement.lrv;
      const urv = measurement.urv;
      const simTime = runner.getState().time;

      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = Math.max(300, rect.width);
      const H = Math.max(160, rect.height);
      if (canvas.width !== Math.round(W * dpr)) {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const padL = 46;
      const padR = 46;
      const padT = 14;
      const padB = 22;
      const x0 = padL;
      const x1 = W - padR;
      const y0 = padT;
      const y1 = H - padB;

      const grid = css('--grid');
      const gridS = css('--grid-strong');

      // grid
      ctx.lineWidth = 1;
      ctx.strokeStyle = grid;
      for (let i = 0; i <= 8; i++) {
        const x = x0 + ((x1 - x0) * i) / 8;
        ctx.beginPath();
        ctx.moveTo(x, y0);
        ctx.lineTo(x, y1);
        ctx.stroke();
      }
      for (let i = 0; i <= 5; i++) {
        const y = y0 + ((y1 - y0) * i) / 5;
        ctx.beginPath();
        ctx.moveTo(x0, y);
        ctx.lineTo(x1, y);
        ctx.stroke();
      }
      ctx.strokeStyle = gridS;
      ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);

      // axis ticks
      ctx.font = '10px IBM Plex Mono, monospace';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'right';
      for (let i = 1; i <= 5; i++) {
        const y = y0 + ((y1 - y0) * i) / 5;
        const v = urv - ((urv - lrv) * i) / 5;
        ctx.fillStyle = css('--green');
        ctx.fillText(v.toFixed(0), x0 - 5, y);
      }
      ctx.textAlign = 'left';
      for (let i = 1; i <= 5; i++) {
        const y = y0 + ((y1 - y0) * i) / 5;
        const v = 100 - (100 * i) / 5;
        ctx.fillStyle = css('--cyan');
        ctx.fillText(v.toFixed(0), x1 + 5, y);
      }

      // mapping
      const tEnd = Math.max(windowSec, simTime);
      const tStart = tEnd - windowSec;
      const X = (t: number) => x0 + ((t - tStart) / windowSec) * (x1 - x0);
      const Yeu = (v: number) => y1 - ((v - lrv) / Math.max(1, urv - lrv)) * (y1 - y0);
      const Ymv = (v: number) => y1 - (v / 100) * (y1 - y0);
      const glow = !reduced;

      let prevY = 0;
      const line = (
        pts: { t: number; v: number }[],
        color: string,
        w: number,
        mapY: (v: number) => number,
        stair: boolean,
      ) => {
        if (!pts.length) return;
        ctx.strokeStyle = color;
        ctx.lineWidth = w;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.shadowColor = glow ? color : 'transparent';
        ctx.shadowBlur = glow ? 6 : 0;
        ctx.beginPath();
        pts.forEach((p, i) => {
          const x = X(p.t);
          const y = mapY(p.v);
          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            if (stair) ctx.lineTo(x, prevY);
            ctx.lineTo(x, y);
          }
          prevY = y;
        });
        ctx.stroke();
        ctx.shadowBlur = 0;
      };

      // ghost (frozen PV snapshot)
      if (ghost && ghost.length) {
        ctx.globalAlpha = 0.32;
        ctx.setLineDash([3, 3]);
        const offset = ghost[ghost.length - 1].t - simTime;
        line(
          ghost.map((p) => ({ t: p.t - offset, v: p.pv })),
          css('--green'),
          1.5,
          Yeu,
          false,
        );
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      }

      if (traces.err)
        line(
          buf.map((p: SimulationPoint) => ({ t: p.time, v: lrv + (urv - lrv) * (0.5 + p.error / 200) })),
          css('--violet'),
          1.3,
          Yeu,
          false,
        );
      if (traces.sp)
        line(buf.map((p) => ({ t: p.time, v: p.setpoint })), css('--amber'), 1.8, Yeu, true);
      if (traces.mv)
        line(buf.map((p) => ({ t: p.time, v: p.controllerOutput })), css('--cyan'), 1.6, Ymv, true);
      if (traces.pv)
        line(buf.map((p) => ({ t: p.time, v: p.processVariable })), css('--green'), 2.1, Yeu, false);

      // time labels
      ctx.fillStyle = css('--text-faint');
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      for (let i = 0; i <= 4; i++) {
        const x = x0 + ((x1 - x0) * i) / 4;
        const t = tStart + (windowSec * i) / 4;
        ctx.fillText('-' + (tEnd - t).toFixed(0) + 's', x, y1 + 5);
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="scope-stage">
      <canvas ref={canvasRef} width={900} height={460} />
      <span className="axis-label left">EU {euUnit}</span>
      <span className="axis-label right">MV %</span>
      <div className="crt-scan" />
    </div>
  );
}
