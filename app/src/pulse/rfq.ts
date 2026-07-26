import type { CanonicalProduct } from '../weave/engine';
import { accounts, orders } from '../data/mockData';

export interface RFQLineItem {
  sku_query: string;
  quantity: number;
  target_price?: number;
}

export interface RFQInput {
  lines: RFQLineItem[];
  account_id: string;
  requested_delivery_date: string;
  notes?: string;
}

export interface QuoteLineResult {
  sku_id: string;
  display_name: string;
  quantity: number;
  unit_price: number;
  extended_price: number;
  target_price?: number;
  within_guardrails: boolean;
  availability_status: 'available' | 'partial' | 'short';
  available_qty: number;
  substitute?: {
    sku_id: string;
    display_name: string;
    unit_price: number;
    requires_engineering_signoff: boolean;
  };
  confidence_caveats: string[];
  stale_data_warning: boolean;
}

export interface QuoteResult {
  quote_id: string;
  account_id: string;
  account_name: string;
  created_at: string;
  status: 'draft';
  lines: QuoteLineResult[];
  total_price: number;
  delivery_estimate: string;
  notes: string[];
}

// Mock discount guardrails per account tier
const GUARDRAILS: Record<string, { max_discount: number; min_margin: number }> = {
  Platinum: { max_discount: 0.12, min_margin: 0.22 },
  Gold: { max_discount: 0.08, min_margin: 0.28 },
  Silver: { max_discount: 0.05, min_margin: 0.32 },
  Bronze: { max_discount: 0.03, min_margin: 0.38 },
};

// SKUs flagged as "regulated" — substitutes require engineering sign-off
const REGULATED_SKUS = new Set(['FI-6601', 'IP-1103']);

function findProduct(catalog: CanonicalProduct[], query: string): CanonicalProduct | undefined {
  const q = query.toLowerCase();
  return catalog.find(p =>
    p.canonical_sku_id.toLowerCase().includes(q) ||
    p.display_name.toLowerCase().includes(q) ||
    p.canonical_sku_id.replace('WV-', '').toLowerCase() === q
  );
}

function findSubstitute(catalog: CanonicalProduct[], product: CanonicalProduct, quantity: number): CanonicalProduct | undefined {
  return catalog.find(p =>
    p.category === product.category &&
    p.canonical_sku_id !== product.canonical_sku_id &&
    p.headline_inventory_qty >= quantity
  );
}

export function generateQuote(rfq: RFQInput, catalog: CanonicalProduct[]): QuoteResult {
  const account = accounts.find(a => a.account_id === rfq.account_id);
  if (!account) throw new Error('Account not found');

  const guardrails = GUARDRAILS[account.tier] || GUARDRAILS.Bronze;
  const lines: QuoteLineResult[] = [];
  const notes: string[] = [];

  for (const lineItem of rfq.lines) {
    const product = findProduct(catalog, lineItem.sku_query);
    if (!product) {
      notes.push(`Could not match "${lineItem.sku_query}" to any canonical SKU — line skipped.`);
      continue;
    }

    const basePrice = product.headline_price;
    const caveats: string[] = [];
    let staleWarning = false;

    // Check for stale data
    const srcA = product.sources.find(s => s.source_system === 'A');
    if (srcA && srcA.freshness_label !== 'high') {
      caveats.push(`Source A data is ${srcA.freshness_label} freshness — price may have moved.`);
      staleWarning = true;
    }
    if (product.source_c_hold) {
      caveats.push('Source C data excluded due to schema drift — headline based on A/B only.');
    }
    if (product.has_disagreement) {
      caveats.push('Sources disagree on price or inventory — confirm before committing.');
    }

    // Apply account discount
    const discount = Math.min(guardrails.max_discount, lineItem.target_price
      ? Math.max(0, (basePrice - lineItem.target_price) / basePrice)
      : 0.04);
    const unitPrice = parseFloat((basePrice * (1 - discount)).toFixed(2));
    const withinGuardrails = discount <= guardrails.max_discount;

    // Availability
    let availabilityStatus: 'available' | 'partial' | 'short';
    let sub: QuoteLineResult['substitute'];
    if (product.headline_inventory_qty >= lineItem.quantity) {
      availabilityStatus = 'available';
    } else if (product.headline_inventory_qty >= lineItem.quantity * 0.5) {
      availabilityStatus = 'partial';
      caveats.push(`Only ${product.headline_inventory_qty} units available vs ${lineItem.quantity} requested.`);
      const substituteProd = findSubstitute(catalog, product, lineItem.quantity);
      if (substituteProd) {
        sub = {
          sku_id: substituteProd.canonical_sku_id,
          display_name: substituteProd.display_name,
          unit_price: substituteProd.headline_price,
          requires_engineering_signoff: REGULATED_SKUS.has(substituteProd.canonical_sku_id.replace('WV-', '')),
        };
      }
    } else {
      availabilityStatus = 'short';
      caveats.push(`Inventory short: only ${product.headline_inventory_qty} available.`);
      const substituteProd = findSubstitute(catalog, product, lineItem.quantity);
      if (substituteProd) {
        sub = {
          sku_id: substituteProd.canonical_sku_id,
          display_name: substituteProd.display_name,
          unit_price: substituteProd.headline_price,
          requires_engineering_signoff: REGULATED_SKUS.has(substituteProd.canonical_sku_id.replace('WV-', '')),
        };
        caveats.push(`Substitute proposed: ${substituteProd.display_name}`);
        if (sub?.requires_engineering_signoff) {
          caveats.push('⚠ Substitute is in a regulated category — requires engineering sign-off.');
          notes.push(`Engineering sign-off required for substitute on line ${lineItem.sku_query}.`);
        }
      }
    }

    lines.push({
      sku_id: product.canonical_sku_id,
      display_name: product.display_name,
      quantity: lineItem.quantity,
      unit_price: unitPrice,
      extended_price: parseFloat((unitPrice * lineItem.quantity).toFixed(2)),
      target_price: lineItem.target_price,
      within_guardrails: withinGuardrails,
      availability_status: availabilityStatus,
      available_qty: product.headline_inventory_qty,
      substitute: sub,
      confidence_caveats: caveats,
      stale_data_warning: staleWarning,
    });
  }

  const total = lines.reduce((sum, l) => sum + l.extended_price, 0);
  const deliveryDays = lines.some(l => l.availability_status === 'short') ? '21–28 business days' : '5–10 business days';

  return {
    quote_id: `QT-${Date.now().toString().slice(-6)}`,
    account_id: rfq.account_id,
    account_name: account.name,
    created_at: new Date().toISOString(),
    status: 'draft',
    lines,
    total_price: parseFloat(total.toFixed(2)),
    delivery_estimate: deliveryDays,
    notes,
  };
}

