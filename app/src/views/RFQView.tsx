import { useState, useMemo } from 'react';
import { buildCanonicalCatalog } from '../weave/engine';
import { generateQuote, type RFQInput, type QuoteResult } from '../pulse/rfq';
import { accounts } from '../data/mockData';

interface RFQLine {
  sku_query: string;
  quantity: number;
  target_price: string;
}

const DEFAULT_LINES: RFQLine[] = [
  { sku_query: 'RF-0241', quantity: 500, target_price: '4.50' },
  { sku_query: '', quantity: 0, target_price: '' },
];

function QuoteDisplay({ quote, onReset }: { quote: QuoteResult; onReset: () => void }) {
  const statusColor = (s: string) => {
    if (s === 'available') return 'badge-cyan';
    if (s === 'partial') return 'badge-yellow';
    return 'badge-orange';
  };

  return (
    <div className="fade-in">
      <div className="flex-between mb16">
        <div className="section-title" style={{ margin: 0 }}>Draft Quote</div>
        <div className="flex-row">
          <span className="badge badge-purple">DRAFT · REVIEW BEFORE SENDING</span>
          <button className="btn-secondary" onClick={onReset}>New RFQ</button>
        </div>
      </div>

      <div className="quote-result">
        <div className="quote-header">
          <div>
            <div className="quote-id">{quote.quote_id} · {new Date(quote.created_at).toLocaleString()}</div>
            <div className="quote-account">{quote.account_name}</div>
            <div className="quote-delivery">Est. delivery: {quote.delivery_estimate}</div>
          </div>
          <span className="badge badge-green">DRAFT</span>
        </div>

        {quote.lines.map((line, i) => (
          <div key={i} className="quote-line">
            <div className="quote-line-top">
              <div>
                <div className="quote-line-name">{line.display_name}</div>
                <div className="quote-line-sku">{line.sku_id}</div>
                <div className="flex-row mt8" style={{ gap: 6 }}>
                  <span className={`badge ${statusColor(line.availability_status)}`}>
                    {line.availability_status === 'available' ? '✓ In stock' :
                     line.availability_status === 'partial' ? `Partial (${line.available_qty.toLocaleString()} available)` :
                     `Short (${line.available_qty.toLocaleString()} available)`}
                  </span>
                  {line.stale_data_warning && <span className="badge badge-yellow">Stale data</span>}
                  {!line.within_guardrails && <span className="badge badge-orange">Outside guardrails</span>}
                </div>
              </div>
              <div className="quote-line-price">
                <div className="quote-line-unit">{line.quantity.toLocaleString()} × ${line.unit_price.toFixed(2)}</div>
                <div className="quote-line-ext">${line.extended_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                {line.target_price && (
                  <div style={{ fontSize: 11, color: 'var(--muted-d)', fontFamily: 'IBM Plex Mono', marginTop: 2 }}>
                    target: ${line.target_price.toFixed(2)}
                  </div>
                )}
              </div>
            </div>

            {line.substitute && (
              <div className="substitute-box">
                <div className="substitute-label">Proposed Substitute</div>
                <div className="substitute-name">{line.substitute.display_name}</div>
                <div style={{ fontSize: 12, color: 'var(--muted-d)', marginTop: 4, fontFamily: 'IBM Plex Mono' }}>
                  {line.substitute.sku_id} · ${line.substitute.unit_price.toFixed(2)}/ea
                  {line.substitute.requires_engineering_signoff && (
                    <span className="badge badge-orange" style={{ marginLeft: 8 }}>Requires Eng. Sign-off</span>
                  )}
                </div>
              </div>
            )}

            {line.confidence_caveats.length > 0 && (
              <div className="quote-caveats">
                {line.confidence_caveats.map((c, j) => (
                  <div key={j} className="caveat-item">◆ {c}</div>
                ))}
              </div>
            )}
          </div>
        ))}

        {quote.notes.length > 0 && (
          <div style={{ padding: '14px 24px', background: 'rgba(185,140,242,0.05)', borderTop: '1px solid var(--line-d)' }}>
            <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--purple)', marginBottom: 6 }}>
              Notes
            </div>
            {quote.notes.map((n, i) => (
              <div key={i} style={{ fontSize: 12.5, color: 'var(--muted-d)', lineHeight: 1.5 }}>• {n}</div>
            ))}
          </div>
        )}

        <div className="quote-total">
          <div>
            <div className="total-label">Total Value</div>
          </div>
          <div className="total-amount">${quote.total_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
        </div>
      </div>

      <div style={{ marginTop: 16, padding: '14px 18px', background: 'rgba(243,240,232,0.04)', borderRadius: 6, border: '1px solid var(--line-d)', fontSize: 12.5, color: 'var(--muted-d)', lineHeight: 1.6 }}>
        This quote is a <strong style={{ color: 'var(--paper)' }}>draft</strong>. Review line-item caveats before sending. Prices reflect account guardrails for {accounts.find(a => a.account_id === quote.account_id)?.tier} tier. Quote is never auto-sent.
      </div>
    </div>
  );
}

export function RFQView() {
  const [lines, setLines] = useState<RFQLine[]>(DEFAULT_LINES);
  const [accountId, setAccountId] = useState('ACC-001');
  const [deliveryDate, setDeliveryDate] = useState('2026-08-15');
  const [quote, setQuote] = useState<QuoteResult | null>(null);
  const [loading, setLoading] = useState(false);

  const { catalog } = useMemo(() => buildCanonicalCatalog(false), []);

  const handleLineChange = (idx: number, field: keyof RFQLine, value: string | number) => {
    setLines(prev => prev.map((l, i) => i === idx ? { ...l, [field]: value } : l));
  };

  const addLine = () => setLines(prev => [...prev, { sku_query: '', quantity: 0, target_price: '' }]);
  const removeLine = (idx: number) => setLines(prev => prev.filter((_, i) => i !== idx));

  const handleSubmit = () => {
    setLoading(true);
    setTimeout(() => {
      const rfqInput: RFQInput = {
        lines: lines
          .filter(l => l.sku_query.trim() && l.quantity > 0)
          .map(l => ({
            sku_query: l.sku_query.trim(),
            quantity: Number(l.quantity),
            target_price: l.target_price ? Number(l.target_price) : undefined,
          })),
        account_id: accountId,
        requested_delivery_date: deliveryDate,
      };
      const result = generateQuote(rfqInput, catalog);
      setQuote(result);
      setLoading(false);
    }, 800);
  };

  if (quote) return (
    <div className="page">
      <div className="page-header">
        <div className="page-tag">Pulse · RFQ-to-Quote Assistant</div>
      </div>
      <QuoteDisplay quote={quote} onReset={() => setQuote(null)} />
    </div>
  );

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-tag">Pulse · RFQ-to-Quote Assistant</div>
        <div className="page-title">New RFQ</div>
        <div className="page-sub">
          Match requirements to the canonical catalog, price within account guardrails, check availability, and propose substitutes when short.
          Draft quote is reviewed before sending — never auto-sent.
        </div>
      </div>

      <div className="rfq-form">
        <div className="section-title">Account & Delivery</div>
        <div className="form-grid">
          <div className="form-field">
            <label className="form-label">Account</label>
            <select className="form-select" value={accountId} onChange={e => setAccountId(e.target.value)}>
              {accounts.map(a => (
                <option key={a.account_id} value={a.account_id}>
                  {a.name} ({a.tier})
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label className="form-label">Requested Delivery</label>
            <input
              type="date"
              className="form-input"
              value={deliveryDate}
              onChange={e => setDeliveryDate(e.target.value)}
            />
          </div>
        </div>

        <div className="section-title">Line Items</div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: 8, marginBottom: 8 }}>
          <div className="form-label">SKU or Requirement</div>
          <div className="form-label">Quantity</div>
          <div className="form-label">Target Price ($)</div>
          <div />
        </div>

        <div className="rfq-lines">
          {lines.map((line, idx) => (
            <div key={idx} className="rfq-line-row">
              <input
                className="form-input"
                placeholder="e.g. RF-0241 or RF Series connector"
                value={line.sku_query}
                onChange={e => handleLineChange(idx, 'sku_query', e.target.value)}
              />
              <input
                type="number"
                className="form-input"
                placeholder="Qty"
                value={line.quantity || ''}
                onChange={e => handleLineChange(idx, 'quantity', Number(e.target.value))}
              />
              <input
                type="number"
                className="form-input"
                placeholder="Optional"
                value={line.target_price}
                onChange={e => handleLineChange(idx, 'target_price', e.target.value)}
                step="0.01"
              />
              <button
                className="btn-secondary"
                onClick={() => removeLine(idx)}
                style={{ padding: '8px 12px' }}
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <div className="flex-row mt16" style={{ justifyContent: 'space-between' }}>
          <button className="btn-secondary" onClick={addLine}>+ Add line</button>
          <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Assembling quote...' : 'Generate Draft Quote →'}
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: '16px 20px' }}>
        <div className="section-title" style={{ margin: '0 0 10px' }}>How Pulse Assembles a Quote</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {[
            { step: '01', title: 'Match', desc: 'Resolves SKU or free-text requirement against the Weave canonical catalog. Surfaces confidence flags on stale or disputed line items.' },
            { step: '02', title: 'Price', desc: 'Applies account discount/margin guardrails to compute a proposed price. Warns if target price would breach minimum margin.' },
            { step: '03', title: 'Availability', desc: 'Checks inventory vs quantity and delivery window. Proposes substitutes from the same category when short; flags regulated SKUs for engineering sign-off.' },
          ].map(s => (
            <div key={s.step}>
              <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 11, color: 'var(--accent)', marginBottom: 6 }}>{s.step}</div>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{s.title}</div>
              <div style={{ fontSize: 12.5, color: 'var(--muted-d)', lineHeight: 1.6 }}>{s.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
