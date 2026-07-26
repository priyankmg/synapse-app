import { sourceA, sourceB, sourceCNormal, sourceCDrifted } from '../data/mockData';

export type IngestionMethod = 'api' | 'warehouse_batch' | 'file_report';
export type SourceId = 'A' | 'B' | 'C';

export interface SourceRecord {
  source_system: SourceId;
  source_sku_id: string;
  source_price: number;
  source_inventory_qty: number;
  source_timestamp: string;
  ingestion_method: IngestionMethod;
  confidence_score: number;
  freshness_label: 'high' | 'medium' | 'low';
  drift_flag?: boolean;
}

export interface CanonicalProduct {
  canonical_sku_id: string;
  display_name: string;
  category: string;
  headline_price: number;
  headline_inventory_qty: number;
  headline_source: SourceId;
  sources: SourceRecord[];
  has_disagreement: boolean;
  source_c_hold?: boolean;
}

export interface DataIssue {
  id: string;
  timestamp: string;
  source: SourceId;
  sku_id: string;
  issue_type: 'schema_drift';
  expected_field: string;
  received_field: string;
  severity: 'error';
  message: string;
}

// Source reliability weights (static for prototype)
const RELIABILITY: Record<SourceId, number> = { A: 0.9, B: 0.7, C: 0.5 };

function freshnessScore(timestamp: string): { score: number; label: 'high' | 'medium' | 'low' } {
  const ageMs = Date.now() - new Date(timestamp).getTime();
  const ageHours = ageMs / (1000 * 60 * 60);
  if (ageHours < 1) return { score: 1.0, label: 'high' };
  if (ageHours < 24) return { score: 0.6, label: 'medium' };
  return { score: 0.2, label: 'low' };
}

function confidenceScore(source: SourceId, timestamp: string): number {
  const { score } = freshnessScore(timestamp);
  return Math.round(score * RELIABILITY[source] * 100);
}

export function buildCanonicalCatalog(schemaDrift: boolean): {
  catalog: CanonicalProduct[];
  issues: DataIssue[];
} {
  const sourceC = schemaDrift ? sourceCDrifted : sourceCNormal;
  const issues: DataIssue[] = [];

  // Build a map: sku_id → canonical product
  const map = new Map<string, CanonicalProduct>();

  // Process Source A
  for (const item of sourceA) {
    const ts = item.updated_at;
    const fresh = freshnessScore(ts);
    const srcRecord: SourceRecord = {
      source_system: 'A',
      source_sku_id: item.sku_id,
      source_price: item.price,
      source_inventory_qty: item.inventory_qty,
      source_timestamp: ts,
      ingestion_method: 'api',
      confidence_score: confidenceScore('A', ts),
      freshness_label: fresh.label,
    };
    map.set(item.sku_id, {
      canonical_sku_id: `WV-${item.sku_id}`,
      display_name: item.name,
      category: item.category,
      headline_price: item.price,
      headline_inventory_qty: item.inventory_qty,
      headline_source: 'A',
      sources: [srcRecord],
      has_disagreement: false,
    });
  }

  // Process Source B
  for (const item of sourceB) {
    const existing = map.get(item.sku_id);
    if (!existing) continue;
    const ts = item.updated_at;
    const fresh = freshnessScore(ts);
    const srcRecord: SourceRecord = {
      source_system: 'B',
      source_sku_id: item.sku_id,
      source_price: item.price,
      source_inventory_qty: item.inventory_qty,
      source_timestamp: ts,
      ingestion_method: 'warehouse_batch',
      confidence_score: confidenceScore('B', ts),
      freshness_label: fresh.label,
    };
    existing.sources.push(srcRecord);
  }

  // Process Source C (with drift detection)
  for (const item of sourceC) {
    const existing = map.get((item as any).sku_id);
    if (!existing) continue;
    const ts = (item as any).updated_at;
    const fresh = freshnessScore(ts);

    if (schemaDrift) {
      // Drift: field `inventory_qty` missing, found `qty_cases` instead
      const issueId = `DRIFT-C-${(item as any).sku_id}`;
      if (!issues.find(i => i.id === issueId)) {
        issues.push({
          id: issueId,
          timestamp: new Date().toISOString(),
          source: 'C',
          sku_id: (item as any).sku_id,
          issue_type: 'schema_drift',
          expected_field: 'stock_level (integer, unit: each)',
          received_field: 'qty_cases (integer, unit: case-of-100)',
          severity: 'error',
          message: `Source C file drop for ${(item as any).sku_id}: expected field 'stock_level' not found. Received 'qty_cases' — unit mismatch (case-of-100 vs each). Ingestion rejected for this SKU; canonical record flagged.`,
        });
      }
      const srcRecord: SourceRecord = {
        source_system: 'C',
        source_sku_id: (item as any).sku_id,
        source_price: (item as any).price,
        source_inventory_qty: 0,
        source_timestamp: ts,
        ingestion_method: 'file_report',
        confidence_score: 0,
        freshness_label: fresh.label,
        drift_flag: true,
      };
      existing.sources.push(srcRecord);
      existing.source_c_hold = true;
    } else {
      const srcRecord: SourceRecord = {
        source_system: 'C',
        source_sku_id: (item as any).sku_id,
        source_price: (item as any).price,
        source_inventory_qty: (item as any).stock_level,
        source_timestamp: ts,
        ingestion_method: 'file_report',
        confidence_score: confidenceScore('C', ts),
        freshness_label: fresh.label,
      };
      existing.sources.push(srcRecord);
    }
  }

  // Compute headline values and disagreement flags
  for (const product of map.values()) {
    // Pick headline: highest confidence * reliability
    let bestScore = -1;
    let bestSource: SourceId = 'A';
    for (const src of product.sources) {
      if (src.drift_flag) continue;
      if (src.confidence_score > bestScore) {
        bestScore = src.confidence_score;
        bestSource = src.source_system;
      }
    }
    const bestSrc = product.sources.find(s => s.source_system === bestSource && !s.drift_flag);
    if (bestSrc) {
      product.headline_price = bestSrc.source_price;
      product.headline_inventory_qty = bestSrc.source_inventory_qty;
      product.headline_source = bestSource;
    }

    // Check for disagreement (price or inventory differs by >5% across non-drifted sources)
    const validSources = product.sources.filter(s => !s.drift_flag);
    if (validSources.length > 1) {
      const prices = validSources.map(s => s.source_price);
      const invQtys = validSources.map(s => s.source_inventory_qty);
      const priceRange = (Math.max(...prices) - Math.min(...prices)) / Math.min(...prices);
      const invRange = (Math.max(...invQtys) - Math.min(...invQtys)) / Math.max(...invQtys);
      product.has_disagreement = priceRange > 0.03 || invRange > 0.1;
    }
  }

  return { catalog: Array.from(map.values()), issues };
}