// ─── Channel Intelligence ────────────────────────────────────────────────────

export interface AccountIntelligence {
  account_id: string;
  account_name: string;
  channel_type: string;
  region: string;
  tier: string;
  primary_rep: string;
  total_orders: number;
  win_rate: number;
  avg_response_time: number;
  last_order_date: string | null;
  at_risk: boolean;
  churn_risk_reason: string | null;
  recommended_action: string | null;
  purchase_history: { sku_id: string; quantity: number; status: string; date: string }[];
}

export function buildChannelIntelligence(): AccountIntelligence[] {
  return accounts.map(account => {
    const acctOrders = orders.filter(o => o.account_id === account.account_id);
    const total = acctOrders.length;
    const won = acctOrders.filter(o => o.status === 'won' || o.status === 'fulfilled').length;
    const winRate = total > 0 ? Math.round((won / total) * 100) : 0;
    const avgResponseTime = total > 0
      ? parseFloat((acctOrders.reduce((s, o) => s + o.quote_response_time, 0) / total).toFixed(1))
      : 0;
    const lastOrder = acctOrders.length > 0
      ? acctOrders.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0]
      : null;

    // Historical baseline orders (older than 60 days)
    const cutoff = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
    const historicalOrders = acctOrders.filter(o => new Date(o.created_at) < cutoff);
    const recentOrders = acctOrders.filter(o => new Date(o.created_at) >= cutoff);

    const historicalWinRate = historicalOrders.length > 0
      ? historicalOrders.filter(o => o.status === 'won' || o.status === 'fulfilled').length / historicalOrders.length
      : null;
    const historicalAvgRT = historicalOrders.length > 0
      ? historicalOrders.reduce((s, o) => s + o.quote_response_time, 0) / historicalOrders.length
      : null;

    let atRisk = false;
    let churnRiskReason: string | null = null;
    let recommendedAction: string | null = null;

    // Churn signal: no recent orders + win rate dropped + response time worsened
    const daysSinceLastOrder = lastOrder
      ? Math.floor((Date.now() - new Date(lastOrder.created_at).getTime()) / (24 * 60 * 60 * 1000))
      : 999;

    if (daysSinceLastOrder > 45 && total > 0) {
      atRisk = true;
      churnRiskReason = `No orders in ${daysSinceLastOrder} days — order cadence has dropped.`;
      recommendedAction = `Re-engage ${account.name}: last activity ${daysSinceLastOrder} days ago. Consider a proactive outreach with current pricing.`;
    } else if (historicalWinRate !== null && winRate / 100 < historicalWinRate - 0.25) {
      atRisk = true;
      churnRiskReason = `Win rate dropped from ${Math.round(historicalWinRate * 100)}% (historical) to ${winRate}% (recent).`;
      recommendedAction = `Win rate for ${account.name} has worsened — review last ${recentOrders.length} lost RFQs for pricing or lead-time issues.`;
    } else if (historicalAvgRT !== null && avgResponseTime > historicalAvgRT + 3) {
      atRisk = true;
      churnRiskReason = `Average quote response time increased from ${historicalAvgRT.toFixed(1)}d to ${avgResponseTime}d.`;
      recommendedAction = `Response time to ${account.name}'s last ${recentOrders.length} RFQs averaged ${avgResponseTime}d vs ${historicalAvgRT.toFixed(1)}d historical norm — consider reaching out.`;
    }

    return {
      account_id: account.account_id,
      account_name: account.name,
      channel_type: account.channel_type,
      region: account.region,
      tier: account.tier,
      primary_rep: account.primary_rep,
      total_orders: total,
      win_rate: winRate,
      avg_response_time: avgResponseTime,
      last_order_date: lastOrder ? lastOrder.created_at : null,
      at_risk: atRisk,
      churn_risk_reason: churnRiskReason,
      recommended_action: recommendedAction,
      purchase_history: acctOrders.map(o => ({
        sku_id: o.sku_ids[0],
        quantity: o.quantity,
        status: o.status,
        date: o.created_at,
      })),
    };
  });
}
