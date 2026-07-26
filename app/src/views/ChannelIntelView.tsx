import { useMemo } from 'react';
import { buildChannelIntelligence, type AccountIntelligence } from '../pulse/rfq';
import { orders } from '../data/mockData';

interface Props {
  onSelectAccount: (acc: AccountIntelligence) => void;
}

function MetricCell({ value, label, highlight }: { value: string | number; label: string; highlight?: string }) {
  return (
    <div className="metric">
      <div className="metric-val" style={highlight ? { color: highlight } : undefined}>{value}</div>
      <div className="metric-lbl">{label}</div>
    </div>
  );
}

export function ChannelIntelView({ onSelectAccount }: Props) {
  const intelligence = useMemo(() => buildChannelIntelligence(), []);
  const atRiskCount = intelligence.filter(a => a.at_risk).length;

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-tag">Pulse · Channel Intelligence</div>
        <div className="page-title">Account Overview</div>
        <div className="page-sub">
          Flags accounts where order recency, RFQ win rate, or response time are worsening — with the specific metric driving the flag, not a black-box score.
        </div>
      </div>

      <div className="stat-strip mb24" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
        <div className="stat-cell">
          <div className="stat-num">{intelligence.length}</div>
          <div className="stat-lbl">Tracked Accounts</div>
        </div>
        <div className="stat-cell">
          <div className="stat-num" style={{ color: atRiskCount > 0 ? 'var(--accent)' : 'var(--paper)' }}>{atRiskCount}</div>
          <div className="stat-lbl">At-Risk Accounts</div>
        </div>
        <div className="stat-cell">
          <div className="stat-num">{orders.length}</div>
          <div className="stat-lbl">Total Orders Tracked</div>
        </div>
        <div className="stat-cell">
          <div className="stat-num">
            {Math.round(intelligence.reduce((s, a) => s + a.win_rate, 0) / intelligence.filter(a => a.total_orders > 0).length || 0)}%
          </div>
          <div className="stat-lbl">Avg Win Rate</div>
        </div>
      </div>

      {atRiskCount > 0 && (
        <div style={{ background: 'rgba(255,90,41,0.06)', border: '1px solid rgba(255,90,41,0.2)', borderRadius: 6, padding: '14px 18px', marginBottom: 24 }}>
          <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 6 }}>
            <span className="pulse-pulse" />
            {atRiskCount} Account{atRiskCount > 1 ? 's' : ''} Flagged At-Risk
          </div>
          <div style={{ fontSize: 13, color: 'var(--muted-d)' }}>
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
                <div className="account-type">{acc.channel_type} · {acc.region} · {acc.tier}</div>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                {acc.at_risk && <span className="badge badge-orange">AT RISK</span>}
                <span className={`badge ${acc.tier === 'Platinum' ? 'badge-purple' : acc.tier === 'Gold' ? 'badge-yellow' : 'badge-cyan'}`}>
                  {acc.tier}
                </span>
              </div>
            </div>

            <div className="account-metrics">
              <MetricCell value={acc.total_orders} label="Orders" />
              <MetricCell
                value={acc.total_orders > 0 ? `${acc.win_rate}%` : '—'}
                label="Win Rate"
                highlight={acc.win_rate < 50 && acc.total_orders > 0 ? '#F5B041' : undefined}
              />
              <MetricCell
                value={acc.total_orders > 0 ? `${acc.avg_response_time}d` : '—'}
                label="Avg Response"
                highlight={acc.avg_response_time > 5 ? 'var(--accent)' : undefined}
              />
            </div>

            <div style={{ fontSize: 12, fontFamily: 'IBM Plex Mono', color: 'var(--muted-d)', marginBottom: 10 }}>
              Last order: {acc.last_order_date
                ? new Date(acc.last_order_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                : 'No orders'} · Rep: {acc.primary_rep}
            </div>

            {acc.at_risk && acc.churn_risk_reason && (
              <div className="risk-alert">
                <div className="risk-flag">Risk Signal</div>
                {acc.churn_risk_reason}
              </div>
            )}

            {acc.at_risk && acc.recommended_action && (
              <div className="recommended-action">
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
