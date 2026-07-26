import { type Persona } from '../App';

interface Props {
  persona: Persona;
  setPersona: (p: Persona) => void;
  activeView: string;
  setView: (v: string) => void;
}

const NAV_TABS: { id: string; label: string; personas: Persona[] }[] = [
  { id: 'catalog', label: 'Catalog', personas: ['rep', 'distributor', 'solution-center'] },
  { id: 'rfq', label: 'RFQ-to-Quote', personas: ['rep'] },
  { id: 'channel', label: 'Channel Intelligence', personas: ['rep', 'solution-center'] },
  { id: 'account', label: 'Account', personas: ['rep', 'distributor', 'solution-center'] },
];

const PERSONA_CHIPS: { id: Persona; label: string; cls: string }[] = [
  { id: 'rep', label: 'Sales Rep', cls: 'active-rep' },
  { id: 'distributor', label: 'Distributor', cls: 'active-dist' },
  { id: 'solution-center', label: 'Solution Center', cls: 'active-sc' },
];

export function TopBar({ persona, setPersona, activeView, setView }: Props) {
  const visibleTabs = NAV_TABS.filter(t => t.personas.includes(persona));

  return (
    <div className="topbar">
      <div className="topbar-logo">
        SYNAPSE<span>·</span>
      </div>

      <div className="topbar-nav">
        {visibleTabs.map(tab => (
          <button
            key={tab.id}
            className={`nav-tab ${activeView === tab.id || (activeView === 'product' && tab.id === 'catalog') || (activeView === 'account360' && tab.id === 'channel') ? 'active' : ''}`}
            onClick={() => setView(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="topbar-right">
        {PERSONA_CHIPS.map(p => (
          <button
            key={p.id}
            className={`persona-chip ${persona === p.id ? p.cls : ''}`}
            onClick={() => { setPersona(p.id); setView('catalog'); }}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
