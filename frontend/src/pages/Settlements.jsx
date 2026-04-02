import { useMemo, useState } from 'react';
import { usePayments } from '../hooks/usePayments';
import { formatInr } from '../utils/formatters';
import RiskChip from '../components/ui/RiskChip';

const STATIONS = ['STATION ALPHA', 'STATION BRAVO', 'STATION CHARLIE', 'STATION DELTA'];

function flexCategory(flex) {
    const f = String(flex || '').toLowerCase();
    if (f === 'low') return 'Critical Vendor';
    if (f === 'medium') return 'Maintenance';
    return 'Office Supply';
}

function deferralReason(flex) {
    const f = String(flex || '').toLowerCase();
    if (f === 'low') {
        return 'Awaiting quality verification from Lab 04. Payment hold until certification is received.';
    }
    if (f === 'medium') {
        return 'Deferred to maintain liquidity ratio above 0.85 during payroll cycle.';
    }
    return 'Scheduled for Year-End CapEx cycle. Pending Board approval of revised amortization schedule.';
}

function syntheticInvoiceId(id) {
    const raw = String(id);
    let h = 0;
    for (let i = 0; i < raw.length; i++) {
        h = (h * 31 + raw.charCodeAt(i)) >>> 0;
    }
    const n = (h % 9000) + 1000;
    return `INV-2025-${n}`;
}

