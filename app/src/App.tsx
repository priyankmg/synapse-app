import { useState } from 'react';
import './App.css';
import { TopBar } from './components/TopBar';
import { CatalogView } from './views/CatalogView';
import { ProductDetailView } from './views/ProductDetailView';
import { RFQView } from './views/RFQView';
import { ChannelIntelView } from './views/ChannelIntelView';
import { Account360View } from './views/Account360View';
import { AccountView } from './views/AccountView';
import type { CanonicalProduct } from './weave/engine';
import type { AccountIntelligence } from './pulse/rfq';

export type Persona = 'rep' | 'distributor' | 'solution-center';
export type View = 'catalog' | 'product' | 'rfq' | 'channel' | 'account360' | 'account';

export default function App() {
  const [persona, setPersona] = useState<Persona>('rep');
  const [view, setView] = useState<View>('catalog');
  const [selectedProduct, setSelectedProduct] = useState<CanonicalProduct | null>(null);
  const [selectedAccount, setSelectedAccount] = useState<AccountIntelligence | null>(null);
  const [schemaDrift, setSchemaDrift] = useState(false);

  const handleSetView = (v: string) => {
    setView(v as View);
    setSelectedProduct(null);
    setSelectedAccount(null);
  };

  const handleSelectProduct = (p: CanonicalProduct) => {
    setSelectedProduct(p);
    setView('product');
  };

  const handleSelectAccount = (acc: AccountIntelligence) => {
    setSelectedAccount(acc);
    setView('account360');
  };

  return (
    <div className="app-shell">
      <TopBar
        persona={persona}
        setPersona={p => { setPersona(p); handleSetView('catalog'); }}
        activeView={view}
        setView={handleSetView}
      />
      <main className="main-content">
        {view === 'catalog' && (
          <CatalogView
            persona={persona}
            onSelectProduct={handleSelectProduct}
            schemaDrift={schemaDrift}
            setSchemaDrift={setSchemaDrift}
          />
        )}
        {view === 'product' && selectedProduct && (
          <ProductDetailView
            product={selectedProduct}
            persona={persona}
            onBack={() => setView('catalog')}
            onLaunchRFQ={() => setView('rfq')}
          />
        )}
        {view === 'rfq' && persona === 'rep' && <RFQView />}
        {view === 'rfq' && persona !== 'rep' && (
          <div className="page">
            <div className="page-tag">Access Restricted</div>
            <h1 className="page-title">RFQ Assistant</h1>
            <p className="page-sub">RFQ-to-Quote is available to TE Sales Reps only. Switch persona to access.</p>
          </div>
        )}
        {view === 'channel' && <ChannelIntelView onSelectAccount={handleSelectAccount} />}
        {view === 'account360' && selectedAccount && (
          <Account360View account={selectedAccount} onBack={() => {
            // Go back to whichever view launched the account detail
            setView('channel');
          }} />
        )}
        {view === 'account' && (
          <AccountView persona={persona} onSelectAccount={handleSelectAccount} />
        )}
      </main>
    </div>
  );
}
