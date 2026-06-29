'use client';

import { useMemo, useState } from 'react';
import { useSimStore } from '@/store/useSimStore';
import { PlusIcon, MinusIcon } from '@/components/ui/icons';

interface Block {
  id: string;
  kind: string;
  title: string;
  sub: string;
  // geometry (filled during layout)
  x?: number;
  y?: number;
  w?: number;
  h?: number;
}

const CORE = ['summer', 'controller', 'valve', 'process', 'sensor'];

const ADD_META: Record<string, { title: string; sub: string }> = {
  summer: { title: 'Σ', sub: 'sum' },
  feedforward: { title: 'FF', sub: 'FY-101' },
  cascade: { title: 'Inner PID', sub: 'PIC-102' },
  filter: { title: 'Filter', sub: 'FY-110' },
};

const W = 760;

export function PIDDiagram() {
  const live = useSimStore((s) => s.live);
  const pid = useSimStore((s) => s.pid);
  const plant = useSimStore((s) => s.plant);
  const measurement = useSimStore((s) => s.measurement);

  const [chain, setChain] = useState<Block[]>([
    { id: 'summer', kind: 'summer', title: 'Σ', sub: 'error' },
    { id: 'controller', kind: 'controller', title: 'PID', sub: 'PIC-101' },
    { id: 'valve', kind: 'valve', title: 'Valve', sub: 'FCV-101' },
    { id: 'process', kind: 'process', title: 'Process', sub: 'G(s)' },
  ]);
  const [seq, setSeq] = useState(0);
  const [selected, setSelected] = useState('process');

  const sensor: Block = { id: 'sensor', kind: 'sensor', title: 'Sensor', sub: 'TT-101' };

  const layout = useMemo(() => {
    const padX = 26;
    const n = chain.length;
    const slot = (W - 2 * padX) / n;
    const positioned = chain.map((b, i) => {
      const w = Math.min(116, slot - 20);
      return { ...b, w, h: 58, x: padX + slot * i + (slot - w) / 2, y: 60 };
    });
    const sen = { ...sensor, w: 116, h: 54, x: W / 2 - 58, y: 190 };
    return { positioned, sen };
  }, [chain]); // eslint-disable-line react-hooks/exhaustive-deps

  const liveValues: Record<string, string> = {
    out: `${live ? live.outputPercent.toFixed(1) : '0.0'} %`,
    valveMa: `${live ? live.valveMilliAmps.toFixed(1) : '4.0'} mA`,
    err: `${live && live.errorPercent >= 0 ? '+' : ''}${live ? live.errorPercent.toFixed(1) : '0.0'} %`,
    pvEu: `${live ? live.pvEu.toFixed(1) : '0.0'} ${measurement.engineeringUnit}`,
    pvMa: `${live ? live.pvMilliAmps.toFixed(2) : '4.00'} mA`,
  };

  const { positioned, sen } = layout;
  const fwd = positioned;
  const su = fwd[0];
  const pr = fwd[fwd.length - 1];
  const fbY = (sen.y ?? 0) + (sen.h ?? 0) / 2;

  // Forward wires + their live labels.
  const wires: { d: string; label?: { x: number; y: number; text: string; cls?: string } }[] = [];
  const labelFor = (kind: string) =>
    kind === 'summer' ? liveValues.err : kind === 'controller' ? liveValues.out : kind === 'valve' ? liveValues.valveMa : liveValues.out;
  for (let i = 0; i < fwd.length - 1; i++) {
    const a = fwd[i];
    const b = fwd[i + 1];
    const ay = (a.y ?? 0) + (a.h ?? 0) / 2;
    const ax = (a.x ?? 0) + (a.w ?? 0);
    const bx = b.x ?? 0;
    const by = (b.y ?? 0) + (b.h ?? 0) / 2;
    const mx = (ax + bx) / 2;
    wires.push({
      d: `M${ax} ${ay} H${mx} V${by} H${bx}`,
      label: { x: mx, y: Math.min(ay, by) - 9, text: labelFor(a.kind), cls: a.kind === 'valve' ? 'sp' : '' },
    });
  }
  // SP into summer.
  wires.push({
    d: `M${(su.x ?? 0) + (su.w ?? 0) / 2} 12 V${su.y ?? 0}`,
    label: { x: (su.x ?? 0) + (su.w ?? 0) / 2, y: 24, text: `SP ${pid.setpoint.toFixed(1)}`, cls: 'sp' },
  });
  // Process → sensor (EU).
  wires.push({
    d: `M${(pr.x ?? 0) + (pr.w ?? 0) / 2} ${(pr.y ?? 0) + (pr.h ?? 0)} V${fbY} H${(sen.x ?? 0) + (sen.w ?? 0)}`,
    label: { x: ((pr.x ?? 0) + (pr.w ?? 0) / 2 + (sen.x ?? 0) + (sen.w ?? 0)) / 2, y: fbY - 9, text: liveValues.pvEu, cls: 'eu' },
  });
  // Sensor → summer (mA).
  wires.push({
    d: `M${sen.x ?? 0} ${fbY} H${(su.x ?? 0) + (su.w ?? 0) / 2} V${(su.y ?? 0) + (su.h ?? 0)}`,
    label: { x: ((sen.x ?? 0) + (su.x ?? 0) + (su.w ?? 0) / 2) / 2, y: fbY - 9, text: liveValues.pvMa },
  });

  const allBlocks = [...positioned, sen];

  const addBlock = (kind: string) => {
    const m = ADD_META[kind] ?? { title: kind, sub: '' };
    const id = `${kind}-${seq + 1}`;
    setSeq((s) => s + 1);
    setChain((prev) => {
      const next = [...prev];
      next.splice(next.length - 1, 0, { id, kind, title: m.title, sub: m.sub });
      return next;
    });
    setSelected(id);
  };

  const removeBlock = () => {
    if (CORE.includes(selected)) return;
    setChain((prev) => prev.filter((b) => b.id !== selected));
    setSelected('process');
  };

  const inspectRows = buildInspect(selected, allBlocks, { pid, plant, live, measurement, liveValues });

  return (
    <>
      <div className="pid-toolbar">
        <span className="pid-tb-lab">Build loop</span>
        {(['summer', 'feedforward', 'cascade', 'filter'] as const).map((k) => (
          <button key={k} className="btn btn--sm" onClick={() => addBlock(k)}>
            <PlusIcon />
            {ADD_META[k].title === 'Σ' ? 'Summer' : k === 'cascade' ? 'Cascade ctrl' : k === 'feedforward' ? 'Feedforward' : 'Filter'}
          </button>
        ))}
        <button className="btn btn--sm" style={{ marginLeft: 'auto' }} onClick={removeBlock}>
          <MinusIcon />
          Remove selected
        </button>
      </div>
      <div className="pid-stage">
        <svg viewBox="0 0 760 272" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Loop block diagram">
          {wires.map((w, i) => (
            <g key={i}>
              <path className="wire" d={w.d} />
              <path className="wire-live" d={w.d} />
              {w.label && (
                <text className={`wire-lbl${w.label.cls ? ` ${w.label.cls}` : ''}`} x={w.label.x} y={w.label.y} textAnchor="middle">
                  {w.label.text}
                </text>
              )}
            </g>
          ))}
          {allBlocks.map((b) => (
            <g
              key={b.id}
              className={`blk${b.id === selected ? ' is-sel' : ''}`}
              tabIndex={0}
              role="button"
              aria-label={`${b.title} block, inspect`}
              onClick={() => setSelected(b.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelected(b.id);
                }
              }}
            >
              <rect className="blk-body" x={b.x} y={b.y} width={b.w} height={b.h} rx={8} />
              <text className="blk-title" x={(b.x ?? 0) + (b.w ?? 0) / 2} y={(b.y ?? 0) + (b.h ?? 0) / 2 - 1} textAnchor="middle">
                {b.title}
              </text>
              <text className="blk-sub" x={(b.x ?? 0) + (b.w ?? 0) / 2} y={(b.y ?? 0) + (b.h ?? 0) / 2 + 15} textAnchor="middle">
                {b.sub}
              </text>
            </g>
          ))}
        </svg>
        <div className="pid-inspect">
          <div className="pi-t">{inspectRows.title}</div>
          {inspectRows.rows.map((r, i) => (
            <div className="pi-row" key={i}>
              <span>{r[0]}</span>
              <b>{r[1]}</b>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function buildInspect(
  selected: string,
  blocks: Block[],
  ctx: {
    pid: ReturnType<typeof useSimStore.getState>['pid'];
    plant: ReturnType<typeof useSimStore.getState>['plant'];
    live: ReturnType<typeof useSimStore.getState>['live'];
    measurement: ReturnType<typeof useSimStore.getState>['measurement'];
    liveValues: Record<string, string>;
  },
): { title: string; rows: [string, string][] } {
  const b = blocks.find((x) => x.id === selected) ?? blocks[blocks.length - 1];
  const { pid, plant, liveValues } = ctx;
  let rows: [string, string][];
  switch (b.kind) {
    case 'summer':
      rows = [['Inputs', 'SP, −PV'], ['Error', liveValues.err], ['Output', 'to next']];
      break;
    case 'controller':
      rows = [['Algorithm', pid.algorithm], ['Mode', pid.mode], ['Output', liveValues.out]];
      break;
    case 'valve':
      rows = [['Char.', 'Equal %'], ['Travel', `${ctx.live ? ctx.live.valvePercent.toFixed(1) : '0.0'} %`], ['Signal', liveValues.valveMa]];
      break;
    case 'process':
      rows = [
        ['Model', plant.model.toUpperCase()],
        ['PV', liveValues.pvEu],
        ['K / τ / θ', `${plant.gain} / ${plant.tau} / ${plant.deadTime}`],
      ];
      break;
    case 'sensor':
      rows = [['Type', 'RTD'], ['Lag τ', `${ctx.measurement.sensorLag} s`], ['Output', liveValues.pvMa]];
      break;
    case 'feedforward':
      rows = [['Type', 'Feedforward'], ['Measured', 'load'], ['Output', 'bias %']];
      break;
    case 'cascade':
      rows = [['Loop', 'Inner / slave'], ['Mode', 'CAS'], ['Output', 'to valve']];
      break;
    case 'filter':
      rows = [['Type', 'Low-pass'], ['τ', '2.0 s'], ['Output', 'filtered']];
      break;
    default:
      rows = [['Type', b.title], ['—', '—'], ['Output', '—']];
  }
  return { title: `${b.title} — ${b.sub}`, rows };
}
