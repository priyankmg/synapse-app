import { type Persona } from '../App';

interface Props {
  persona: Persona;
  setPersona: (p: Persona) => void;
  activeView: string;
  setView: (v: string) => void;
}

const PERSONAS: { id: Persona; label: string; color: string }[] = [
  { id: 'rep', label: 'Sales Rep', color: '' },
  { id: 'distributor', label: 'Distributor', color: 'cyan' },
  { id: 'solution-center', label: 'Solution Center', color: 'purple' },
];

const NAV_ITEMS: { id: string; label: string; views: string[] }[] = [
  { id: 'catalog', label: 'Weave Catalog', views: ['catalog', 'product'] },
  { id: 'rfq', label: 'RFQ Assistant', views: ['rfq'] },
  { id: 'channel', label: 'Channel Intel', views: ['channel', 'account360'] },
];

export function TopBar({ persona, setPersona, activeView, setView }: Props) {
  return (
    <div className="topbar">
      <div className="topbar-logo">
        SYNAPSE<span>·</span>
        <span style={{ fontSize: 11, fontFamily: 'IBM Plex Mono', fontWeight: 400, color: 'var(--muted-d)', marginLeft: 8, letterSpacing: '0.1em' }}>
          COMPASS DEMO
        </span>
      </div>

      <div className="topbar-nav">
        {NAV_ITEMS.map(item => (
          <button
            key={item.id}
            className={`nav-btn ${item.views.includes(activeView) ? 'active' : ''}`}
            onClick={() => setView(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="persona-selector">
        {PERSONAS.map(p => (
          <button
            key={p.id}
            className={`persona-btn ${persona === p.id ? `active ${p.color}` : ''}`}
            onClick={() => setPersona(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
