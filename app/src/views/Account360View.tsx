import { type AccountIntelligence } from '../pulse/rfq';
import { orders } from '../data/mockData';

interface Props {
  account: AccountIntelligence;
  onBack: () => void;
}

const STATUS_BADGE: Record<string, string> = {
  won: 'badge-cyan', fulfilled: 'badge-green', lost: 'badge-orange', quoted: 'badge-purple',
};

export function Account360View({ account, onBack }: Props) {
  const acctOrders = orders
    .filter(o => o.account_id === account.account_id)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const wonOrders = acctOrders.filter(o => o.status === 'won' || o.status === 'fulfilled');
  const totalRevenue = wonOrders.reduce((s, o) => s + o.quoted_price * o.quantity, 0);

  return (
    <div className="page fade-in">
      <button className="detail-back" onClick={onBack}>← Back to accounts</button>

      <div className="detail-header-row">
        <div>
          <div className="flex-row mb8">
            <span className="mono-xs" style={{ color: 'var(--muted-l)' }}>{account.account_id}</span>
            <span className={`badge ${account.tier === 'Platinum' ? 'badge-purple' : account.tier === 'Gold' ? 'badge-yellow' : 'badge-cyan'}`}>
              {account.tier}
            </span>
            {account.at_risk && <span className="badge badge-orange">At Risk</span>}
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 4 }}>{account.account_name}</h1>
          <div className="text-sm" style={{ color: 'var(--muted-l)' }}>
            {account.channel_type} · {account.region} · Rep: {account.primary_rep}
          </div>
        </div>
      </div>

      <div className="account-360">
        {/* Sidebar */}
        <div>
          <div className="acct-sidebar">
            <div className="section-title" style={{ margin: '0 0 10px' }}>Account 360</div>
            {[
              { key: 'Total Orders', val: account.total_orders },
              { key: 'Win Rate', val: account.total_orders > 0 ? `${account.win_rate}%` : '—', color: account.win_rate < 50 && account.total_orders > 0 ? '#8B6914' : undefined },
              { key: 'Avg Response', val: account.total_orders > 0 ? `${account.avg_response_time}d` : '—', color: account.avg_response_time > 5 ? 'var(--accent-dim)' : undefined },
              { key: 'Revenue (won)', val: `$${totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}` },
              { key: 'Last Order', val: account.last_order_date ? new Date(account.last_order_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'None' },
            ].map(r => (
              <div key={r.key} className="acct-metric-row">
                <span className="acct-metric-key">{r.key}</span>
                <span className="acct-metric-val" style={r.color ? { color: r.color } : undefined}>{r.val}</span>
              </div>
            ))}
          </div>

          {account.at_risk && (
            <div style={{ marginTop: 14, background: 'rgba(255,90,41,0.04)', border: '1px solid rgba(255,90,41,0.2)', borderRadius: 6, padding: 16 }}>
              <div className="mono-xs" style={{ color: 'var(--accent-dim)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                <span className="pulse-dot" />Risk Signal
              </div>
              <div className="text-sm" style={{ color: 'var(--muted-l)', lineHeight: 1.6, marginBottom: 10 }}>
                {account.churn_risk_reason}
              </div>
              {account.recommended_action && (
                <>
                  <div className="mono-xs" style={{ color: '#0A7A77', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
                    Recommended Action
                  </div>
                  <div className="text-sm" style={{ color: 'var(--muted-l)', lineHeight: 1.6 }}>
                    {account.recommended_action}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Order history */}
        <div>
          <div className="section-title">Order History</div>
          <div style={{ background: 'var(--white)', border: '1px solid var(--line-l)', borderRadius: 8, overflow: 'hidden' }}>
            {acctOrders.length === 0 ? (
              <div className="empty-state">No orders on record.</div>
            ) : (
              <table className="order-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>SKUs</th>
                    <th>Qty</th>
                    <th>Quoted $</th>
                    <th>Target $</th>
                    <th>Response</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {acctOrders.map(order => (
                    <tr key={order.order_id}>
                      <td style={{ fontFamily: 'IBM Plex Mono', fontSize: 11, color: '#0A7A77' }}>{order.order_id}</td>
                      <td style={{ fontFamily: 'IBM Plex Mono', fontSize: 11 }}>{order.sku_ids.join(', ')}</td>
                      <td style={{ fontFamily: 'IBM Plex Mono' }}>{order.quantity.toLocaleString()}</td>
                      <td style={{ fontFamily: 'IBM Plex Mono' }}>${order.quoted_price.toFixed(2)}</td>
                      <td style={{ fontFamily: 'IBM Plex Mono', color: 'var(--muted-l)' }}>${order.target_price.toFixed(2)}</td>
                      <td style={{ fontFamily: 'IBM Plex Mono', color: order.quote_response_time > 5 ? 'var(--accent-dim)' : undefined }}>
                        {order.quote_response_time}d
                      </td>
                      <td><span className={`badge ${STATUS_BADGE[order.status] || 'badge-cyan'}`}>{order.status}</span></td>
                      <td className="mono-xs" style={{ color: 'var(--muted-l)' }}>
                        {new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {wonOrders.length > 0 && (
            <>
              <div className="section-title mt24">SKU Purchase History (won/fulfilled)</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {(() => {
                  const skuMap = new Map<string, { qty: number; orders: number }>();
                  wonOrders.forEach(o => o.sku_ids.forEach(sku => {
                    const ex = skuMap.get(sku) || { qty: 0, orders: 0 };
                    skuMap.set(sku, { qty: ex.qty + o.quantity, orders: ex.orders + 1 });
                  }));
                  return Array.from(skuMap.entries()).map(([sku, d]) => (
                    <div key={sku} style={{ background: 'var(--white)', border: '1px solid var(--line-l)', borderRadius: 6, padding: '12px 16px', minWidth: 130 }}>
                      <div className="mono-xs" style={{ color: '#0A7A77', marginBottom: 4 }}>{sku}</div>
                      <div style={{ fontFamily: 'Space Grotesk', fontSize: 16, fontWeight: 700 }}>{d.qty.toLocaleString()}</div>
                      <div className="text-xs" style={{ color: 'var(--muted-l)', marginTop: 2 }}>{d.orders} order{d.orders > 1 ? 's' : ''}</div>
                    </div>
                  ));
                })()}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
