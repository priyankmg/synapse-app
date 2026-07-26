import { useState, useMemo } from 'react';
import { buildCanonicalCatalog, type CanonicalProduct, type DataIssue } from '../weave/engine';
import { type Persona } from '../App';

interface Props {
  persona: Persona;
  onSelectProduct: (p: CanonicalProduct) => void;
  schemaDrift: boolean;
  setSchemaDrift: (v: boolean) => void;
}

function freshnessAgo(ts: string) {
  const ms = Date.now() - new Date(ts).getTime();
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  if (h >= 24) return `${Math.floor(h / 24)}d ago`;
  if (h > 0) return `${h}h ${m}m ago`;
  return `${m}m ago`;
}

function IssuesPanel({ issues }: { issues: DataIssue[] }) {
  if (issues.length === 0) return null;
  return (
    <div className="issues-panel fade-in mb24">
      <div className="issues-panel-header">
        <div className="issues-panel-title">
          <span className="pulse-pulse" />
          Data Issues — {issues.length} Active
        </div>
        <span className="badge badge-orange">{issues.length} ERROR{issues.length > 1 ? 'S' : ''}</span>
      </div>
      {issues.slice(0, 5).map(issue => (
        <div key={issue.id} className="issue-row">
          <div className="issue-sku">{issue.sku_id} · Source {issue.source} · {issue.issue_type.replace('_', ' ').toUpperCase()}</div>
          <div className="issue-msg">{issue.message}</div>
          <div className="issue-detail">
            <div className="issue-expected">Expected: {issue.expected_field}</div>
            <div className="issue-received">Received: {issue.received_field}</div>
          </div>
          <div style={{ marginTop: 6, fontSize: 11, fontFamily: 'IBM Plex Mono', color: 'var(--muted-d)' }}>
            Detected: {new Date(issue.timestamp).toLocaleTimeString()} · Ingestion rejected · Canonical record flagged
          </div>
        </div>
      ))}
      {issues.length > 5 && (
        <div style={{ padding: '12px 20px', fontSize: 12, color: 'var(--muted-d)', fontFamily: 'IBM Plex Mono' }}>
          +{issues.length - 5} more issues
        </div>
      )}
    </div>
  );
}

