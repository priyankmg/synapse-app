import { type CanonicalProduct, type SourceRecord } from '../weave/engine';
import { type Persona } from '../App';
import { ConfidenceBadge } from '../components/ConfidenceBadge';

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

function SourceCard({ src, isHeadline }: { src: SourceRecord; isHeadline: boolean }) {
  const srcClass = src.source_system === 'A' ? 'source-a' : src.source_system === 'B' ? 'source-b' : 'source-c';
  const ringClass = src.confidence_score >= 70 ? 'conf-ring-high' : src.confidence_score >= 40 ? 'conf-ring-medium' : 'conf-ring-low';

  return (
    <div className={`source-card ${srcClass} ${src.drift_flag ? 'source-card-drifted' : ''}`}>
      <div className="source-label">
        <span>{SOURCE_LABELS[src.source_system]}</span>
        <div className="flex-row" style={{ gap: 6 }}>
          {isHeadline && !src.drift_flag && (
            <span className="badge badge-cyan" style={{ fontSize: 9 }}>HEADLINE</span>
          )}
          {src.drift_flag && (
            <span className="badge badge-orange" style={{ fontSize: 9 }}>SCHEMA HOLD</span>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 22, fontFamily: 'IBM Plex Mono', fontWeight: 600 }}>
            {src.drift_flag ? '—' : `$${src.source_price.toFixed(2)}`}
          </div>
          <div style={{ fontSize: 12, color: 'var(--muted-d)', marginTop: 2 }}>
            {src.drift_flag ? 'excluded from headline' : 'unit price'}
          </div>
        </div>
        <div className={`conf-ring ${ringClass}`}>{src.confidence_score}</div>
      </div>

      <div className="source-field">
        <span className="source-field-key">Inventory</span>
        <span className="source-field-val">
          {src.drift_flag ? <span style={{ color: 'var(--accent)' }}>REJECTED</span> : `${src.source_inventory_qty.toLocaleString()} ea`}
        </span>
      </div>
      <div className="source-field">
        <span className="source-field-key">Last updated</span>
        <span className="source-field-val">{freshnessAgo(src.source_timestamp)}</span>
      </div>
      <div className="source-field">
        <span className="source-field-key">Freshness</span>
        <span className="source-field-val" style={{
          color: src.freshness_label === 'high' ? 'var(--cyan)' : src.freshness_label === 'medium' ? '#F5B041' : 'var(--accent)',
        }}>
          {src.freshness_label.toUpperCase()}
        </span>
      </div>
      <div className="source-field">
        <span className="source-field-key">Delivery</span>
        <span className="source-field-val" style={{ fontSize: 11 }}>{INGESTION_LABELS[src.ingestion_method]}</span>
      </div>

      {src.drift_flag && (
        <div style={{ marginTop: 12, background: 'rgba(255,90,41,0.08)', border: '1px solid rgba(255,90,41,0.2)', borderRadius: 4, padding: '10px 12px', fontSize: 12, color: 'var(--muted-d)', lineHeight: 1.5 }}>
          <div style={{ color: 'var(--accent)', fontFamily: 'IBM Plex Mono', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>
            Schema Drift Detected
          </div>
          Expected <span style={{ color: 'var(--cyan)' }}>stock_level</span> — received <span style={{ color: 'var(--accent)' }}>qty_cases</span> (case-of-100). Ingestion rejected; value excluded from headline.
        </div>
      )}
    </div>
  );
}

export function ProductDetailView({ product, persona, onBack, onLaunchRFQ }: Props) {
  return (
    <div className="page fade-in">
      <div className="detail-header">
        <button className="detail-back" onClick={onBack}>← Back to catalog</button>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <span className="sku-id" style={{ fontSize: 13 }}>{product.canonical_sku_id}</span>
            <span className="category-pill">{product.category}</span>
            {product.has_disagreement && <span className="badge badge-yellow">Source Disagreement</span>}
            {product.source_c_hold && <span className="badge badge-orange">Source C Hold</span>}
          </div>
          <h2 style={{ fontSize: 26, fontWeight: 700, color: 'var(--paper)' }}>{product.display_name}</h2>
        </div>
        {persona === 'rep' && onLaunchRFQ && (
          <button className="btn-primary" onClick={onLaunchRFQ}>
            Launch RFQ →
          </button>
        )}
      </div>

      {/* Headline summary */}
      <div className="card" style={{ padding: '20px 24px', marginBottom: 24, display: 'flex', gap: 40, alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted-d)', marginBottom: 6 }}>
            Headline Price
          </div>
          <div style={{ fontSize: 32, fontFamily: 'IBM Plex Mono', fontWeight: 700 }}>
            ${product.headline_price.toFixed(2)}
          </div>
          <div style={{ fontSize: 12, color: 'var(--muted-d)', marginTop: 4 }}>
            From Source {product.headline_source} · highest confidence
          </div>
        </div>
        <div>
          <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted-d)', marginBottom: 6 }}>
            Headline Inventory
          </div>
          <div style={{ fontSize: 32, fontFamily: 'IBM Plex Mono', fontWeight: 700 }}>
            {product.headline_inventory_qty.toLocaleString()}
          </div>
          <div style={{ fontSize: 12, color: 'var(--muted-d)', marginTop: 4 }}>units available</div>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted-d)', marginBottom: 10 }}>
            Source Confidence
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            {product.sources.map(src => (
              <div key={src.source_system} style={{ textAlign: 'center' }}>
                <ConfidenceBadge score={src.confidence_score} />
                <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 10, color: 'var(--muted-d)', marginTop: 4 }}>
                  SRC {src.source_system}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="section-title">Per-Source Records</div>
      <div className="source-grid">
        {product.sources.map(src => (
          <SourceCard
            key={src.source_system}
            src={src}
            isHeadline={src.source_system === product.headline_source}
          />
        ))}
      </div>

      {product.has_disagreement && (
        <div style={{ marginTop: 16, background: 'rgba(245,180,65,0.06)', border: '1px solid rgba(245,180,65,0.2)', borderRadius: 6, padding: '14px 18px' }}>
          <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#F5B041', marginBottom: 6 }}>
            Source Disagreement Detected
          </div>
          <div style={{ fontSize: 13, color: 'var(--muted-d)', lineHeight: 1.6 }}>
            Price or inventory values differ by more than the confidence threshold across active sources. The headline value reflects the highest-confidence source. Verify with Source A before committing to a quote.
          </div>
        </div>
      )}

      <div className="section-title" style={{ marginTop: 32 }}>Confidence Scoring Logic</div>
      <div className="card" style={{ padding: '16px 20px' }}>
        <div style={{ fontSize: 13, color: 'var(--muted-d)', lineHeight: 1.7 }}>
          <strong style={{ color: 'var(--paper)' }}>Confidence = Freshness × Source Reliability.</strong>{' '}
          Static reliability weights: API (0.9), Warehouse Batch (0.7), File Report (0.5).
          Freshness: &lt;1h = 1.0, &lt;24h = 0.6, &gt;24h = 0.2.
          In production, the reliability weights would be learned from a shadow-mode model over time.
        </div>
      </div>
    </div>
  );
}
