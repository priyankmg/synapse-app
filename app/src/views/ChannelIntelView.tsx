import { useMemo } from 'react';
import { buildChannelIntelligence, type AccountIntelligence } from '../pulse/rfq';
import { orders } from '../data/mockData';

interface Props {
  onSelectAccount: (acc: AccountIntelligence) => void;
}

export function ChannelIntelView({ onSelectAccount }: Props) {
  const intelligence = useMemo(() => buildChannelIntelligence(), []);
  const atRiskCount = intelligence.filter(a => a.at_risk).length;
  const avgWinRate = Math.round(
    intelligence.filter(a => a.total_orders > 0).reduce((s, a) => s + a.win_rate, 0) /
    (intelligence.filter(a => a.total_orders > 0).length || 1)
  );

  return (
    <div className="page">
      <div style={{ marginBottom: 28 }}>
        <div className="page-tag">Pulse · Channel Intelligence</div>
        <h1 className="page-title">Channel Intelligence</h1>
        <p className="page-sub">
          Flags accounts where order recency, win rate, or response time are worsening — with the specific metric driving the flag, not a black-box score.
        </p>
      </div>

      <div className="stat-strip">
        <div className="stat-cell">
          <div className="stat-num">{intelligence.length}</div>
          <div className="stat-lbl">Tracked accounts</div>
        </div>
        <div className="stat-cell">
          <div className="stat-num" style={{ color: atRiskCount > 0 ? 'var(--accent-dim)' : undefined }}>
            {atRiskCount}
          </div>
          <div className="stat-lbl">At-risk accounts</div>
        </div>
        <div className="stat-cell">
          <div className="stat-num">{orders.length}</div>
          <div className="stat-lbl">Orders tracked</div>
        </div>
        <div className="stat-cell">
          <div className="stat-num">{avgWinRate}%</div>
          <div className="stat-lbl">Avg win rate</div>
        </div>
      </div>

      {atRiskCount > 0 && (
        <div style={{ background: 'rgba(255,90,41,0.04)', border: '1px solid rgba(255,90,41,0.18)', borderRadius: 6, padding: '12px 16px', marginBottom: 20 }}>
          <div className="mono-xs" style={{ color: 'var(--accent-dim)', marginBottom: 4 }}>
            <span className="pulse-dot" />
            {atRiskCount} account{atRiskCount > 1 ? 's' : ''} flagged at-risk
          </div>
          <div className="text-sm" style={{ color: 'var(--muted-l)' }}>
            {intelligence.filter(a => a.at_risk).map(a => a.account_name).join(', ')} — click for recommended action.
          </div>
        </div>
      )}

      <div className="intel-grid">
        {intelligence.map(acc => (
          <div
            key={acc.account_id}
            className={`account-card ${acc.at_risk ? 'at-risk' : ''}`}
            onClick={() => onSelectAccount(acc)}
          >
            <div className="account-card-header">
              <div>
                <div className="account-name">{acc.account_name}</div>
                <div className="account-type">{acc.channel_type} · {acc.region}</div>
              </div>
              <div className="flex-row" style={{ gap: 6 }}>
                {acc.at_risk && <span className="badge badge-orange">At Risk</span>}
                <span className={`badge ${acc.tier === 'Platinum' ? 'badge-purple' : acc.tier === 'Gold' ? 'badge-yellow' : 'badge-cyan'}`}>
                  {acc.tier}
                </span>
              </div>
            </div>

            <div className="account-metrics">
              <div className="metric">
                <div className="metric-val">{acc.total_orders}</div>
                <div className="metric-lbl">Orders</div>
              </div>
              <div className="metric">
                <div className="metric-val" style={{ color: acc.win_rate < 50 && acc.total_orders > 0 ? '#8B6914' : undefined }}>
                  {acc.total_orders > 0 ? `${acc.win_rate}%` : '—'}
                </div>
                <div className="metric-lbl">Win rate</div>
              </div>
              <div className="metric">
                <div className="metric-val" style={{ color: acc.avg_response_time > 5 ? 'var(--accent-dim)' : undefined }}>
                  {acc.total_orders > 0 ? `${acc.avg_response_time}d` : '—'}
                </div>
                <div className="metric-lbl">Avg response</div>
              </div>
            </div>

            <div className="mono-xs" style={{ color: 'var(--muted-l)', marginBottom: 10 }}>
              Last order: {acc.last_order_date
                ? new Date(acc.last_order_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                : 'None'} · Rep: {acc.primary_rep}
            </div>

            {acc.at_risk && acc.churn_risk_reason && (
              <div className="risk-alert">
                <div className="risk-flag">Risk Signal</div>
                {acc.churn_risk_reason}
              </div>
            )}

            {acc.at_risk && acc.recommended_action && (
              <div className="recommended-action mt8">
                <div className="recommended-label">Recommended Action</div>
                {acc.recommended_action}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
