# Cello.Ops Technical Reference: Machine-Ready Frontend Documentation

This document provides a highly detailed, technical overview of the Cello.Ops frontend for both developers and AI agents.

## ⚙️ Core Configuration & API Architecture

The application communicates with two primary microservices via `axios` instances defined in `src/config/api.js`.

### API Instances
- **`inventoryApi`**: Base URL defaults to `/api/inventory` (proxied to `localhost:3000` via Vite in DEV). Timeout: 60s.
- **`financeApi`**: Base URL defaults to `/api/finance` (proxied to `localhost:5002` via Vite in DEV). Timeout: 30s.

### Environment Variables
- `VITE_INVENTORY_API`: Overrides the default inventory service URL.
- `VITE_FINANCE_API`: Overrides the default finance service URL.

---

## 🎣 Data Hooks & Logic Flow

Hooks are located in `src/hooks/` and follow a standard pattern: `{ data, loading, error, [refetch/load] }`.

| Hook | Source | Returns | Purpose |
| :--- | :--- | :--- | :--- |
| `useRestockPlan` | `/api/inventory/restock-plan` | `data` (Array of SKUs) | Primary replenishment queue ranked by engine score. |
| `useDashboard` | `/api/inventory/dashboard-kpis` | `data` (Object) | KPI metrics including `risk_distribution` and `total_estimated_restock_cost`. |
| `useCombined` | `/api/inventory/combined-priority` | `data` (Array), `refetch()` | Unified queue merging inventory SKUs and finance payables. |
| `usePayments` | `/api/finance/optimize-settlements` | `data` (Object), `load(cash)` | Logic for day-by-day cash flow simulation and settlement stations. |
| `useForecast` | `/api/inventory/forecast/:id` | `data` (Object) | 30-day demand predictions and confidence scores for a specific SKU. |
| `useWeights` | `/api/inventory/weights` | `data` (Array) | Current engine weights (Criticality, Stock-out, Demand, Supplier, Expiry). |
| `useFinance` | `/api/finance/payables` | `data` (Array) | Raw list of all due payables and treasury obligations. |

---

## 📊 Data Formatting & Signal Tones

Located in `src/utils/formatters.js`, these functions map raw values to UI "tones" (Rust, Danger, Amber, Muted).

### Currency (`formatInr`)
- US-standard `toLocaleString('en-IN')` with a ₹ prefix.

### Stock-out Signal (`formatStockoutLabel`)
- `days <= 0`: **RUST** ("STOCKOUT NOW")
- `days < 1`: **DANGER** ("~X h")
- `days < 2`: **AMBER** ("~1 day")
- `days >= 2`: **MUTED** ("~X days")

### Payable Due Signal (`formatPayableDue`)
- `status === 'overdue'` or `min < 0`: **RUST** ("OVERDUE")
- `days < 1`: **DANGER** ("Due ~Xh")
- `days >= 1`: **AMBER** ("Due ~Xd")

---

## 🎨 Design System & Tokens (`variables.css`)

The UI follows a strict material-centered theme with specific hex values for signal states.

### Signal Colors
- **Rust (Critical)**: `#c4622d` | Text: `#7a2e10` | BG: `#fae8e0`
- **Amber (Warning)**: `#b8952a` | Text: `#7a5a10` | BG: `#fdf4e0`
- **Green (Stable)**: `#4a7c59` | Text: `#2e5a3a` | BG: `#ebf4ee`

### Typography
- **Serif**: `Instrument Serif` (Used for elegant headlines)
- **Condensed**: `Barlow Condensed` (Used for UI labels and caps)
- **Body**: `Barlow` (Standard reading text)
- **Mono**: `IBM Plex Mono` (Used for all data values, INR amounts, and IDs)

### Layout Constants
- `--sidebar-w`: `200px`
- `--topbar-h`: `44px`
- `--radius-panel`: `3px` (Near-sharp corners)

---

## 🧩 Shared UI Components

Commonly used components in `src/components/ui/`:
- **`ScoreBar`**: Accepts `score` (0.0 - 10.0) and `color` (rust/amber/green). Renders a proportional horizontal bar.
- **`KpiCard`**: Accepts `label`, `value`, `sub`, and `variant` (critical/warn/ok/neutral).
- **`RiskChip`**: Accepts `level` (CRITICAL/HIGH/MEDIUM/LOW) or `flexibility` (LOW/MEDIUM/HIGH).
- **`MonoData`**: Wrapper for monospaced data, accepts `variant` (muted/rust/inverse).

---

## �️ Routing Map (`App.jsx`)

- `/`: `RestockPlan` (Command Center)
- `/forecast/:medicineId`: `ForecastPage` (Deep-dive on SKU)
- `/priority`: `CombinedPriority` (Unified Queue)
- `/payments` & `/settlements`: `Settlements` (Treasury Engine)
- `/brutalist`: `BrutalistDashboard` (Alternative high-contrast design)
