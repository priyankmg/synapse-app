// ─── SOURCE A (API-based, freshest) ─────────────────────────────────────────
export const sourceA = [
  { sku_id: "RF-0241", name: "RF Series Connector, SMA Male", category: "RF Connectors", price: 4.82, inventory_qty: 1240, updated_at: new Date(Date.now() - 12 * 60 * 1000).toISOString() },
  { sku_id: "RF-0242", name: "RF Series Connector, SMA Female", category: "RF Connectors", price: 5.10, inventory_qty: 980, updated_at: new Date(Date.now() - 18 * 60 * 1000).toISOString() },
  { sku_id: "RF-0243", name: "RF Series Connector, N-Type Male", category: "RF Connectors", price: 7.45, inventory_qty: 620, updated_at: new Date(Date.now() - 25 * 60 * 1000).toISOString() },
  { sku_id: "IP-1101", name: "IP68 Circular Connector, 4-pin", category: "Circular Connectors", price: 11.20, inventory_qty: 2100, updated_at: new Date(Date.now() - 8 * 60 * 1000).toISOString() },
  { sku_id: "IP-1102", name: "IP68 Circular Connector, 8-pin", category: "Circular Connectors", price: 14.60, inventory_qty: 1850, updated_at: new Date(Date.now() - 10 * 60 * 1000).toISOString() },
  { sku_id: "IP-1103", name: "IP68 Circular Connector, 12-pin", category: "Circular Connectors", price: 18.90, inventory_qty: 440, updated_at: new Date(Date.now() - 15 * 60 * 1000).toISOString() },
  { sku_id: "CA-2201", name: "Cable Assembly, RF Coax 500mm", category: "Cable Assemblies", price: 22.00, inventory_qty: 310, updated_at: new Date(Date.now() - 5 * 60 * 1000).toISOString() },
  { sku_id: "CA-2202", name: "Cable Assembly, RF Coax 1000mm", category: "Cable Assemblies", price: 29.50, inventory_qty: 195, updated_at: new Date(Date.now() - 6 * 60 * 1000).toISOString() },
  { sku_id: "BD-3301", name: "Board-to-Board Connector, 0.5mm pitch", category: "Board Connectors", price: 3.20, inventory_qty: 5400, updated_at: new Date(Date.now() - 20 * 60 * 1000).toISOString() },
  { sku_id: "BD-3302", name: "Board-to-Board Connector, 1.0mm pitch", category: "Board Connectors", price: 3.80, inventory_qty: 4200, updated_at: new Date(Date.now() - 22 * 60 * 1000).toISOString() },
  { sku_id: "PW-4401", name: "Power Connector, 3-pin, 15A", category: "Power Connectors", price: 8.40, inventory_qty: 760, updated_at: new Date(Date.now() - 30 * 60 * 1000).toISOString() },
  { sku_id: "PW-4402", name: "Power Connector, 6-pin, 30A", category: "Power Connectors", price: 13.70, inventory_qty: 520, updated_at: new Date(Date.now() - 35 * 60 * 1000).toISOString() },
  { sku_id: "SC-5501", name: "Sealed Connector Housing, 2-way", category: "Sealed Connectors", price: 6.10, inventory_qty: 1100, updated_at: new Date(Date.now() - 40 * 60 * 1000).toISOString() },
  { sku_id: "SC-5502", name: "Sealed Connector Housing, 4-way", category: "Sealed Connectors", price: 8.90, inventory_qty: 880, updated_at: new Date(Date.now() - 45 * 60 * 1000).toISOString() },
  { sku_id: "FI-6601", name: "Fiber Optic Connector, LC Duplex", category: "Fiber Connectors", price: 19.00, inventory_qty: 230, updated_at: new Date(Date.now() - 50 * 60 * 1000).toISOString() },
];

