import { useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import SectionLabel from '../components/ui/SectionLabel';
import ReasonCard from '../components/ui/ReasonCard';
import ScoreBar from '../components/ui/ScoreBar';
import MonoData from '../components/ui/MonoData';
import { useForecast } from '../hooks/useForecast';
import { useRestockPlan } from '../hooks/useRestockPlan';

function scoreBarColor(score) {
  if (score >= 8) return 'rust';
  if (score >= 5) return 'amber';
  return 'green';
}

export default function ForecastPage() {
  const { medicineId: rawId } = useParams();
  const medicineId = rawId ? decodeURIComponent(rawId) : '';
  const navigate = useNavigate();
  const planHook = useRestockPlan();
  const forecastHook = useForecast(medicineId);

  useEffect(() => {
    const list = planHook.data;
    if (planHook.loading || planHook.error || !list?.length) return;
    const exists = list.some((p) => p.medicine_id === medicineId);
    if (medicineId && !exists) {
      navigate(`/forecast/${encodeURIComponent(list[0].medicine_id)}`, {
        replace: true,
      });
    }
  }, [planHook.loading, planHook.error, planHook.data, medicineId, navigate]);

  const planRow = useMemo(() => {
    const list = planHook.data;
    if (!list?.length || !medicineId) return null;
    return list.find((p) => p.medicine_id === medicineId) ?? null;
  }, [planHook.data, medicineId]);


  const breakdownRows = useMemo(() => {
    const b = planRow?.score_breakdown;
    if (!b?.weights_used) return [];
    const w = b.weights_used;
    return [
      { name: 'Criticality', raw: b.criticality_score, wt: w.W_c, c: b.criticality_score * w.W_c },
      { name: 'Stock-out', raw: b.stockout_risk_score, wt: w.W_s, c: b.stockout_risk_score * w.W_s },
      { name: 'Demand', raw: b.demand_urgency_score, wt: w.W_d, c: b.demand_urgency_score * w.W_d },
      { name: 'Supplier', raw: b.supplier_risk_score, wt: w.W_r, c: b.supplier_risk_score * w.W_r },
      { name: 'Expiry', raw: b.expiry_risk_score, wt: w.W_e, c: -b.effective_expiry_penalty },
    ];
  }, [planRow]);

  if (planHook.loading) {
    return <div className="mono-loading">LOADING...</div>;
  }

  if (planHook.error) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="page-title">Forecast</h1>
        <p className="page-meta">
          Seven-day demand projection, inventory context, and scoring breakdown for each SKU.
        </p>
        <SectionLabel>Demand</SectionLabel>
        <ReasonCard text="Cannot reach the inventory API. Confirm the service is running and that your browser can reach it (same-origin via Vite proxy, or set VITE_INVENTORY_API)." />
      </div>
    );
  }

  if (!planHook.data?.length) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="page-title">Forecast</h1>
        <ReasonCard text="No medicines available. Seed or simulate inventory data first." />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-baseline border-b border-[var(--border-subtle)] pb-8">
          <div>
            <h1 className="font-display text-[40px] font-black text-[var(--text-primary)] tracking-tight uppercase">
              Forecast
            </h1>
            <p className="font-body text-[14px] text-[var(--text-secondary)] max-width-[440px] leading-[1.65] mt-2">
              30-day demand projection with historical baseline, live snapshot, and engine score
              contributions for the selected SKU.
            </p>
          </div>
          <div className="flex flex-col gap-1 text-right">
            <span className="font-ui text-[9px] tracking-[0.18em] text-[var(--text-muted)] uppercase">
              MEDICINE
            </span>
            <div className="relative">
              <select
                className="appearance-none border border-[var(--border-mid)] bg-[var(--surface)] p-[8px_12px] pr-8 font-mono text-[13px] text-[var(--text-primary)] focus:outline-none"
                value={medicineId}
                onChange={(e) => navigate(`/forecast/${encodeURIComponent(e.target.value)}`)}
              >
                {(planHook.data ?? []).map((m) => (
                  <option key={m.medicine_id} value={m.medicine_id}>
                    {m.medicine_name} ({m.medicine_id})
                  </option>
                ))}
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--text-muted)] text-[10px]">▼</div>
            </div>
          </div>
        </div>
      </div>


      {forecastHook.loading ? <div className="mono-loading">LOADING...</div> : null}
      {forecastHook.error ? (
        <ReasonCard text="Forecast request failed for this medicine. Check the inventory API logs and that this medicine_id exists in MongoDB." />
      ) : null}

      {forecastHook.data && !forecastHook.error ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="border border-[var(--border-subtle)] bg-[var(--surface)] flex flex-col">
              <div className="font-ui text-[9px] tracking-[0.18em] text-[var(--text-muted)] uppercase p-[14px_16px] border-b border-[var(--border-subtle)]">
                INVENTORY SNAPSHOT
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-3">
                <SnapshotCell label="CURRENT STOCK" value={forecastHook.data.current_stock} unit="units" />
                <SnapshotCell
                  label="EXPIRY"
                  value={forecastHook.data.expiry_days != null ? forecastHook.data.expiry_days : '—'}
                  unit="days"
                />
                <SnapshotCell label="LEAD TIME" value={planRow ? planRow.lead_time_days : '—'} unit="days" />
                <SnapshotCell label="SUPPLIER" value={planRow?.supplier_name ?? '—'} isFull />
                <SnapshotCell
                  label="RELIABILITY"
                  value={planRow?.reliability != null ? planRow.reliability.toFixed(2) : '—'}
                />
                <SnapshotCell label="CONFIDENCE" value={forecastHook.data.confidence ?? '—'} />
              </div>
            </div>

            <div className="border border-[var(--border-subtle)] bg-[var(--surface)] flex flex-col">
              <div className="font-ui text-[9px] tracking-[0.18em] text-[var(--text-muted)] uppercase p-[14px_16px] border-b border-[var(--border-subtle)]">
                SCORE BREAKDOWN
              </div>
              <div className="flex flex-col">
                {breakdownRows.length ? (
                  <>
                    {breakdownRows.map((r) => (
                      <div key={r.name} className="h-[48px] border-b border-[var(--border-subtle)] flex items-center px-[16px] justify-between">
                        <div className="font-body text-[13px] text-[var(--text-primary)] w-24">{r.name}</div>
                        <div className="grow px-4"><ScoreBar score={r.raw} /></div>
                        <div className="w-12 text-center ml-2 border-l border-[var(--border-subtle)] pl-2">
                          <MonoData variant="muted">{(r.wt * 100).toFixed(0)}%</MonoData>
                        </div>
                        <div className="w-16 text-right ml-2">
                          <span style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: 13,
                            fontWeight: 500,
                            color: r.c >= 0 ? 'var(--green)' : 'var(--rust-deep)'
                          }}>
                            {r.c >= 0 ? '+' : ''}{r.c.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ))}
                    <div className="p-[10px_16px] bg-[#E0D8CC] flex justify-between items-baseline mt-auto">
                      <span className="font-ui text-[9px] tracking-[0.18em] text-[var(--text-muted)] uppercase">COMPOSITE SCORE</span>
                      <span className="font-mono text-[24px] font-bold text-[var(--rust)]">
                        {planRow?.priority_score?.toFixed(1) ?? '—'}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="p-16">
                    <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase">
                      Load the restock plan to see factor breakdown.
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {planRow?.reason ? (
            <div
              style={{
                borderLeft: '3px solid var(--rust)',
                background: 'rgba(196,98,45,0.04)',
                padding: '14px 18px',
                borderRadius: 0
              }}
            >
              <p style={{
                fontFamily: 'var(--font-display)',
                fontStyle: 'italic',
                fontSize: 15,
                color: 'var(--text-secondary)',
                lineHeight: 1.7
              }}>
                "{planRow.reason}"
              </p>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

function SnapshotCell({ label, value, unit, isFull = false }) {
  return (
    <div className={`p-[14px_16px] border-b border-r border-[var(--border-subtle)] last:border-r-0 ${isFull ? 'col-span-full' : ''}`}>
      <div className="font-ui text-[9px] tracking-[0.16em] uppercase text-[var(--text-muted)] mb-1">
        {label}
      </div>
      <div className="flex items-baseline gap-1">
        <span className="font-mono text-[26px] font-semibold text-[var(--text-primary)] leading-none">
          {value}
        </span>
        {unit && (
          <span className="font-body text-[11px] text-[var(--text-secondary)]">
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-4">
      <span style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--text-secondary)' }}>
        {label}
      </span>
      <MonoData>{value}</MonoData>
    </div>
  );
}
