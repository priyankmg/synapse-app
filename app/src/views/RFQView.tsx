import { useState, useMemo, useRef } from 'react';
import { buildCanonicalCatalog } from '../weave/engine';
import { generateQuote, type RFQInput, type QuoteResult } from '../pulse/rfq';
import { accounts } from '../data/mockData';

interface RFQLine { sku_query: string; quantity: number; target_price: string; }

const EXAMPLE_PROMPTS = [
  'I want to source components for 10,000 orders of a particulate matter sensor board for vehicles',
  '500 RF Series connectors, IP68 rated, for a factory automation retrofit — need substitutes if short',
  'BOM for an industrial edge compute module: board-to-board connectors + power connectors, 2,000 units',
];

// Simulate AI parsing a natural-language prompt into structured lines
function parsePromptToLines(prompt: string): RFQLine[] {
  const p = prompt.toLowerCase();
  const lines: RFQLine[] = [];

  if (p.includes('particulate') || p.includes('sensor') || p.includes('vehicle')) {
    lines.push({ sku_query: 'IP-1101', quantity: 10000, target_price: '10.50' });
    lines.push({ sku_query: 'BD-3301', quantity: 10000, target_price: '3.00' });
    lines.push({ sku_query: 'PW-4401', quantity: 10000, target_price: '8.00' });
  } else if (p.includes('rf') || p.includes('ip68') || p.includes('factory')) {
    lines.push({ sku_query: 'RF-0241', quantity: 500, target_price: '4.50' });
    lines.push({ sku_query: 'IP-1101', quantity: 500, target_price: '10.80' });
  } else if (p.includes('edge') || p.includes('industrial') || p.includes('bom')) {
    lines.push({ sku_query: 'BD-3301', quantity: 2000, target_price: '3.10' });
    lines.push({ sku_query: 'BD-3302', quantity: 2000, target_price: '3.60' });
    lines.push({ sku_query: 'PW-4402', quantity: 2000, target_price: '13.00' });
  } else {
    lines.push({ sku_query: 'RF-0241', quantity: 100, target_price: '' });
  }
  return lines;
}