export default function Settlements() {
    const { data, loading, error, load } = usePayments();
    const [cashInput, setCashInput] = useState('450,000.00');

    const formatInput = (val) => {
        const clean = val.replace(/[^0-9.]/g, '');
        const parts = clean.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return parts.length > 1 ? `${parts[0]}.${parts[1].slice(0, 2)}` : parts[0];
    };

    const handleCashChange = (e) => {
        const formatted = formatInput(e.target.value);
        setCashInput(formatted);
    };

    const columns = useMemo(() => {
        if (!data) return [];
        const profits = data.daily_profits ?? [];
        const n = data.summary?.days_planned ?? profits.length;
        const schedule = data.schedule ?? [];
        const initial = Number(data.initial_cash ?? 0);
        const byDay = {};
        for (const s of schedule) {
            byDay[s.day] = byDay[s.day] || [];
            byDay[s.day].push(s);
        }

        let running = initial;
        const cols = [];

        for (let d = 0; d < n; d++) {
            running += Number(profits[d] ?? 0);
            const afterInflow = running;
            const items = byDay[d] ?? [];
            const paid = items.reduce((a, x) => a + Number(x.paid), 0);
            const after = running - paid;
            const utilizationPct = afterInflow > 0 ? Math.min(100, Math.round((paid / afterInflow) * 100)) : 0;
            const hasPartial = items.some((x) => x.type === 'partial');

            cols.push({
                day: d,
                items,
                endCash: after,
                utilizationPct,
                hasPartial,
                station: STATIONS[d % STATIONS.length],
            });
            running = after;
        }
        return cols;
    }, [data]);

    const unpaid = data?.unpaid ?? [];
    const totalDeferred = unpaid.reduce((s, u) => s + Number(u.remaining ?? 0), 0);

    const onGenerate = (e) => {
        e.preventDefault();
        const v = parseFloat(cashInput.replace(/,/g, ''));
        load(isNaN(v) ? 0 : v);
    };

    const onReallocate = () => {
        const v = parseFloat(cashInput.replace(/,/g, ''));
        load(isNaN(v) ? 0 : v);
    };

    return (
        <div className="flex flex-col gap-8 min-h-screen bg-[var(--page-bg)] pb-8">
            {/* Page Header & Input */}
            <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-8 border-b border-[var(--border-subtle)]">
                <div>
                    <h1 className="text-6xl font-[900] text-[var(--text-primary)] leading-tight tracking-tighter uppercase" style={{ fontFamily: 'Inter, sans-serif' }}>
                        CASH FLOW <span className="text-[var(--text-muted)] opacity-30 ml-2">·</span> SETTLEMENTS
                    </h1>
                    <div className="flex items-center gap-3 mt-3">
                        <div className="h-px w-8 bg-[var(--border-mid)]"></div>
                        <p className="font-ui text-[9px] uppercase tracking-[0.2em] text-[var(--text-muted)] font-medium">Liquidity Protocol v4.2</p>
                    </div>
                </div>
                <form onSubmit={onGenerate} className="flex h-16 border border-[var(--border-mid)] bg-[var(--surface)]">
                    <div className="relative flex-1 min-w-[240px] px-6 flex flex-col justify-center border-r border-[var(--border-mid)]">
                        <label className="font-ui text-[9px] text-[var(--text-muted)] uppercase font-black tracking-[0.16em] leading-none mb-1">Capital Injection</label>
                        <div className="flex items-center">
                            <span className="font-mono text-xl text-[var(--text-primary)] mr-2 font-black">₹</span>
                            <input
                                className="border-none focus:ring-0 font-mono text-2xl text-[var(--text-primary)] bg-transparent w-full font-black tracking-tighter p-0"
                                type="text"
                                value={cashInput}
                                onChange={handleCashChange}
                                placeholder="0.00"
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        className="h-16 w-16 flex items-center justify-center text-[var(--page-bg)] hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 border-none"
                        style={{ backgroundColor: '#D35400' }}
                        title="Enter Settlement"
                        disabled={loading}
                    >
                        {loading ? '...' : (
                            <span className="material-symbols-outlined text-[24px]">keyboard_return</span>
                        )}
                    </button>
                </form>
            </section>

            <div className="flex-1 flex gap-8 min-h-0">
                {/* Station Rail */}
                <div className="flex-1 overflow-x-auto no-scrollbar relative">
                    <div className="flex h-full min-w-max gap-6 pb-4">
                        {columns.map((col) => {
                            const status = col.hasPartial ? 'adjusted' : 'current';
                            const color = status === 'adjusted' ? 'var(--amber)' : (col.items.length > 0 ? 'var(--rust)' : 'var(--border-mid)');

                            return (
                                <div key={col.day} className="w-80 bg-[#FDFAF6] flex flex-col border border-[var(--border-subtle)] border-t-[3px] shadow-none" style={{ borderTopColor: color }}>
                                    <div className="p-6 border-b border-[var(--border-subtle)]">
                                        <div className="flex justify-between items-center mb-1">
                                            <h4 className="font-ui text-[9px] tracking-[0.18em] text-[var(--text-muted)] font-medium uppercase">{col.station}</h4>
                                            {col.hasPartial && (
                                                <span className="font-ui text-[10px] text-[var(--amber)] tracking-widest uppercase font-bold">ADJUSTED</span>
                                            )}
                                        </div>
                                        <div className="flex items-baseline gap-2">
                                            <span className="font-mono text-[36px] font-medium text-[var(--text-primary)] leading-none">
                                                {(col.day + 1).toString().padStart(2, '0')}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="h-[5px] w-full bg-[var(--border-subtle)] opacity-50 relative">
                                        <div className="h-full bg-[var(--rust)]" style={{ width: `${col.utilizationPct}%`, background: color }}></div>
                                    </div>

                                    <div className="flex-1 p-4 space-y-4 overflow-y-auto no-scrollbar">
                                        {col.items.length === 0 ? (
                                            <div className="flex flex-col items-center justify-center py-20 opacity-10">
                                                <p className="font-mono text-[10px] uppercase tracking-[0.4em] font-black">Empty Queue</p>
                                            </div>
                                        ) : (
                                            col.items.map((item, idx) => {
                                                const flex = String(item.flexibility || 'high').toLowerCase();
                                                const bColor = flex === 'low' ? 'var(--rust-deep)' : flex === 'medium' ? 'var(--amber)' : 'var(--green)';

                                                return (
                                                    <div key={idx} className="border-l-[2px] border-[var(--border-subtle)] bg-[var(--surface)] p-3 hover:border-l-[var(--rust)] transition-all">
                                                        <div style={{ borderLeftColor: bColor }} className="border-l-2 pl-2">
                                                            <div className="flex justify-between items-start">
                                                                <span className="font-ui text-[8px] uppercase tracking-widest text-[var(--text-muted)]">{flexCategory(item.flexibility)}</span>
                                                                <span className="font-mono text-xs font-black text-[var(--text-primary)]">{formatInr(item.paid)}</span>
                                                            </div>
                                                            <p className="text-[13px] font-medium leading-tight my-1 text-[var(--text-primary)]">{item.name}</p>
                                                            <RiskChip flexibility={item.flexibility} />
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        )}
                                    </div>

                                    <div className="p-6 border-t border-[var(--border-subtle)] bg-[var(--surface-alt)] flex justify-between items-baseline">
                                        <span className="font-ui text-[9px] uppercase tracking-[0.16em] text-[var(--text-muted)] font-medium">RESERVE</span>
                                        <span className="font-mono text-xl font-bold text-[var(--text-primary)]">{formatInr(col.endCash)}</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="absolute right-0 bottom-0 py-4 font-ui text-[9px] tracking-widest text-[var(--text-muted)] uppercase opacity-60">
                        SCROLL FOR MORE STATIONS →
                    </div>
                </div>

                {/* Deferred Side Panel */}
                <aside className="w-[400px] bg-[var(--surface)] border-l border-[var(--border-subtle)] p-8 flex flex-col">
                    <div className="mb-10">
                        <h3 className="font-display italic text-[24px] text-[var(--text-primary)] leading-none">Deferred</h3>
                        <span className="font-ui text-[9px] text-[var(--text-muted)] font-medium uppercase tracking-[0.16em] mt-1 block">Portfolio Hedge</span>
                    </div>

                    <div className="mb-10 border-b border-[var(--border-subtle)] pb-6">
                        <span className="font-ui text-[9px] text-[var(--text-muted)] uppercase tracking-widest mb-1 block">TOTAL DEFERRED</span>
                        <span className="font-mono text-[32px] text-[var(--rust)] font-bold">{formatInr(totalDeferred)}</span>
                    </div>

                    <div className="flex-1 overflow-y-auto no-scrollbar space-y-8 pr-2">
                        {unpaid.length === 0 ? (
                            <div className="py-20 text-center opacity-20">
                                <p className="font-mono text-xs tracking-widest uppercase">Cleared</p>
                            </div>
                        ) : (
                            unpaid.map((u) => (
                                <div key={u.id} className="group/unpaid">
                                    <div className="flex justify-between items-baseline mb-1">
                                        <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase">ENTRY {syntheticInvoiceId(u.id)}</span>
                                        <span className="font-mono text-[20px] font-bold text-[var(--rust)]">{formatInr(u.remaining)}</span>
                                    </div>
                                    <p className="text-[16px] font-medium text-[var(--text-primary)] mb-4">{u.name}</p>

                                    <div className="border-l-[3px] border-[var(--amber)] bg-[rgba(184,149,42,0.06)] p-[10px_14px]">
                                        <span className="font-ui text-[8px] tracking-widest text-[var(--amber)] uppercase block mb-1">STRATEGIC PROTOCOL</span>
                                        <p className="font-display italic text-[13px] text-[var(--text-secondary)] leading-[1.6]">
                                            "{deferralReason(u.flexibility)}"
                                        </p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <button
                        onClick={onReallocate}
                        className="mt-8 w-full py-4 bg-[var(--rust)] text-[var(--page-bg)] font-ui uppercase text-[11px] tracking-[0.14em] font-bold hover:opacity-85 transition-all active:scale-[0.98] disabled:opacity-50"
                        disabled={loading}
                    >
                        {loading ? 'UPDATING...' : 'RE-ALLOCATE PORTFOLIO'}
                    </button>
                </aside>
            </div>
        </div>
    );
}
