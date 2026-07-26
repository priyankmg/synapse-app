import { useState } from 'react';
import './App.css';
import { TopBar } from './components/TopBar';
import { CatalogView } from './views/CatalogView';
import { ProductDetailView } from './views/ProductDetailView';
import { RFQView } from './views/RFQView';
import { ChannelIntelView } from './views/ChannelIntelView';
import { Account360View } from './views/Account360View';
import type { CanonicalProduct } from './weave/engine';
import type { AccountIntelligence } from './pulse/rfq';

export type Persona = 'rep' | 'distributor' | 'solution-center';
export type View = 'catalog' | 'product' | 'rfq' | 'channel' | 'account360';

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

  // Distributor & Solution Center can't access RFQ
  const restrictedView = (v: View): View => {
    if ((persona === 'distributor' || persona === 'solution-center') && v === 'rfq') return 'catalog';
    return v;
  };

  const activeView = restrictedView(view);

  return (
    <div className="app-shell">
      <TopBar
        persona={persona}
        setPersona={p => { setPersona(p); handleSetView('catalog'); }}
        activeView={activeView}
        setView={handleSetView}
      />
      <main className="main-content">
        {activeView === 'catalog' && (
          <CatalogView
            persona={persona}
            onSelectProduct={handleSelectProduct}
            schemaDrift={schemaDrift}
            setSchemaDrift={setSchemaDrift}
          />
        )}
        {activeView === 'product' && selectedProduct && (
          <ProductDetailView
            product={selectedProduct}
            persona={persona}
            onBack={() => setView('catalog')}
            onLaunchRFQ={() => setView('rfq')}
          />
        )}
        {activeView === 'rfq' && persona === 'rep' && (
          <RFQView />
        )}
        {activeView === 'channel' && (
          <ChannelIntelView onSelectAccount={handleSelectAccount} />
        )}
        {activeView === 'account360' && selectedAccount && (
          <Account360View
            account={selectedAccount}
            onBack={() => setView('channel')}
          />
        )}
        {activeView === 'rfq' && persona !== 'rep' && (
          <div className="page">
            <div className="page-header">
              <div className="page-tag">Access Restricted</div>
              <div className="page-title">RFQ Assistant</div>
              <div className="page-sub">
                The RFQ-to-Quote Assistant is only available to TE Sales Reps. Switch to the Sales Rep persona to use this feature.
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