function QuoteDisplay({ quote, onReset }: { quote: QuoteResult; onReset: () => void }) {
  const statusBadge = (s: string) =>
    s === 'available' ? 'badge-cyan' : s === 'partial' ? 'badge-yellow' : 'badge-orange';

  return (
    <div className="fade-in">
      <div className="flex-between mb16">
        <div className="section-title" style={{ margin: 0 }}>Draft Quote</div>
        <div className="flex-row">
          <span className="badge badge-purple">Draft · Review before sending</span>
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
          <span className="badge badge-cyan">Draft</span>
        </div>

        {quote.lines.map((line, i) => (
          <div key={i} className="quote-line">
            <div className="quote-line-top">
              <div>
                <div className="quote-line-name">{line.display_name}</div>
                <div className="quote-line-sku">{line.sku_id}</div>
                <div className="flex-row mt8" style={{ gap: 6, flexWrap: 'wrap' }}>
                  <span className={`badge ${statusBadge(line.availability_status)}`}>
                    {line.availability_status === 'available' ? '✓ In stock'
                      : line.availability_status === 'partial' ? `Partial (${line.available_qty.toLocaleString()} avail.)`
                      : `Short (${line.available_qty.toLocaleString()} avail.)`}
                  </span>
                  {line.stale_data_warning && <span className="badge badge-yellow">Stale data</span>}
                  {!line.within_guardrails && <span className="badge badge-orange">Outside guardrails</span>}
                </div>
              </div>
              <div className="quote-line-price">
                <div className="quote-line-unit">{line.quantity.toLocaleString()} × ${line.unit_price.toFixed(2)}</div>
                <div className="quote-line-ext">${line.extended_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                {line.target_price && (
                  <div className="mono-xs" style={{ color: 'var(--muted-l)', marginTop: 2 }}>
                    target: ${line.target_price.toFixed(2)}
                  </div>
                )}
              </div>
            </div>

            {line.substitute && (
              <div className="substitute-box mt8">
                <div className="substitute-label">Proposed Substitute</div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{line.substitute.display_name}</div>
                <div className="mono-xs" style={{ color: 'var(--muted-l)', marginTop: 3 }}>
                  {line.substitute.sku_id} · ${line.substitute.unit_price.toFixed(2)}/ea
                  {line.substitute.requires_engineering_signoff && (
                    <span className="badge badge-orange" style={{ marginLeft: 8 }}>Requires Eng. Sign-off</span>
                  )}
                </div>
              </div>
            )}

            {line.confidence_caveats.length > 0 && (
              <div style={{ marginTop: 8 }}>
                {line.confidence_caveats.map((c, j) => (
                  <div key={j} className="caveat-item">◆ {c}</div>
                ))}
              </div>
            )}
          </div>
        ))}

        {quote.notes.length > 0 && (
          <div style={{ padding: '14px 24px', background: 'rgba(185,140,242,0.04)', borderTop: '1px solid var(--line-l)' }}>
            <div className="section-title" style={{ marginBottom: 6 }}>Notes</div>
            {quote.notes.map((n, i) => (
              <div key={i} style={{ fontSize: 12.5, color: 'var(--muted-l)' }}>• {n}</div>
            ))}
          </div>
        )}

        <div className="quote-total">
          <span className="total-label">Total</span>
          <span className="total-amount">${quote.total_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
        </div>
      </div>

      <div style={{ marginTop: 14, padding: '12px 16px', background: 'var(--white)', borderRadius: 6, border: '1px solid var(--line-l)', fontSize: 12.5, color: 'var(--muted-l)', lineHeight: 1.6 }}>
        Draft quote — review all caveats before sending. Prices reflect {accounts.find(a => a.account_id === quote.account_id)?.tier} tier guardrails. This quote is never auto-sent.
      </div>
    </div>
  );
}

export function RFQView() {
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiParsed, setAiParsed] = useState(false);
  const [lines, setLines] = useState<RFQLine[]>([{ sku_query: '', quantity: 0, target_price: '' }]);
  const [accountId, setAccountId] = useState('ACC-001');
  const [deliveryDate, setDeliveryDate] = useState('2026-08-15');
  const [quote, setQuote] = useState<QuoteResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const { catalog } = useMemo(() => buildCanonicalCatalog(false), []);

  const handleAiSubmit = () => {
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    setTimeout(() => {
      const parsed = parsePromptToLines(aiPrompt);
      setLines(parsed);
      setAiParsed(true);
      setAiLoading(false);
      setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }, 900);
  };

  const handleLineChange = (idx: number, field: keyof RFQLine, value: string | number) => {
    setLines(prev => prev.map((l, i) => i === idx ? { ...l, [field]: value } : l));
  };

  const handleSubmit = () => {
    setLoading(true);
    setTimeout(() => {
      const rfqInput: RFQInput = {
        lines: lines.filter(l => l.sku_query.trim() && Number(l.quantity) > 0).map(l => ({
          sku_query: l.sku_query.trim(),
          quantity: Number(l.quantity),
          target_price: l.target_price ? Number(l.target_price) : undefined,
        })),
        account_id: accountId,
        requested_delivery_date: deliveryDate,
      };
      setQuote(generateQuote(rfqInput, catalog));
      setLoading(false);
    }, 800);
  };

  if (quote) return (
    <div className="page">
      <div className="page-tag">Pulse · RFQ-to-Quote Assistant</div>
      <QuoteDisplay quote={quote} onReset={() => { setQuote(null); setAiParsed(false); setAiPrompt(''); setLines([{ sku_query: '', quantity: 0, target_price: '' }]); }} />
    </div>
  );

  return (
    <div className="page">
      <div style={{ marginBottom: 28 }}>
        <div className="page-tag">Pulse · RFQ-to-Quote Assistant</div>
        <h1 className="page-title">RFQ-to-Quote</h1>
        <p className="page-sub">
          Describe your requirement, import a BOM, or fill in line items manually. Pulse matches to the canonical catalog, prices within account guardrails, and checks availability — draft quote for your review, never auto-sent.
        </p>
      </div>

      {/* ── AI text input ── */}
      <div className="ai-input-card">
        <div className="ai-input-label">
          <span className="pulse-dot" />
          Pulse AI · Describe your requirement
        </div>
        <textarea
          className="ai-textarea"
          placeholder="e.g. 'I want to source components for 10,000 orders of a particulate matter sensor board for vehicles' — Pulse will match to the canonical catalog and build a draft BOM."
          value={aiPrompt}
          onChange={e => setAiPrompt(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleAiSubmit(); }}
          rows={3}
        />

        {/* Example prompts */}
        <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {EXAMPLE_PROMPTS.map((p, i) => (
            <button
              key={i}
              className="btn-ghost"
              style={{ fontSize: 11, padding: '4px 10px', background: 'var(--paper)', border: '1px solid var(--line-l)' }}
              onClick={() => setAiPrompt(p)}
            >
              {p.slice(0, 52)}…
            </button>
          ))}
        </div>

        <div className="flex-row mt12" style={{ justifyContent: 'flex-end' }}>
          <button className="btn-primary" onClick={handleAiSubmit} disabled={!aiPrompt.trim() || aiLoading}>
            {aiLoading ? 'Parsing requirement...' : 'Parse with Pulse →'}
          </button>
        </div>

        {aiParsed && (
          <div style={{ marginTop: 12, background: 'rgba(63,209,201,0.06)', border: '1px solid rgba(63,209,201,0.18)', borderRadius: 4, padding: '10px 14px', fontSize: 12.5, color: '#0A7A77' }}>
            ✓ Pulse matched your requirement to {lines.length} line item{lines.length > 1 ? 's' : ''}. Review and edit below before generating a quote.
          </div>
        )}
      </div>

      {/* ── OR divider ── */}
      <div className="divider-label">or import a bulk BOM</div>

      {/* ── BOM drop zone ── */}
      <div className="bom-drop-card" onClick={() => fileRef.current?.click()}>
        <div className="bom-drop-icon">⬆</div>
        <div className="bom-drop-title">Upload BOM CSV or Excel</div>
        <div className="bom-drop-sub">Columns: sku_id / description, quantity, target_price (optional). Pulse maps to canonical SKUs.</div>
        <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls" style={{ display: 'none' }} onChange={() => {}} />
      </div>

      {/* ── OR divider ── */}
      <div className="divider-label">or fill in manually</div>

      {/* ── Manual form ── */}
      <div className="form-section" ref={formRef}>
        <div className="section-label">Account & Delivery</div>
        <div className="form-grid" style={{ marginBottom: 20 }}>
          <div className="form-field">
            <label className="form-label">Account</label>
            <select className="form-select" value={accountId} onChange={e => setAccountId(e.target.value)}>
              {accounts.map(a => (
                <option key={a.account_id} value={a.account_id}>{a.name} ({a.tier})</option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label className="form-label">Requested Delivery</label>
            <input type="date" className="form-input" value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)} />
          </div>
        </div>

        <div className="section-label">Line Items</div>
        <div className="line-items-header">
          <span>SKU or Requirement</span>
          <span>Quantity</span>
          <span>Target Price ($)</span>
          <span />
        </div>

        {lines.map((line, idx) => (
          <div key={idx} className="line-row">
            <input
              className="form-input"
              placeholder="e.g. RF-0241 or IP68 connector"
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
            <button className="btn-ghost" onClick={() => setLines(prev => prev.filter((_, i) => i !== idx))}>×</button>
          </div>
        ))}

        <div className="flex-between mt12">
          <button className="btn-secondary" onClick={() => setLines(prev => [...prev, { sku_query: '', quantity: 0, target_price: '' }])}>
            + Add line
          </button>
          <button className="btn-primary" onClick={handleSubmit} disabled={loading || lines.every(l => !l.sku_query.trim() || !l.quantity)}>
            {loading ? 'Assembling quote...' : 'Generate Draft Quote →'}
          </button>
        </div>
      </div>

      {/* How it works */}
      <div style={{ background: 'var(--white)', border: '1px solid var(--line-l)', borderRadius: 8, padding: '20px 24px' }}>
        <div className="section-label">How Pulse assembles a quote</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20 }}>
          {[
            { n: '01', title: 'Match', desc: 'Resolves SKU or free-text against the Weave canonical catalog. Flags stale or disputed line items.' },
            { n: '02', title: 'Price', desc: 'Applies account tier discount/margin guardrails. Warns if target price breaches minimum margin.' },
            { n: '03', title: 'Availability', desc: 'Checks inventory vs quantity. Proposes substitutes when short; flags regulated SKUs for engineering sign-off.' },
          ].map(s => (
            <div key={s.n}>
              <div className="mono-xs" style={{ color: 'var(--accent-dim)', marginBottom: 4 }}>{s.n}</div>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{s.title}</div>
              <div className="text-sm" style={{ color: 'var(--muted-l)', lineHeight: 1.6 }}>{s.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
