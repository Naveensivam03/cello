import { useMemo } from 'react';
import SectionLabel from '../components/ui/SectionLabel';
import KpiCard from '../components/ui/KpiCard';
import RiskChip from '../components/ui/RiskChip';
import ScoreBar from '../components/ui/ScoreBar';
import WeightRow from '../components/ui/WeightRow';
import FinanceBar from '../components/ui/FinanceBar';
import ReasonCard from '../components/ui/ReasonCard';
import MonoData from '../components/ui/MonoData';
import AiExecutiveBrief from '../components/insights/AiExecutiveBrief';
import { useRestockPlan } from '../hooks/useRestockPlan';
import { useFinance } from '../hooks/useFinance';
import { useDashboard } from '../hooks/useDashboard';
import { useWeights } from '../hooks/useWeights';
import { formatInr } from '../utils/formatters';
import { formatStockoutLabel } from '../utils/formatters';

function scoreBarColor(score) {
  if (score >= 8) return 'rust';
  if (score >= 5) return 'amber';
  return 'green';
}

export default function RestockPlan() {
  const restock = useRestockPlan();
  const finance = useFinance();
  const dash = useDashboard();
  const weights = useWeights();

  const coreLoading = restock.loading || dash.loading || finance.loading;

  const latestWeights = weights.data?.[0];

  const kpis = useMemo(() => {
    const dist = dash.data?.risk_distribution;
    if (!dist) return null;
    return {
      critical: dist.CRITICAL ?? 0,
      mediumHigh: (dist.MEDIUM ?? 0) + (dist.HIGH ?? 0),
      adequate: dist.LOW ?? 0,
      cost: dash.data?.total_estimated_restock_cost ?? 0,
    };
  }, [dash.data]);

  const topPayables = useMemo(() => {
    const list = finance.data;
    if (!list?.length) return [];
    return [...list]
      .sort((a, b) => (b.priority_score ?? 0) - (a.priority_score ?? 0))
      .slice(0, 4);
  }, [finance.data]);

  if (coreLoading) {
    return <div className="mono-loading">LOADING...</div>;
  }

  if (restock.error && dash.error) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="page-title">Command center</h1>
        <ReasonCard text="Unable to load inventory data. Start inventory-intelligence (port 3000) with MongoDB, or run the dev server with Vite proxy and no custom VITE_INVENTORY_API." />
      </div>
    );
  }

  const plan = restock.data ?? [];

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-baseline border-b border-[var(--border-subtle)] pb-8">
          <div>
            <h1 className="font-display text-[40px] font-black text-[var(--text-primary)] tracking-tight uppercase">
              Command center
            </h1>
            <p className="font-body text-[14px] text-[var(--text-secondary)] max-width-[440px] leading-[1.65] mt-2">
              Pharmacy replenishment priority, treasury pressure, and engine weights in one view — built
              for hospital decisions that balance patient risk and cash.
            </p>
          </div>
          <div className="font-mono text-[11px] text-[var(--text-muted)] uppercase">
            26 MAR 2025 · THURSDAY
          </div>
        </div>
        <div className="font-ui text-[9px] tracking-[0.18em] text-[var(--text-muted)] uppercase">
          TODAY
        </div>
      </div>

      {kpis ? (
        <div className="kpi-row flex">
          <KpiCard
            label="Critical"
            variant="critical"
            value={<MonoData>{kpis.critical}</MonoData>}
            sub="SKUs at CRITICAL risk"
          />
          <KpiCard
            label="Medium / high"
            variant="warn"
            value={<MonoData>{kpis.mediumHigh}</MonoData>}
            sub="Combined MEDIUM + HIGH"
          />
          <KpiCard
            label="Adequate"
            variant="ok"
            value={<MonoData>{kpis.adequate}</MonoData>}
            sub="LOW risk band"
          />
          <KpiCard
            label="Total restock"
            variant="neutral"
            value={<MonoData>{formatInr(kpis.cost)}</MonoData>}
            sub="Estimated order cost"
          />
          <style>{`
            .kpi-card + .kpi-card { border-left: none !important; }
          `}</style>
        </div>
      ) : null}

      <AiExecutiveBrief disabled={restock.error || !plan.length} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col border border-[var(--border-subtle)] bg-[var(--surface)]">
          <div className="font-ui text-[9px] tracking-[0.18em] text-[var(--text-muted)] uppercase p-[14px_16px] border-b border-[var(--border-subtle)]">
            RESTOCK PRIORITY QUEUE
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead className="sticky top-0 bg-[#E0D8CC] z-10 border-bottom-[2px_solid_var(--border-mid)]">
                <tr className="h-[36px] font-ui text-[9px] tracking-[0.16em] uppercase text-[var(--text-muted)]">
                  <th className="px-4 text-left font-medium">Rank</th>
                  <th className="px-4 text-left font-medium">Medicine</th>
                  <th className="px-4 text-left font-medium">Score</th>
                  <th className="px-4 text-left font-medium">Risk</th>
                  <th className="px-4 text-left font-medium">Stock-out</th>
                  <th className="px-4 text-right font-medium">Qty</th>
                  <th className="px-4 text-right font-medium">Cost</th>
                </tr>
              </thead>
              <tbody>
                {plan.map((row, idx) => {
                  const rawDays = row.days_to_stockout_raw ?? 0;
                  const st = formatStockoutLabel(rawDays);
                  const isOverdue = rawDays <= 0;

                  let stockoutVariant = 'muted';
                  if (st.text.includes('h') || st.text.includes('STOCKOUT')) stockoutVariant = 'rust';
                  else if (st.text.includes('day') && rawDays < 2) stockoutVariant = 'amber';

                  return (
                    <tr
                      key={row.medicine_id}
                      className={`h-[52px] border-b border-[var(--border-subtle)] ${idx % 2 === 0 ? 'bg-[var(--surface)]' : 'bg-[var(--surface-alt)]'} ${isOverdue ? 'bg-[rgba(196,98,45,0.05)] border-l-2 border-[var(--rust-deep)]' : ''}`}
                    >
                      <td className="px-4">
                        <MonoData variant="muted">{String(row.rank).padStart(2, '0')}</MonoData>
                      </td>
                      <td className="px-4">
                        <div className="font-body text-[14px] font-medium text-[var(--text-primary)]">{row.medicine_name}</div>
                        <div className="font-mono text-[10px] text-[var(--text-muted)]">{row.medicine_id}</div>
                      </td>
                      <td className="px-4">
                        <ScoreBar score={row.priority_score} />
                      </td>
                      <td className="px-4">
                        <RiskChip level={row.risk_level} />
                      </td>
                      <td className="px-4">
                        <MonoData variant={stockoutVariant}>{st.text}</MonoData>
                      </td>
                      <td className="px-4 text-right">
                        <MonoData variant="muted">{row.ideal_quantity}</MonoData>
                      </td>
                      <td className="px-4 text-right">
                        <MonoData>{formatInr(row.total_cost)}</MonoData>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="border border-[var(--border-subtle)] bg-[var(--surface)] flex flex-col">
            <div className="font-ui text-[9px] tracking-[0.18em] text-[var(--text-muted)] uppercase p-[14px_16px] border-b border-[var(--border-subtle)]">
              FINANCE — TOP DUE
            </div>
            <div className="flex flex-col">
              {topPayables.map((p) => (
                <div key={String(p.id)} className="p-[14px_16px] min-h-[54px] border-b border-[var(--border-subtle)] flex justify-between items-center bg-transparent">
                  <div>
                    <div className="font-body text-[13px] font-medium text-[var(--text-primary)]">{p.name}</div>
                    <div className="font-mono text-[10px] text-[var(--text-muted)] mt-0.5 uppercase">
                      {p.type} · {p.reference || 'REF-N/A'} · <span style={{ color: p.risk_level === 'HIGH' ? 'var(--rust)' : p.risk_level === 'MEDIUM' ? 'var(--amber)' : 'inherit' }}>{p.risk_level}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 16,
                      fontWeight: 600,
                      color: p.risk_level === 'HIGH' || p.risk_level === 'CRITICAL' ? 'var(--rust)' : 'var(--text-primary)'
                    }}>
                      {formatInr(p.accumulated_amount ?? p.base_amount ?? 0)}
                    </span>
                  </div>
                </div>
              ))}
              <div className="p-[14px_16px] bg-[#E0D8CC] flex justify-between items-baseline mt-auto">
                <span className="font-ui text-[9px] tracking-[0.18em] text-[var(--text-muted)] uppercase">TOTAL EXPOSURE</span>
                <span className="font-mono text-[20px] font-bold text-[var(--rust)]">
                  {formatInr(topPayables.reduce((acc, p) => acc + (p.accumulated_amount ?? p.base_amount ?? 0), 0))}
                </span>
              </div>
            </div>
          </div>

          <div className="border border-[var(--border-subtle)] bg-[var(--surface)] flex flex-col">
            <div className="font-ui text-[9px] tracking-[0.18em] text-[var(--text-muted)] uppercase p-[14px_16px] border-b border-[var(--border-subtle)]">
              SCORING WEIGHTS (LATEST)
            </div>
            <div className="p-[14px_16px] flex flex-col gap-3">
              {weights.loading ? (
                <p className="font-mono text-[10px] text-[var(--text-muted)]">LOADING...</p>
              ) : latestWeights ? (
                <>
                  <WeightRow label="Criticality" value={latestWeights.criticality_weight} />
                  <WeightRow label="Stock-out" value={latestWeights.stockout_weight} />
                  <WeightRow label="Demand" value={latestWeights.demand_weight} />
                  <WeightRow label="Expiry" value={latestWeights.expiry_weight} />
                  <WeightRow label="Supplier" value={latestWeights.supplier_weight} />
                  <div className="mt-2 pt-2 border-t border-[var(--border-subtle)]">
                    <MonoData variant="muted">v{latestWeights.version}</MonoData>
                  </div>
                </>
              ) : (
                <p className="font-mono text-[10px] text-[var(--text-muted)]">No weights on record.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