// ─── SOURCE B (Warehouse batch, stale by ~14h) ────────────────────────────────
const batchOffset = 14 * 60 * 60 * 1000;
export const sourceB = [
  { sku_id: "RF-0241", name: "RF Series Connector, SMA Male", category: "RF Connectors", price: 4.75, inventory_qty: 1290, updated_at: new Date(Date.now() - batchOffset).toISOString() },
  { sku_id: "RF-0242", name: "RF Series Connector, SMA Female", category: "RF Connectors", price: 5.10, inventory_qty: 1010, updated_at: new Date(Date.now() - batchOffset).toISOString() },
  { sku_id: "RF-0243", name: "RF Series Connector, N-Type Male", category: "RF Connectors", price: 7.40, inventory_qty: 650, updated_at: new Date(Date.now() - batchOffset).toISOString() },
  { sku_id: "IP-1101", name: "IP68 Circular Connector, 4-pin", category: "Circular Connectors", price: 11.20, inventory_qty: 2200, updated_at: new Date(Date.now() - batchOffset).toISOString() },
  { sku_id: "IP-1102", name: "IP68 Circular Connector, 8-pin", category: "Circular Connectors", price: 14.55, inventory_qty: 1900, updated_at: new Date(Date.now() - batchOffset).toISOString() },
  { sku_id: "IP-1103", name: "IP68 Circular Connector, 12-pin", category: "Circular Connectors", price: 19.10, inventory_qty: 480, updated_at: new Date(Date.now() - batchOffset).toISOString() },
  { sku_id: "CA-2201", name: "Cable Assembly, RF Coax 500mm", category: "Cable Assemblies", price: 22.50, inventory_qty: 330, updated_at: new Date(Date.now() - batchOffset).toISOString() },
  { sku_id: "CA-2202", name: "Cable Assembly, RF Coax 1000mm", category: "Cable Assemblies", price: 29.50, inventory_qty: 210, updated_at: new Date(Date.now() - batchOffset).toISOString() },
  { sku_id: "BD-3301", name: "Board-to-Board Connector, 0.5mm pitch", category: "Board Connectors", price: 3.20, inventory_qty: 5500, updated_at: new Date(Date.now() - batchOffset).toISOString() },
  { sku_id: "BD-3302", name: "Board-to-Board Connector, 1.0mm pitch", category: "Board Connectors", price: 3.85, inventory_qty: 4300, updated_at: new Date(Date.now() - batchOffset).toISOString() },
  { sku_id: "PW-4401", name: "Power Connector, 3-pin, 15A", category: "Power Connectors", price: 8.40, inventory_qty: 780, updated_at: new Date(Date.now() - batchOffset).toISOString() },
  { sku_id: "PW-4402", name: "Power Connector, 6-pin, 30A", category: "Power Connectors", price: 13.70, inventory_qty: 540, updated_at: new Date(Date.now() - batchOffset).toISOString() },
  { sku_id: "SC-5501", name: "Sealed Connector Housing, 2-way", category: "Sealed Connectors", price: 6.20, inventory_qty: 1150, updated_at: new Date(Date.now() - batchOffset).toISOString() },
  { sku_id: "SC-5502", name: "Sealed Connector Housing, 4-way", category: "Sealed Connectors", price: 9.00, inventory_qty: 900, updated_at: new Date(Date.now() - batchOffset).toISOString() },
  { sku_id: "FI-6601", name: "Fiber Optic Connector, LC Duplex", category: "Fiber Connectors", price: 19.50, inventory_qty: 240, updated_at: new Date(Date.now() - batchOffset).toISOString() },
];

