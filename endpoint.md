# Cello.Ops API & Routing Architecture

This document tracks all available endpoints across the Cello.Ops ecosystem, including the Inventory Intelligence service, the Finance Engine, and the Frontend application.

---

## 🏗️ Backend: Inventory Intelligence
**Base URL**: `http://localhost:3000` (Proxied via `/api/inventory` in frontend)

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/service-health` | `GET` | Lightweight health check for the inventory service. |
| `/restock-plan` | `GET` | Computes the prioritized restocking plan using the Decision Engine. |
| `/medicine/:id/forecast` | `GET` | Returns 30-day demand forecast for a specific SKU. |
| `/dashboard` | `GET` | Aggregated metrics for the command center (risk distribution, total costs). |
| `/weights/adjust` | `POST` | Triggers the weight adjustment algorithm to update engine priorities. |
| `/weights/history` | `GET` | Retrieves logs of past engine weight versions. |
| `/simulation/status` | `GET` | Returns the record counts for all MongoDB collections. |
| `/ai-summary` | `POST` | Generates a Gemini-powered narrative summary of inventory status. |
| `/ai-summary/pdf` | `POST` | Converts the AI summary into a downloadable PDF report. |
| `/combined-priority` | `GET` | **Integrated Endpoint**: Merges inventory risk with treasury payables. |
| `/payment-schedule` | `GET` | **Treasury Engine**: Computes daily cash utilization and settlements. |

---

## 💵 Backend: Finance Engine (snu_hacks)
**Base URL**: `http://localhost:5002` (Proxied via `/api/finance` in frontend)

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/service-health` | `GET` | Health check for the finance engine service. |
| `/due-priority` | `GET` | Summary of payables sorted by date and amount. |
| `/payables/` | `GET` | List all outstanding obligations and debts. |
| `/payables/:id` | `GET` | Retrieve specific payable details. |
| `/payables/simulate` | `POST` | Seed the database with mock vendor obligations. |
| `/payables/` | `POST` | Create a new financial obligation. |
| `/payables/:id` | `PUT` | Update payment status or amount for an obligation. |
| `/payables/:id` | `DELETE` | Remove a record from the ledger. |

---

## 🖥️ Frontend: Cello.Ops Dashboard
**Base URL**: `http://localhost:5173`

| Route | View | Description |
| :--- | :--- | :--- |
| `/` | **RestockPlan** | Main command center showing critical SKUs and inventory KPIs. |
| `/forecast` | **ForecastPage** | Demand forecasting and stock-out analytics gallery. |
| `/priority` | **CombinedPriority** | Integrated queue of inventory risk and financial due dates. |
| `/payments` | **Settlements** | Treasury dashboard for cash management and Daily Settlement logic. |
| `/brutalist` | **Brutalist Preview** | A stylistic medical-brutalist preview of the new design system. |

---

## 🛠️ Internal Integration Flows

### Treasury Engine (Settlements)
1. Frontend calls `/api/inventory/payment-schedule` with `initial_cash`.
2. Inventory service fetches payables from `/api/finance/payables`.
3. Engine runs deterministic settlement logic to compute daily utilization.
4. Returns a 7-day cash flow grid to the UI.

### Integrated Decision Engine
- The `/api/inventory/combined-priority` endpoint acts as the primary orchestrator, pulling data from both MongoDB instances to create a cross-functional risk score.
