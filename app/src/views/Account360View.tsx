import { type AccountIntelligence } from '../pulse/rfq';
import { orders } from '../data/mockData';

interface Props {
  account: AccountIntelligence;
  onBack: () => void;
}

const STATUS_BADGE: Record<string, string> = {
  won: 'badge-cyan',
  fulfilled: 'badge-green',
  lost: 'badge-orange',
  quoted: 'badge-purple',
};

export function Account360View({ account, onBack }: Props) {
  const acctOrders = orders.filter(o => o.account_id === account.account_id)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const wonOrders = acctOrders.filter(o => o.status === 'won' || o.status === 'fulfilled');
  const totalRevenue = wonOrders.reduce((s, o) => s + o.quoted_price * o.quantity, 0);

  return (
    <div className="page fade-in">
      <div className="detail-header">
        <button className="detail-back" onClick={onBack}>← Back to accounts</button>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <span className="mono-sm" style={{ color: 'var(--muted-d)' }}>{account.account_id}</span>
            <span className={`badge ${account.tier === 'Platinum' ? 'badge-purple' : account.tier === 'Gold' ? 'badge-yellow' : 'badge-cyan'}`}>
              {account.tier}
            </span>
            {account.at_risk && <span className="badge badge-orange">AT RISK</span>}
          </div>
          <h2 style={{ fontSize: 26, fontWeight: 700 }}>{account.account_name}</h2>
          <div style={{ fontSize: 13, color: 'var(--muted-d)', marginTop: 4 }}>
            {account.channel_type} · {account.region} · Rep: {account.primary_rep}
          </div>
        </div>
      </div>

      <div className="account-360">
        {/* Sidebar metrics */}
        <div>
          <div className="acct-sidebar">
            <div className="section-title" style={{ margin: '0 0 12px' }}>Account 360</div>
            <div className="acct-metric-row">
              <span className="acct-metric-key">Total Orders</span>
              <span className="acct-metric-val">{account.total_orders}</span>
            </div>
            <div className="acct-metric-row">
              <span className="acct-metric-key">Win Rate</span>
              <span className="acct-metric-val" style={{ color: account.win_rate < 50 && account.total_orders > 0 ? '#F5B041' : undefined }}>
                {account.total_orders > 0 ? `${account.win_rate}%` : '—'}
              </span>
            </div>
            <div className="acct-metric-row">
              <span className="acct-metric-key">Avg Response</span>
              <span className="acct-metric-val" style={{ color: account.avg_response_time > 5 ? 'var(--accent)' : undefined }}>
                {account.total_orders > 0 ? `${account.avg_response_time}d` : '—'}
              </span>
            </div>
            <div className="acct-metric-row">
              <span className="acct-metric-key">Revenue (won)</span>
              <span className="acct-metric-val">${totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
            </div>
            <div className="acct-metric-row">
              <span className="acct-metric-key">Last Order</span>
              <span className="acct-metric-val">
                {account.last_order_date
                  ? new Date(account.last_order_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                  : 'None'}
              </span>
            </div>
          </div>

          {account.at_risk && (
            <div style={{ marginTop: 16, background: 'rgba(255,90,41,0.06)', border: '1px solid rgba(255,90,41,0.25)', borderRadius: 6, padding: '16px' }}>
              <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 8 }}>
                <span className="pulse-pulse" />Risk Signal
              </div>
              <div style={{ fontSize: 13, color: 'var(--muted-d)', lineHeight: 1.6, marginBottom: 12 }}>
                {account.churn_risk_reason}
              </div>
              {account.recommended_action && (
                <>
                  <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--cyan)', marginBottom: 6 }}>
                    Recommended Action
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--muted-d)', lineHeight: 1.6 }}>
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
          {acctOrders.length === 0 ? (
            <div className="card" style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--muted-d)' }}>
              No orders on record for this account.
            </div>
          ) : (
            <div className="card" style={{ overflow: 'hidden' }}>
              <table className="order-history-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>SKUs</th>
                    <th>Quantity</th>
                    <th>Quoted $</th>
                    <th>Target $</th>
                    <th>Response</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {acctOrders.map(order => (
                    <tr key={order.order_id} style={{ background: 'var(--ink2)' }}>
                      <td style={{ fontFamily: 'IBM Plex Mono', fontSize: 12, color: 'var(--cyan)' }}>{order.order_id}</td>
                      <td style={{ fontFamily: 'IBM Plex Mono', fontSize: 12 }}>{order.sku_ids.join(', ')}</td>
                      <td style={{ fontFamily: 'IBM Plex Mono', fontSize: 13 }}>{order.quantity.toLocaleString()}</td>
                      <td style={{ fontFamily: 'IBM Plex Mono', fontSize: 13 }}>${order.quoted_price.toFixed(2)}</td>
                      <td style={{ fontFamily: 'IBM Plex Mono', fontSize: 13, color: 'var(--muted-d)' }}>${order.target_price.toFixed(2)}</td>
                      <td style={{ fontFamily: 'IBM Plex Mono', fontSize: 13, color: order.quote_response_time > 5 ? 'var(--accent)' : undefined }}>
                        {order.quote_response_time}d
                      </td>
                      <td><span className={`badge ${STATUS_BADGE[order.status] || 'badge-cyan'}`}>{order.status}</span></td>
                      <td style={{ fontFamily: 'IBM Plex Mono', fontSize: 12, color: 'var(--muted-d)' }}>
                        {new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* SKU breakdown */}
          {acctOrders.length > 0 && (
            <>
              <div className="section-title" style={{ marginTop: 28 }}>SKU Purchase History</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {(() => {
                  const skuMap = new Map<string, { qty: number; orders: number }>();
                  acctOrders.filter(o => o.status === 'won' || o.status === 'fulfilled').forEach(o => {
                    o.sku_ids.forEach(sku => {
                      const existing = skuMap.get(sku) || { qty: 0, orders: 0 };
                      skuMap.set(sku, { qty: existing.qty + o.quantity, orders: existing.orders + 1 });
                    });
                  });
                  return Array.from(skuMap.entries()).map(([sku, data]) => (
                    <div key={sku} className="card" style={{ padding: '12px 16px', minWidth: 140 }}>
                      <div className="sku-id" style={{ marginBottom: 4 }}>{sku}</div>
                      <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 14, fontWeight: 600 }}>
                        {data.qty.toLocaleString()} ea
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--muted-d)', marginTop: 2 }}>
                        across {data.orders} order{data.orders > 1 ? 's' : ''}
                      </div>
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
