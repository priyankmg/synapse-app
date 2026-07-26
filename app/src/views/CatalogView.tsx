import { useState, useMemo } from 'react';
import { buildCanonicalCatalog, type CanonicalProduct, type DataIssue } from '../weave/engine';
import { type Persona } from '../App';

interface Props {
  persona: Persona;
  onSelectProduct: (p: CanonicalProduct) => void;
  schemaDrift: boolean;
  setSchemaDrift: (v: boolean) => void;
}

function IssuesPanel({ issues }: { issues: DataIssue[] }) {
  if (issues.length === 0) return null;
  return (
    <div className="issues-panel fade-in mb24">
      <div className="issues-panel-header">
        <div className="issues-panel-title">
          <span className="pulse-dot" />
          Data Issues — {issues.length} Active
        </div>
        <span className="badge badge-orange">{issues.length} Error{issues.length > 1 ? 's' : ''}</span>
      </div>
      {issues.slice(0, 5).map(issue => (
        <div key={issue.id} className="issue-row">
          <div className="issue-sku">{issue.sku_id} · Source {issue.source} · Schema Drift</div>
          <div className="issue-msg">{issue.message}</div>
          <div className="issue-detail">
            <span style={{ color: '#0A7A77' }}>Expected: {issue.expected_field}</span><br />
            <span style={{ color: 'var(--accent-dim)' }}>Received: {issue.received_field}</span>
          </div>
          <div style={{ marginTop: 6, fontSize: 11, fontFamily: 'IBM Plex Mono', color: 'var(--muted-l)' }}>
            Detected: {new Date(issue.timestamp).toLocaleTimeString()} · Ingestion rejected · Canonical record flagged
          </div>
        </div>
      ))}
    </div>
  );
}

function ConfChip({ score }: { score: number }) {
  const cls = score >= 70 ? 'conf-chip-high' : score >= 40 ? 'conf-chip-medium' : 'conf-chip-low';
  const label = score >= 70 ? 'High' : score >= 40 ? 'Med' : 'Low';
  return <span className={`conf-chip ${cls}`}>{label} ({score})</span>;
}

export function CatalogView({ persona, onSelectProduct, schemaDrift, setSchemaDrift }: Props) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');

  const { catalog, issues } = useMemo(() => buildCanonicalCatalog(schemaDrift), [schemaDrift]);
  const categories = ['All', ...Array.from(new Set(catalog.map(p => p.category)))];

  const filtered = useMemo(() => catalog.filter(p => {
    const q = search.toLowerCase();
    return (!q || p.display_name.toLowerCase().includes(q) || p.canonical_sku_id.toLowerCase().includes(q))
      && (catFilter === 'All' || p.category === catFilter);
  }), [catalog, search, catFilter]);

  return (
    <div className="page">
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div className="page-tag">Weave · Canonical Catalog</div>
        <h1 className="page-title">Catalog search + account context</h1>
        <p className="page-sub">
          {persona === 'rep' && 'One canonical record per SKU, aggregated from 3 source systems (API, warehouse batch, report file). Click a product to drill into per-source values, timestamps, and confidence.'}
          {persona === 'distributor' && 'Live inventory and pricing from TE\'s unified data layer. Confidence score reflects data freshness and source reliability.'}
          {persona === 'solution-center' && 'Unified catalog for account support. Click any product for full source breakdown.'}
        </p>
      </div>

      {/* Demo control strip */}
      <div className="demo-strip">
        <div>
          <div className="demo-strip-label">Demo Control</div>
          <div className="demo-strip-title">Simulate Source C Schema Drift</div>
          <div className="demo-strip-desc">
            Triggers a file drop where <code>stock_level</code> → <code>qty_cases</code> (case-of-100). Ingestion is rejected and SKUs are flagged.
          </div>
        </div>
        <div className="toggle-wrap">
          <div className={`toggle-track ${schemaDrift ? 'on' : ''}`} onClick={() => setSchemaDrift(!schemaDrift)}>
            <div className="toggle-thumb" />
          </div>
          <span className="toggle-lbl">{schemaDrift ? 'DRIFT ACTIVE' : 'Normal'}</span>
        </div>
      </div>

      {schemaDrift && <IssuesPanel issues={issues} />}

      {/* Stats */}
      <div className="stat-strip">
        <div className="stat-cell">
          <div className="stat-num">{catalog.length}</div>
          <div className="stat-lbl">Canonical SKUs</div>
        </div>
        <div className="stat-cell">
          <div className="stat-num">3</div>
          <div className="stat-lbl">Source systems</div>
        </div>
        <div className="stat-cell">
          <div className="stat-num" style={{ color: catalog.filter(p => p.has_disagreement).length > 0 ? '#8B6914' : undefined }}>
            {catalog.filter(p => p.has_disagreement).length}
          </div>
          <div className="stat-lbl">Source disagreements</div>
        </div>
        <div className="stat-cell">
          <div className="stat-num" style={{ color: issues.length > 0 ? 'var(--accent-dim)' : undefined }}>
            {issues.length}
          </div>
          <div className="stat-lbl">Data issues</div>
        </div>
      </div>

      {/* Search + filter */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        <input
          className="search-bar"
          style={{ marginBottom: 0, flex: 1 }}
          placeholder="Search by SKU, name, or category..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select
          className="form-select"
          style={{ background: 'white', flexShrink: 0, padding: '9px 14px' }}
          value={catFilter}
          onChange={e => setCatFilter(e.target.value)}
        >
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {/* Card grid */}
      <div className="catalog-grid">
        {filtered.map(product => {
          const srcA = product.sources.find(s => s.source_system === product.headline_source);
          return (
            <div key={product.canonical_sku_id} className="product-card" onClick={() => onSelectProduct(product)}>
              <span className="product-card-category">{product.category}</span>
              <div className="product-card-name">{product.display_name}</div>
              <div className="product-card-sku">{product.canonical_sku_id}</div>
              {product.has_disagreement && (
                <div className="product-card-disagree">⚠ Source disagreement</div>
              )}
              {product.source_c_hold && (
                <div style={{ fontSize: 10, fontFamily: 'IBM Plex Mono', color: 'var(--accent-dim)', marginTop: 4 }}>
                  Source C hold
                </div>
              )}
              <div className="product-card-footer">
                <div className="product-card-price">${product.headline_price.toFixed(2)}</div>
                <ConfChip score={srcA?.confidence_score ?? 0} />
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">No products match your search.</div>
      )}
    </div>
  );
}