// ─── SOURCE C (File report, oldest + schema drift candidate) ──────────────────
// Note: uses `stock_level` instead of `inventory_qty` in normal mode
// In drift mode, also renames it + changes unit to case-of-100
const reportOffset = 36 * 60 * 60 * 1000;
export const sourceCNormal = [
  { sku_id: "RF-0241", name: "RF Series Connector SMA M", category: "RF", price: 4.80, stock_level: 1180, updated_at: new Date(Date.now() - reportOffset).toISOString() },
  { sku_id: "RF-0242", name: "RF Series Connector SMA F", category: "RF", price: 5.05, stock_level: 960, updated_at: new Date(Date.now() - reportOffset).toISOString() },
  { sku_id: "RF-0243", name: "RF Series Connector N-Type M", category: "RF", price: 7.30, stock_level: 600, updated_at: new Date(Date.now() - reportOffset).toISOString() },
  { sku_id: "IP-1101", name: "Circular IP68 4P", category: "Circular", price: 11.00, stock_level: 2050, updated_at: new Date(Date.now() - reportOffset).toISOString() },
  { sku_id: "IP-1102", name: "Circular IP68 8P", category: "Circular", price: 14.50, stock_level: 1800, updated_at: new Date(Date.now() - reportOffset).toISOString() },
  { sku_id: "IP-1103", name: "Circular IP68 12P", category: "Circular", price: 18.80, stock_level: 420, updated_at: new Date(Date.now() - reportOffset).toISOString() },
  { sku_id: "CA-2201", name: "RF Coax Cable Assy 500", category: "Cable", price: 21.80, stock_level: 300, updated_at: new Date(Date.now() - reportOffset).toISOString() },
  { sku_id: "CA-2202", name: "RF Coax Cable Assy 1000", category: "Cable", price: 29.00, stock_level: 185, updated_at: new Date(Date.now() - reportOffset).toISOString() },
  { sku_id: "BD-3301", name: "B2B Connector 0.5mm", category: "Board", price: 3.15, stock_level: 5300, updated_at: new Date(Date.now() - reportOffset).toISOString() },
  { sku_id: "BD-3302", name: "B2B Connector 1.0mm", category: "Board", price: 3.75, stock_level: 4100, updated_at: new Date(Date.now() - reportOffset).toISOString() },
  { sku_id: "PW-4401", name: "Power Conn 3P 15A", category: "Power", price: 8.30, stock_level: 740, updated_at: new Date(Date.now() - reportOffset).toISOString() },
  { sku_id: "PW-4402", name: "Power Conn 6P 30A", category: "Power", price: 13.50, stock_level: 500, updated_at: new Date(Date.now() - reportOffset).toISOString() },
  { sku_id: "SC-5501", name: "Sealed Housing 2W", category: "Sealed", price: 6.00, stock_level: 1080, updated_at: new Date(Date.now() - reportOffset).toISOString() },
  { sku_id: "SC-5502", name: "Sealed Housing 4W", category: "Sealed", price: 8.80, stock_level: 860, updated_at: new Date(Date.now() - reportOffset).toISOString() },
  { sku_id: "FI-6601", name: "FO Connector LC Duplex", category: "Fiber", price: 18.80, stock_level: 220, updated_at: new Date(Date.now() - reportOffset).toISOString() },
];

// Source C drift: `stock_level` renamed to `qty_cases` (cases of 100)
export const sourceCDrifted = sourceCNormal.map(item => {
  const { stock_level, ...rest } = item as any;
  return { ...rest, qty_cases: Math.ceil(stock_level / 100) };
});

// ─── ACCOUNTS ───────────────────────────────────────────────────────────────
export const accounts = [
  { account_id: "ACC-001", name: "Arrow Electronics", channel_type: "Franchised Distributor", region: "Americas", tier: "Platinum", primary_rep: "Sarah Chen" },
  { account_id: "ACC-002", name: "Avnet Inc.", channel_type: "Franchised Distributor", region: "Americas", tier: "Platinum", primary_rep: "Sarah Chen" },
  { account_id: "ACC-003", name: "Mouser Electronics", channel_type: "Independent Distributor", region: "Americas", tier: "Gold", primary_rep: "James Park" },
  { account_id: "ACC-004", name: "Future Electronics", channel_type: "Franchised Distributor", region: "EMEA", tier: "Gold", primary_rep: "Laura Bauer" },
  { account_id: "ACC-005", name: "RS Components", channel_type: "Online", region: "EMEA", tier: "Silver", primary_rep: "Laura Bauer" },
  { account_id: "ACC-006", name: "TTI Inc.", channel_type: "Independent Distributor", region: "Americas", tier: "Gold", primary_rep: "James Park" },
  { account_id: "ACC-007", name: "DigiKey Corporation", channel_type: "Online", region: "Americas", tier: "Silver", primary_rep: "Marcus Reid" },
  { account_id: "ACC-008", name: "Heilind Electronics", channel_type: "Independent Distributor", region: "Americas", tier: "Bronze", primary_rep: "Marcus Reid" },
];

