# Synapse

**A demo-scale prototype of an AI-native commercial platform for TE Connectivity's Channel Business Unit.**

Synapse unifies fragmented product, order, and account data from disparate legacy systems into one governed layer (**Weave**), surfaces it through a persona-adaptive UI (**Compass**), and runs AI-driven sales workflows on top (**Pulse**).

---

## 0. Objective & Scope

This repo builds a working, demoable prototype — **not production integrations** — that proves the core Weave → Pulse → Compass narrative:

- Disparate mock source systems, refreshed at different rates and via different delivery methods, unify into one canonical product record with per-source timestamp and confidence.
- Schema drift is actively detected, not silently absorbed.
- Two AI use cases (RFQ-to-Quote, Channel Intelligence) run on top through a persona-adaptive UI.

Everything in this repo is mocked/synthetic data, sized for a live walkthrough (10–30 SKUs, 5–10 accounts, a handful of orders) — **not a scale test.**

---

## 1. Mock Backend Source Systems

Three product/catalog sources, deliberately built with different delivery mechanics, plus Order Management and Account Management. This variety is the point — it's what makes the Weave demo credible.

### 1.1 Product/Catalog Source A — API-based
- Represents a modern ERP/PLM exposing a REST API.
- **Delivery:** Weave polls or receives a webhook; near-real-time (seconds/minutes).
- **Fields:** `sku_id`, `name`, `category`, `price`, `inventory_qty`, `updated_at`.
- **Demo role:** the "freshest, most trusted" source by default.

### 1.2 Product/Catalog Source B — Data-warehouse-based
- Represents a legacy ERP whose data lands in a warehouse table on a schedule, not live.
- **Delivery:** simulated nightly batch job (can be triggered on-demand in the demo, but timestamped as if it ran on a schedule).
- Same core fields as Source A, but `updated_at` is deliberately stale (e.g., 12–24h old) to make the freshness/confidence logic visible.

### 1.3 Product/Catalog Source C — Report-based
- Represents a legacy system whose only export is a periodic file (CSV/Excel) — the least reliable and least frequent source.
- **Delivery:** simulated file drop into a landing folder, parsed on arrival.
- Deliberately given a slightly different schema (e.g., a renamed column, a different unit for inventory) — this is the source used for the **schema-drift demo** (Section 3).

### 1.4 Order Management System (mock)
- **Fields:** `order_id`, `account_id`, `sku_id(s)`, `quantity`, `quoted_price`, `target_price`, `status` (quoted / won / lost / fulfilled), `quote_response_time`, `requested_delivery_date`.
- **Powers:** RFQ win-rate and on-time-delivery metrics for Channel Intelligence, and order history for the Account 360 view.

### 1.5 Account Management System (mock)
- **Fields:** `account_id`, `name`, `channel_type` (Direct / Franchised Distributor / Independent Distributor / Online), `region`, `tier`, `primary_rep`.
- **Powers:** Compass persona views and the underserved/churn-risk logic in Channel Intelligence.

---

## 2. Weave — Canonical Product Record

Each canonical product aggregates **one record per source system**, not a single merged blob — the UI should let a user drill from the canonical "headline" view down into each source's raw value, timestamp, and confidence.

### 2.1 Canonical record schema

| Field | Description | Example |
|---|---|---|
| `canonical_sku_id` | Weave's own stable ID for the product, independent of any source system's ID | `WV-000241` |
| `display_name` / `category` | Resolved product attributes (precedence rules apply if sources disagree) | Connector, RF Series |
| `headline_price` / `headline_inventory_qty` | The value shown by default, chosen by precedence + confidence rules | $4.82 / 1,240 units |
| `sources[]` | Array of per-source records — see 2.2 | 3 entries (A, B, C) |

### 2.2 Per-source sub-record (nested under each canonical product)

| Field | Description |
|---|---|
| `source_system` | A / B / C |
| `source_value` (price, inventory_qty) | Raw value as received, unmodified |
| `source_timestamp` | When that source last reported this value |
| `ingestion_method` | `api` / `warehouse_batch` / `file_report` |
| `confidence_score` | 0–100, derived from freshness + source reliability weight (see 2.3) |

### 2.3 Confidence scoring logic (demo version)

- **Freshness component:** <1hr old = high, <24hr = medium, >24hr = low, tied to each source's known refresh cadence.
- **Source-reliability weight:** static in the prototype (e.g., API = 0.9, warehouse = 0.7, report = 0.5) — labeled in the demo as *"the value a shadow-mode model would learn over time in production,"* since that's the roadmap answer, not something worth building for a demo.
- **Canonical headline value** = highest `(freshness × reliability)` score among sources; ties broken toward the API source.

