import { type CanonicalProduct, type SourceRecord } from '../weave/engine';
import { type Persona } from '../App';

interface Props {
  product: CanonicalProduct;
  persona: Persona;
  onBack: () => void;
  onLaunchRFQ?: () => void;
}

const SOURCE_LABELS: Record<string, string> = {
  A: 'Source A — API (ERP/PLM)',
  B: 'Source B — Warehouse Batch',
  C: 'Source C — File Report',
};

const INGESTION_LABELS: Record<string, string> = {
  api: 'API · near-real-time',
  warehouse_batch: 'Warehouse batch · nightly',
  file_report: 'File report · periodic',
};

function freshnessAgo(ts: string) {
  const ms = Date.now() - new Date(ts).getTime();
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  if (h >= 24) return `${Math.floor(h / 24)}d ${h % 24}h ago`;
  if (h > 0) return `${h}h ${m}m ago`;
  return `${m}m ago`;
}

function ConfRing({ score }: { score: number }) {
  const cls = score >= 70 ? 'conf-ring-high' : score >= 40 ? 'conf-ring-medium' : 'conf-ring-low';
  return <div className={`conf-ring ${cls}`}>{score}</div>;
}

function SourceCard({ src, isHeadline }: { src: SourceRecord; isHeadline: boolean }) {
  const srcCls = src.source_system === 'A' ? 'source-a' : src.source_system === 'B' ? 'source-b' : 'source-c';
  const driftedCls = src.drift_flag ? 'drifted' : '';

  return (
    <div className={`source-card ${srcCls} ${driftedCls}`}>
      <div className="source-card-label">
        <span>{SOURCE_LABELS[src.source_system]}</span>
        <div className="flex-row" style={{ gap: 4 }}>
          {isHeadline && !src.drift_flag && <span className="badge badge-ink" style={{ fontSize: 9 }}>Headline</span>}
          {src.drift_flag && <span className="badge badge-orange" style={{ fontSize: 9 }}>Schema Hold</span>}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div className="source-price">
          {src.drift_flag ? <span style={{ color: 'var(--accent-dim)', fontSize: 16 }}>Excluded</span> : `$${src.source_price.toFixed(2)}`}
        </div>
        <ConfRing score={src.confidence_score} />
      </div>

      <div className="source-row">
        <span className="source-row-key">Inventory</span>
        <span className="source-row-val">
          {src.drift_flag
            ? <span style={{ color: 'var(--accent-dim)' }}>REJECTED</span>
            : `${src.source_inventory_qty.toLocaleString()} ea`}
        </span>
      </div>
      <div className="source-row">
        <span className="source-row-key">Last updated</span>
        <span className="source-row-val">{freshnessAgo(src.source_timestamp)}</span>
      </div>
      <div className="source-row">
        <span className="source-row-key">Freshness</span>
        <span className="source-row-val" style={{
          color: src.freshness_label === 'high' ? '#0A7A77' : src.freshness_label === 'medium' ? '#8B6914' : 'var(--accent-dim)',
        }}>
          {src.freshness_label.charAt(0).toUpperCase() + src.freshness_label.slice(1)}
        </span>
      </div>
      <div className="source-row">
        <span className="source-row-key">Delivery</span>
        <span className="source-row-val" style={{ fontSize: 10 }}>{INGESTION_LABELS[src.ingestion_method]}</span>
      </div>

      {src.drift_flag && (
        <div style={{ marginTop: 12, background: 'rgba(255,90,41,0.06)', border: '1px solid rgba(255,90,41,0.18)', borderRadius: 4, padding: '10px 12px', fontSize: 11, lineHeight: 1.6, fontFamily: 'IBM Plex Mono' }}>
          <div style={{ color: 'var(--accent-dim)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.08em', fontSize: 10 }}>Schema Drift Detected</div>
          Expected <span style={{ color: '#0A7A77' }}>stock_level</span> — received <span style={{ color: 'var(--accent-dim)' }}>qty_cases</span> (case-of-100). Ingestion rejected.
        </div>
      )}
    </div>
  );
}

export function ProductDetailView({ product, persona, onBack, onLaunchRFQ }: Props) {
  return (
    <div className="page fade-in">
      <button className="detail-back" onClick={onBack}>← Back to catalog</button>

      <div className="detail-header-row">
        <div>
          <div className="flex-row mb8">
            <span className="mono-xs" style={{ color: 'var(--muted-l)' }}>{product.canonical_sku_id}</span>
            <span className="badge badge-ink" style={{ fontSize: 9 }}>{product.category}</span>
            {product.has_disagreement && <span className="badge badge-yellow">Source disagreement</span>}
            {product.source_c_hold && <span className="badge badge-orange">Source C hold</span>}
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 0 }}>{product.display_name}</h1>
        </div>
        {persona === 'rep' && onLaunchRFQ && (
          <button className="btn-primary" onClick={onLaunchRFQ}>Launch RFQ →</button>
        )}
      </div>

      {/* Headline strip */}
      <div className="headline-strip">
        <div className="headline-block">
          <div className="headline-label">Headline Price</div>
          <div className="headline-value">${product.headline_price.toFixed(2)}</div>
          <div className="headline-sub">From Source {product.headline_source} · highest confidence</div>
        </div>
        <div className="headline-block">
          <div className="headline-label">Headline Inventory</div>
          <div className="headline-value">{product.headline_inventory_qty.toLocaleString()}</div>
          <div className="headline-sub">units available</div>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <div className="headline-label" style={{ marginBottom: 8 }}>Source Confidence</div>
          <div className="flex-row" style={{ gap: 12 }}>
            {product.sources.map(src => (
              <div key={src.source_system} style={{ textAlign: 'center' }}>
                <ConfRing score={src.confidence_score} />
                <div className="mono-xs" style={{ color: 'var(--muted-l)', marginTop: 4 }}>Src {src.source_system}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Per-source records */}
      <div className="section-title">Per-Source Records</div>
      <div className="source-grid">
        {product.sources.map(src => (
          <SourceCard key={src.source_system} src={src} isHeadline={src.source_system === product.headline_source} />
        ))}
      </div>

      {product.has_disagreement && (
        <div style={{ marginTop: 12, background: 'rgba(245,180,65,0.06)', border: '1px solid rgba(245,180,65,0.2)', borderRadius: 6, padding: '14px 18px' }}>
          <div className="mono-xs" style={{ color: '#8B6914', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Source Disagreement</div>
          <div className="text-sm" style={{ color: 'var(--muted-l)', lineHeight: 1.6 }}>
            Price or inventory values differ across active sources by more than the confidence threshold. Headline reflects the highest-confidence source. Verify with Source A before committing.
          </div>
        </div>
      )}

      {/* Confidence explanation */}
      <div className="section-title mt24">Confidence Scoring</div>
      <div style={{ background: 'var(--white)', border: '1px solid var(--line-l)', borderRadius: 6, padding: '14px 18px', fontSize: 13, color: 'var(--muted-l)', lineHeight: 1.7 }}>
        <strong style={{ color: 'var(--ink)' }}>Confidence = Freshness × Source Reliability.</strong>{' '}
        Reliability weights: API = 0.9, Warehouse Batch = 0.7, File Report = 0.5.
        Freshness: &lt;1h = 1.0 · &lt;24h = 0.6 · &gt;24h = 0.2.
        In production, weights would be learned from a shadow-mode model.
      </div>
    </div>
  );
}
