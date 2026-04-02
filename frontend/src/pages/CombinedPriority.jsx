import { useMemo } from 'react';
import { useCombined } from '../hooks/useCombined';
import { useFinance } from '../hooks/useFinance';
import { formatInr, formatStockoutLabel, formatPayableDue } from '../utils/formatters';
import RiskChip from '../components/ui/RiskChip';
import ScoreBar from '../components/ui/ScoreBar';
import MonoData from '../components/ui/MonoData';
import ReasonCard from '../components/ui/ReasonCard';

function payableRiskLevel(raw) {
  const flex = String(raw.flexibility || 'high').toLowerCase();
  if (flex === 'low') return 'high';
  if (flex === 'medium') return 'medium';
  return 'low';
}

function SourceChip({ source }) {
  const inv = source === 'inventory';
  return (
    <div className="flex items-center gap-2">
      <div
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: inv ? 'var(--rust)' : 'var(--amber)'
        }}
      />
      <span
        style={{
          fontFamily: 'var(--font-ui)',
          fontSize: 10,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: 'var(--text-secondary)',
        }}
      >
        {inv ? 'INVENTORY' : 'PAYABLE'}
      </span>
    </div>
  );
}

export default function CombinedPriority() {
  const { data, error, loading, refetch } = useCombined();
  const finance = useFinance();

  const rows = data ?? [];

  if (loading) {
    return <div className="mono-loading">LOADING...</div>;
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="font-display italic text-[40px] font-medium text-[var(--text-primary)] tracking-[-0.01em]">Combined priority</h1>
        <ReasonCard text="Unable to load combined priority. Verify inventory-intelligence is running on port 3000 (or your configured VITE_INVENTORY_API)." />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-baseline border-b border-[var(--border-subtle)] pb-8">
          <div>
            <h1 className="font-display text-[40px] font-black text-[var(--text-primary)] tracking-tight uppercase">
              Optimization Queue
            </h1>
            <p className="font-body text-[14px] text-[var(--text-secondary)] mt-1">
              Global SKU sequencing using inventory risk and treasury liquidity scoring.
            </p>
          </div>
          <div className="font-mono text-[11px] text-[var(--text-muted)] uppercase">
            26 MAR 2025 · THURSDAY
          </div>
        </div>
        <div className="flex justify-between items-center">
          <div className="font-ui text-[9px] tracking-[0.18em] text-[var(--text-muted)] uppercase">
            INVENTORY + PAYABLES
          </div>
          <button
            onClick={() => refetch()}
            style={{
              border: '1px solid var(--border-mid)',
              borderRadius: 0,
              fontFamily: 'var(--font-ui)',
              fontSize: 10,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: 'var(--text-secondary)',
              padding: '7px 14px',
              background: 'transparent',
              cursor: 'pointer'
            }}
            className="hover:border-[var(--rust)] hover:text-[var(--rust)] transition-colors"
          >
            Refresh queue
          </button>
        </div>
      </div>

      {finance.error ? (
        <div
          className="p-4 bg-[var(--rust-deep)] text-[var(--page-bg)] font-ui text-[10px] tracking-widest uppercase"
          style={{ borderRadius: 0 }}
        >
          Finance service offline — displaying inventory queue only
        </div>
      ) : null}

      <div className="border border-[var(--border-subtle)] bg-[var(--surface)]">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 bg-[#E0D8CC] z-10 border-bottom-[2px_solid_var(--border-mid)]">
            <tr className="h-[36px] font-ui text-[9px] tracking-[0.16em] uppercase text-[var(--text-muted)]">
              <th className="px-4 text-left font-medium">Rank</th>
              <th className="px-4 text-left font-medium">Name / reference</th>
              <th className="px-4 text-left font-medium">Source</th>
              <th className="px-4 text-left font-medium">Flex</th>
              <th className="px-4 text-left font-medium">Score</th>
              <th className="px-4 text-left font-medium">Risk</th>
              <th className="px-4 text-left font-medium">Stock-out / due</th>
              <th className="px-4 text-right font-medium">Qty</th>
              <th className="px-4 text-right font-medium">Cost / amt</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8">
                  <span className="font-mono text-[11px] text-[var(--text-muted)] uppercase">
                    No items returned. Run the decision engine.
                  </span>
                </td>
              </tr>
            ) : (
              rows.map((item, idx) => {
                const raw = item.raw ?? {};
                const isInv = item.source === 'inventory';
                const score10 = (item.score ?? 0) * 10;
                const riskLevel = isInv ? raw.risk_level : payableRiskLevel(raw);
                const rawDays = raw.days_to_stockout_raw;
                const st = isInv
                  ? rawDays != null
                    ? formatStockoutLabel(rawDays)
                    : { text: '—', tone: 'muted' }
                  : formatPayableDue(raw.remaining_minutes, raw.status);

                const isOverdue = isInv ? rawDays <= 0 : (raw.status === 'overdue' || raw.remaining_minutes < 0);

                let stockoutVariant = 'muted';
                if (st.text.includes('h') || st.text.includes('STOCKOUT') || st.text.includes('Due ~')) stockoutVariant = 'rust';
                else if (st.text.includes('day') && (isInv ? rawDays < 2 : true)) stockoutVariant = 'amber';

                return (
                  <tr
                    key={`${item.source}-${String(item.id)}`}
                    className={`h-[52px] border-b border-[var(--border-subtle)] ${idx % 2 === 0 ? 'bg-[var(--surface)]' : 'bg-[var(--surface-alt)]'} ${isOverdue ? 'bg-[rgba(176,58,46,0.04)] border-l-2 border-[var(--rust-deep)]' : ''}`}
                  >
                    <td className="px-4">
                      <MonoData variant="muted">{String(idx + 1).padStart(2, '0')}</MonoData>
                    </td>
                    <td className="px-4">
                      <div className="font-body text-[14px] font-medium text-[var(--text-primary)]">{item.name}</div>
                      <div className="font-mono text-[10px] text-[var(--text-muted)]">
                        {isInv
                          ? raw.medicine_id
                          : raw.reference || 'PAYABLE_RECORD'}
                      </div>
                    </td>
                    <td className="px-4">
                      <SourceChip source={item.source} />
                    </td>
                    <td className="px-4">
                      <RiskChip flexibility={item.flexibility} />
                    </td>
                    <td className="px-4">
                      <ScoreBar score={score10} />
                    </td>
                    <td className="px-4">
                      <RiskChip level={riskLevel} />
                    </td>
                    <td className="px-4">
                      <span className={isOverdue ? 'font-ui text-[10px] tracking-widest uppercase text-[var(--rust-deep)]' : ''}>
                        <MonoData variant={isOverdue ? 'danger' : stockoutVariant}>{st.text}</MonoData>
                      </span>
                    </td>
                    <td className="px-4 text-right">
                      <MonoData variant="muted">{isInv ? raw.ideal_quantity : '—'}</MonoData>
                    </td>
                    <td className="px-4 text-right">
                      <MonoData>
                        {isInv
                          ? formatInr(raw.total_cost ?? 0)
                          : formatInr(raw.accumulated_amount ?? raw.base_amount ?? 0)}
                      </MonoData>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