### 2.4 Demo catalog

Build 10–20 canonical products, each with all 3 sources populated, so the UI can show a realistic catalog list — plus 2–3 products deliberately seeded with source disagreement (e.g., inventory differs by source) to make the drill-down meaningful.

---

## 3. Schema-Drift Detection Demo

A visible, presenter-triggered mechanic — not background infrastructure — designed to make a normally invisible governance problem tangible in a live walkthrough.

1. A toggle/switch in the demo control panel: **"Simulate Source C schema change."**
2. When triggered, Source C's next file drop arrives with an altered schema (e.g., `inventory_qty` renamed to `stock_level`, or units changed from *each* to *case-of-100*).
3. Weave's ingestion job runs **schema validation** against the expected contract for Source C before mapping fields into the canonical record.
4. On mismatch: ingestion for the affected SKUs is **rejected** (not silently mapped wrong), the canonical record is flagged `"source C — data quality hold,"` and an auto-generated escalation entry appears in a visible **Data Issues panel** with the detected mismatch (field name/type expected vs. received).

> This demonstrates contract enforcement, not just passive monitoring — worth stating explicitly if asked.

---

## 4. Compass — Persona-Adaptive UX

Same canonical API, three thin front-ends differentiated by what's surfaced and what actions are available — this doesn't need three separate apps, just conditional views/permissions in one prototype.

| Persona | Primary view | Key actions |
|---|---|---|
| **TE Sales Rep** | Catalog search + account context | Launch RFQ-to-Quote Assistant (Pulse); view Channel Intelligence flags for their accounts |
| **Distributor Partner** | Self-service catalog + order status | Check inventory/pricing (with confidence indicator visible); view own order history |
| **Solution Center** | Account lookup | View Account 360 (purchase history + RFQ performance) without switching systems |

---

## 5. Pulse

### 5.1 RFQ-to-Quote Assistant

- **Input:** RFQ form — SKU(s) or free-text requirement, quantity, target price, requested delivery date, account.
- **Step 1 — Match:** resolve requested items against Weave's canonical catalog; surface confidence flags on any line item whose inventory data is stale or in dispute across sources.
- **Step 2 — Price:** apply the account's discount/margin guardrails (mock rule table: max discount %, min margin %) to compute a proposed price per line.
- **Step 3 — Availability:** check inventory against requested quantity and delivery window; if short, propose a substitute from the canonical catalog and flag it `"requires engineering sign-off"` if the substitute is in a regulated category (mock flag on select demo SKUs).
- **Output:** a draft quote (line items, price, delivery estimate, substitution notes, confidence caveats) the rep can edit before sending — **never auto-sent.**

### 5.2 Channel Intelligence

- **Account 360 panel:** purchase history by SKU/category (from OMS), RFQ win rate, on-time delivery rate, average quote response time — all account-level rollups.
- **Underserved / churn-risk flag:** simple demo scoring — e.g., an account flagged "at risk" if order recency has dropped relative to its historical cadence **and** its RFQ win rate or response time has worsened, surfaced with the specific metric driving the flag (not a black-box score).
- **Recommended action:** a short rep-facing prompt (e.g., *"response time to this account's last 3 RFQs averaged 6 days vs. their 2-day historical norm — consider reaching out"*).

---

## 6. Explicitly Out of Scope for the Prototype

- Real TE data, systems, or credentials — everything is mocked/synthetic.
- Production auth, security, and role-based access control — persona switching in the demo can be a simple selector.
- A learned (trained) confidence model — the prototype uses the static weighting described in 2.3 and states the shadow-mode learning approach as the production roadmap.
- Full contract-testing infrastructure — the schema-drift demo (Section 3) is a scripted trigger, not a general-purpose schema registry.

---

## 7. Suggested Demo Flow

1. Show the canonical catalog list, click into one product, drill into its 3 source records — point out differing timestamps/confidence.
2. Flip the schema-drift switch, show the escalation appear in the Data Issues panel in real time.
3. Switch to the Sales Rep persona in Compass, submit an RFQ, walk through Pulse's quote assembly including a substitution.
4. Switch to Solution Center persona, pull up that same account's 360 view, show the churn-risk flag and why it fired.

---

## Suggested Repo Structure

```
synapse/
├── README.md
├── mock-data/
│   ├── source-a-api.json
│   ├── source-b-warehouse.json
│   └── source-c-report.csv
├── weave/              # canonical record ingestion + confidence logic
├── pulse/              # RFQ-to-Quote + Channel Intelligence logic
└── compass/            # persona-adaptive UI (front-end)
```