// ─── ORDERS ──────────────────────────────────────────────────────────────────
export const orders = [
  { order_id: "ORD-10001", account_id: "ACC-001", sku_ids: ["RF-0241", "RF-0242"], quantity: 500, quoted_price: 4.75, target_price: 4.50, status: "won", quote_response_time: 1.2, requested_delivery_date: "2026-08-15", created_at: "2026-07-10" },
  { order_id: "ORD-10002", account_id: "ACC-001", sku_ids: ["IP-1101"], quantity: 200, quoted_price: 11.10, target_price: 10.80, status: "fulfilled", quote_response_time: 1.8, requested_delivery_date: "2026-07-30", created_at: "2026-06-25" },
  { order_id: "ORD-10003", account_id: "ACC-002", sku_ids: ["CA-2201", "CA-2202"], quantity: 150, quoted_price: 22.00, target_price: 20.00, status: "lost", quote_response_time: 6.5, requested_delivery_date: "2026-08-01", created_at: "2026-07-01" },
  { order_id: "ORD-10004", account_id: "ACC-002", sku_ids: ["BD-3301"], quantity: 2000, quoted_price: 3.20, target_price: 3.00, status: "quoted", quote_response_time: 2.1, requested_delivery_date: "2026-09-01", created_at: "2026-07-20" },
  { order_id: "ORD-10005", account_id: "ACC-003", sku_ids: ["PW-4401", "PW-4402"], quantity: 300, quoted_price: 9.50, target_price: 8.80, status: "lost", quote_response_time: 7.2, requested_delivery_date: "2026-07-25", created_at: "2026-07-05" },
  { order_id: "ORD-10006", account_id: "ACC-003", sku_ids: ["RF-0243"], quantity: 100, quoted_price: 7.40, target_price: 7.00, status: "won", quote_response_time: 1.5, requested_delivery_date: "2026-08-10", created_at: "2026-07-15" },
  { order_id: "ORD-10007", account_id: "ACC-004", sku_ids: ["SC-5501", "SC-5502"], quantity: 400, quoted_price: 7.50, target_price: 7.00, status: "fulfilled", quote_response_time: 2.0, requested_delivery_date: "2026-07-20", created_at: "2026-06-20" },
  { order_id: "ORD-10008", account_id: "ACC-004", sku_ids: ["FI-6601"], quantity: 80, quoted_price: 19.50, target_price: 18.00, status: "lost", quote_response_time: 8.1, requested_delivery_date: "2026-08-05", created_at: "2026-07-08" },
  { order_id: "ORD-10009", account_id: "ACC-005", sku_ids: ["IP-1102", "IP-1103"], quantity: 120, quoted_price: 16.20, target_price: 15.50, status: "won", quote_response_time: 1.9, requested_delivery_date: "2026-08-20", created_at: "2026-07-18" },
  { order_id: "ORD-10010", account_id: "ACC-006", sku_ids: ["CA-2201"], quantity: 250, quoted_price: 22.50, target_price: 21.00, status: "quoted", quote_response_time: 3.2, requested_delivery_date: "2026-09-10", created_at: "2026-07-22" },
  // Older orders for churn/history signal
  { order_id: "ORD-09001", account_id: "ACC-003", sku_ids: ["PW-4401"], quantity: 500, quoted_price: 8.80, target_price: 8.50, status: "won", quote_response_time: 1.1, requested_delivery_date: "2026-04-15", created_at: "2026-04-01" },
  { order_id: "ORD-09002", account_id: "ACC-003", sku_ids: ["PW-4402"], quantity: 300, quoted_price: 13.50, target_price: 13.00, status: "won", quote_response_time: 1.3, requested_delivery_date: "2026-05-10", created_at: "2026-04-28" },
  { order_id: "ORD-09003", account_id: "ACC-008", sku_ids: ["BD-3301", "BD-3302"], quantity: 800, quoted_price: 3.50, target_price: 3.20, status: "won", quote_response_time: 1.4, requested_delivery_date: "2026-03-20", created_at: "2026-03-05" },
  { order_id: "ORD-09004", account_id: "ACC-008", sku_ids: ["BD-3301"], quantity: 600, quoted_price: 3.30, target_price: 3.10, status: "fulfilled", quote_response_time: 1.6, requested_delivery_date: "2026-05-15", created_at: "2026-05-01" },
];