export function CatalogView({ persona, onSelectProduct, schemaDrift, setSchemaDrift }: Props) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');

  const { catalog, issues } = useMemo(
    () => buildCanonicalCatalog(schemaDrift),
    [schemaDrift]
  );

  const categories = ['All', ...Array.from(new Set(catalog.map(p => p.category)))];

  const filtered = useMemo(() => {
    return catalog.filter(p => {
      const q = search.toLowerCase();
      const matchSearch = !q || p.display_name.toLowerCase().includes(q) || p.canonical_sku_id.toLowerCase().includes(q);
      const matchCat = catFilter === 'All' || p.category === catFilter;
      return matchSearch && matchCat;
    });
  }, [catalog, search, catFilter]);

  const headlineSource = (p: CanonicalProduct) => p.sources.find(s => s.source_system === p.headline_source);

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-tag">Weave · Canonical Catalog</div>
        <div className="page-title">Product Catalog</div>
        <div className="page-sub">
          {persona === 'rep' && 'Canonical products unified from ERP, PLM, and file sources. Click any row to inspect per-source records.'}
          {persona === 'distributor' && 'Live inventory and pricing from TE\'s unified data layer. Confidence score reflects data freshness.'}
          {persona === 'solution-center' && 'Unified product catalog. Click any product to view full source breakdown.'}
        </div>
      </div>

      {/* Demo Control Panel */}
      <div className="demo-panel">
        <div>
          <div className="demo-panel-label">Demo Control Panel</div>
          <div className="demo-panel-title">Source C Schema Drift Simulation</div>
          <div className="demo-panel-desc">
            Simulates a Source C file drop where <span className="mono-sm" style={{ color: 'var(--paper)' }}>stock_level</span> has been renamed to{' '}
            <span className="mono-sm" style={{ color: 'var(--accent)' }}>qty_cases</span> (unit: case-of-100). Ingestion is rejected and SKUs are flagged.
          </div>
        </div>
        <div className="toggle-wrap">
          <div
            className={`toggle-track ${schemaDrift ? 'on' : ''}`}
            onClick={() => setSchemaDrift(!schemaDrift)}
          >
            <div className="toggle-thumb" />
          </div>
          <span className="toggle-label">{schemaDrift ? 'DRIFT ACTIVE' : 'Normal'}</span>
        </div>
      </div>

      {schemaDrift && <IssuesPanel issues={issues} />}

      <div className="stat-strip mb24">
        <div className="stat-cell">
          <div className="stat-num">{catalog.length}</div>
          <div className="stat-lbl">Canonical SKUs</div>
        </div>
        <div className="stat-cell">
          <div className="stat-num">3</div>
          <div className="stat-lbl">Source Systems</div>
        </div>
        <div className="stat-cell">
          <div className="stat-num" style={{ color: catalog.filter(p => p.has_disagreement).length > 0 ? '#F5B041' : 'var(--paper)' }}>
            {catalog.filter(p => p.has_disagreement).length}
          </div>
          <div className="stat-lbl">Source Disagreements</div>
        </div>
        <div className="stat-cell">
          <div className="stat-num" style={{ color: schemaDrift && issues.length > 0 ? 'var(--accent)' : 'var(--paper)' }}>
            {issues.length}
          </div>
          <div className="stat-lbl">Data Issues</div>
        </div>
      </div>

      <div className="catalog-controls">
        <input
          className="search-input"
          placeholder="Search by SKU or name..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select
          className="filter-select"
          value={catFilter}
          onChange={e => setCatFilter(e.target.value)}
        >
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      <table className="catalog-table">
        <thead>
          <tr>
            <th>SKU</th>
            <th>Product</th>
            <th>Category</th>
            <th>Price</th>
            <th>Inventory</th>
            <th>Best Source</th>
            <th>Confidence</th>
            <th>Updated</th>
            <th>Flags</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map(product => {
            const src = headlineSource(product);
            const confCls = (src?.confidence_score ?? 0) >= 70 ? 'conf-high' : (src?.confidence_score ?? 0) >= 40 ? 'conf-medium' : 'conf-low';
            return (
              <tr key={product.canonical_sku_id} onClick={() => onSelectProduct(product)}>
                <td><span className="sku-id">{product.canonical_sku_id}</span></td>
                <td><span className="product-name">{product.display_name}</span></td>
                <td><span className="category-pill">{product.category}</span></td>
                <td>
                  <span style={{ fontFamily: 'IBM Plex Mono', fontSize: 14 }}>
                    ${product.headline_price.toFixed(2)}
                  </span>
                </td>
                <td>
                  <span style={{ fontFamily: 'IBM Plex Mono', fontSize: 13 }}>
                    {product.headline_inventory_qty.toLocaleString()}
                  </span>
                </td>
                <td>
                  <span className={`badge ${product.headline_source === 'A' ? 'badge-cyan' : product.headline_source === 'B' ? 'badge-yellow' : 'badge-purple'}`}>
                    SRC {product.headline_source}
                  </span>
                </td>
                <td>
                  <div className="confidence-bar-wrap">
                    <div className="confidence-bar">
                      <div className={`confidence-fill ${confCls}`} style={{ width: `${src?.confidence_score ?? 0}%` }} />
                    </div>
                    <span style={{ fontFamily: 'IBM Plex Mono', fontSize: 11, color: 'var(--muted-d)', minWidth: 22 }}>
                      {src?.confidence_score ?? 0}
                    </span>
                  </div>
                </td>
                <td>
                  <span style={{ fontFamily: 'IBM Plex Mono', fontSize: 11, color: 'var(--muted-d)' }}>
                    {src ? freshnessAgo(src.source_timestamp) : '—'}
                  </span>
                </td>
                <td>
                  <div className="flex-row" style={{ gap: 4 }}>
                    {product.has_disagreement && <span className="badge badge-yellow">Disagree</span>}
                    {product.source_c_hold && <span className="badge badge-orange">Hold</span>}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {filtered.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">◎</div>
          No products match your search.
        </div>
      )}
    </div>
  );
}
