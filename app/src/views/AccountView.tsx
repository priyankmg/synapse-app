import { useMemo } from 'react';
import { accounts, orders } from '../data/mockData';
import { type Persona } from '../App';
import { buildChannelIntelligence, type AccountIntelligence } from '../pulse/rfq';

interface Props {
  persona: Persona;
  onSelectAccount: (acc: AccountIntelligence) => void;
}

// Map persona to a "logged-in" rep or context
const PERSONA_REP: Record<string, { name: string; role: string; rep_id: string }> = {
  rep: { name: 'J. Chen', role: 'TE Sales Representative — Americas Channel', rep_id: 'Sarah Chen' },
  distributor: { name: 'Arrow Electronics', role: 'Franchised Distributor — Americas (ACC-001)', rep_id: '' },
  'solution-center': { name: 'Solution Center', role: 'Customer Care & Account Support', rep_id: '' },
};

export function AccountView({ persona, onSelectAccount }: Props) {
  const intelligence = useMemo(() => buildChannelIntelligence(), []);

  if (persona === 'distributor') {
    // Distributor sees their own account + their orders
    const myAccount = accounts.find(a => a.account_id === 'ACC-001')!;
    const myOrders = orders.filter(o => o.account_id === 'ACC-001')
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    const STATUS_COLOR: Record<string, string> = {
      won: '#0A7A77', fulfilled: '#2A7A48', lost: 'var(--accent-dim)', quoted: '#6B3FA0',
    };

    return (
      <div className="page fade-in">
        <div style={{ marginBottom: 28 }}>
          <div className="page-tag">Identity & Account API</div>
          <h1 className="page-title">My Account</h1>
        </div>

        <div className="rep-card" style={{ marginBottom: 28 }}>
          <div className="rep-name">{myAccount.name}</div>
          <div className="rep-role">{myAccount.channel_type} · {myAccount.region} · {myAccount.tier} Tier</div>
        </div>

        <div className="section-title">Order History</div>
        <div style={{ background: 'var(--white)', border: '1px solid var(--line-l)', borderRadius: 8, overflow: 'hidden' }}>
          {myOrders.length === 0 ? (
            <div className="empty-state">No orders on record.</div>
          ) : myOrders.map(order => (
            <div key={order.order_id} style={{ padding: '16px 20px', borderBottom: '1px solid var(--line-l)', display: 'flex', alignItems: 'center', gap: 20 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 12, color: '#0A7A77', marginBottom: 2 }}>{order.order_id}</div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{order.sku_ids.join(', ')}</div>
                <div className="mono-xs" style={{ color: 'var(--muted-l)', marginTop: 2 }}>
                  {order.quantity.toLocaleString()} units · {new Date(order.created_at).toLocaleDateString()}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'Space Grotesk', fontSize: 16, fontWeight: 700 }}>
                  ${(order.quoted_price * order.quantity).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </div>
                <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 11, color: STATUS_COLOR[order.status], textTransform: 'uppercase', marginTop: 2 }}>
                  {order.status}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (persona === 'solution-center') {
    // Solution Center sees all accounts + quick search
    return (
      <div className="page fade-in">
        <div style={{ marginBottom: 28 }}>
          <div className="page-tag">Identity & Account API</div>
          <h1 className="page-title">Account Lookup</h1>
          <p className="page-sub">Search any account for unified view — no system switching.</p>
        </div>

        <div className="accounts-list">
          {accounts.map(acc => {
            const intel = intelligence.find(i => i.account_id === acc.account_id);
            return (
              <div
                key={acc.account_id}
                className="account-list-row"
                onClick={() => intel && onSelectAccount(intel)}
              >
                <div>
                  <div className="acct-list-name">{acc.name}</div>
                  <div className="acct-list-meta">{acc.account_id} · {acc.channel_type} · {acc.region}</div>
                </div>
                <div className="flex-row" style={{ gap: 8 }}>
                  {intel?.at_risk && <span className="badge badge-orange">At Risk</span>}
                  <span className={`badge ${acc.tier === 'Platinum' ? 'badge-purple' : acc.tier === 'Gold' ? 'badge-yellow' : 'badge-cyan'}`}>
                    {acc.tier}
                  </span>
                  <span style={{ color: 'var(--muted-l)', fontSize: 18 }}>›</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Sales Rep — identity card + their accounts
  const repCtx = PERSONA_REP[persona];
  const myAccounts = accounts.filter(a => a.primary_rep === repCtx.rep_id || ['ACC-001', 'ACC-002', 'ACC-004'].includes(a.account_id));

  const repStats = useMemo(() => {
    const repOrders = orders.filter(o => myAccounts.some(a => a.account_id === o.account_id));
    const won = repOrders.filter(o => o.status === 'won' || o.status === 'fulfilled').length;
    const winRate = repOrders.length > 0 ? Math.round(won / repOrders.length * 100) : 0;
    const revenue = repOrders.filter(o => o.status === 'won' || o.status === 'fulfilled')
      .reduce((s, o) => s + o.quoted_price * o.quantity, 0);
    return { totalOrders: repOrders.length, winRate, revenue };
  }, [myAccounts]);

  return (
    <div className="page fade-in">
      <div style={{ marginBottom: 28 }}>
        <div className="page-tag">Identity & Account API</div>
        <h1 className="page-title">Account</h1>
      </div>

      {/* Rep identity card */}
      <div className="rep-card">
        <div className="rep-name">{repCtx.name}</div>
        <div className="rep-role">Primary rep for {myAccounts.length} account{myAccounts.length > 1 ? 's' : ''}</div>
      </div>

      {/* Rep stats */}
      <div className="stat-strip" style={{ gridTemplateColumns: 'repeat(3,1fr)', marginBottom: 28 }}>
        <div className="stat-cell">
          <div className="stat-num">{myAccounts.length}</div>
          <div className="stat-lbl">Accounts</div>
        </div>
        <div className="stat-cell">
          <div className="stat-num">{repStats.winRate}%</div>
          <div className="stat-lbl">Win rate</div>
        </div>
        <div className="stat-cell">
          <div className="stat-num">${(repStats.revenue / 1000).toFixed(0)}k</div>
          <div className="stat-lbl">Revenue (won)</div>
        </div>
      </div>

      {/* Accounts list */}
      <div className="section-title">Accounts you're the primary rep for</div>
      <div className="accounts-list">
        {myAccounts.map(acc => {
          const intel = intelligence.find(i => i.account_id === acc.account_id);
          const acctOrders = orders.filter(o => o.account_id === acc.account_id);
          const won = acctOrders.filter(o => o.status === 'won' || o.status === 'fulfilled').length;

          return (
            <div
              key={acc.account_id}
              className="account-list-row"
              onClick={() => intel && onSelectAccount(intel)}
            >
              <div>
                <div className="acct-list-name">{acc.name}</div>
                <div className="acct-list-meta">{acc.account_id} · {acc.channel_type} · {acc.region}</div>
              </div>
              <div className="flex-row" style={{ gap: 10 }}>
                {intel?.at_risk && <span className="badge badge-orange">At Risk</span>}
                <span className={`badge ${acc.tier === 'Platinum' ? 'badge-purple' : acc.tier === 'Gold' ? 'badge-yellow' : 'badge-cyan'}`}>
                  {acc.tier}
                </span>
                <div className="mono-xs" style={{ color: 'var(--muted-l)', textAlign: 'right', minWidth: 80 }}>
                  {acctOrders.length} orders<br />
                  {acctOrders.length > 0 ? `${Math.round(won / acctOrders.length * 100)}% win` : '—'}
                </div>
                <span style={{ color: 'var(--muted-l)', fontSize: 20 }}>›</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* All accounts (not primary) */}
      {accounts.filter(a => !myAccounts.some(m => m.account_id === a.account_id)).length > 0 && (
        <>
          <div className="section-title mt32">Other accounts in your territory</div>
          <div className="accounts-list">
            {accounts.filter(a => !myAccounts.some(m => m.account_id === a.account_id)).map(acc => {
              const intel = intelligence.find(i => i.account_id === acc.account_id);
              return (
                <div
                  key={acc.account_id}
                  className="account-list-row"
                  onClick={() => intel && onSelectAccount(intel)}
                >
                  <div>
                    <div className="acct-list-name" style={{ fontWeight: 500 }}>{acc.name}</div>
                    <div className="acct-list-meta">{acc.account_id} · {acc.channel_type} · {acc.region} · Rep: {acc.primary_rep}</div>
                  </div>
                  <div className="flex-row" style={{ gap: 8 }}>
                    {intel?.at_risk && <span className="badge badge-orange">At Risk</span>}
                    <span className={`badge ${acc.tier === 'Platinum' ? 'badge-purple' : acc.tier === 'Gold' ? 'badge-yellow' : 'badge-cyan'}`}>
                      {acc.tier}
                    </span>
                    <span style={{ color: 'var(--muted-l)', fontSize: 20 }}>›</span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
