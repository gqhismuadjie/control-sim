'use client';

import { useSimStore, type LiveView as LiveViewKind } from '@/store/useSimStore';
import { Panel } from '@/components/ui/Panel';
import { ScopeView } from './ScopeView';
import { PIDDiagram } from './PIDDiagram';
import { Faceplate } from './Faceplate';
import { LiveBus } from './LiveBus';
import { DiagramIcon, FaceplateIcon, ScopeIcon } from '@/components/ui/icons';

const TABS: { key: LiveViewKind; label: string; icon: typeof ScopeIcon }[] = [
  { key: 'scope', label: 'Strip Chart', icon: ScopeIcon },
  { key: 'pid', label: 'P&ID', icon: DiagramIcon },
  { key: 'face', label: 'Faceplate', icon: FaceplateIcon },
];

export function LiveView() {
  const view = useSimStore((s) => s.view);
  const setView = useSimStore((s) => s.setView);

  return (
    <div className="col col-live">
      <div className="viewtabs" role="tablist" aria-label="Live view">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              className="viewtab"
              role="tab"
              aria-selected={view === t.key}
              onClick={() => setView(t.key)}
            >
              <Icon />
              {t.label}
            </button>
          );
        })}
      </div>

      <Panel className="live-main" flush>
        <div className={`view${view === 'scope' ? ' is-active' : ''}`} role="tabpanel">
          {view === 'scope' && <ScopeView />}
        </div>
        <div className={`view${view === 'pid' ? ' is-active' : ''}`} role="tabpanel">
          {view === 'pid' && <PIDDiagram />}
        </div>
        <div className={`view${view === 'face' ? ' is-active' : ''}`} role="tabpanel">
          {view === 'face' && <Faceplate />}
        </div>
      </Panel>

      <LiveBus />
    </div>
  );
}
