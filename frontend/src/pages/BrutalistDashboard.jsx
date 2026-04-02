import React, { useState } from 'react';

const MOCK_DATA = [
    { id: 'SKU-901', name: 'EPINEPHRINE 1MG', risk: 'CRITICAL', score: 9.4, cost: 12400, unit: 'AMP' },
    { id: 'SKU-442', name: 'INSULIN GLARGINE', risk: 'CRITICAL', score: 8.8, cost: 45000, unit: 'VIAL' },
    { id: 'SKU-108', name: 'AMOXICILLIN 500MG', risk: 'AMBER', score: 6.2, cost: 3200, unit: 'CAP' },
    { id: 'SKU-773', name: 'PARACETAMOL 500MG', risk: 'STABLE', score: 2.1, cost: 850, unit: 'TAB' },
    { id: 'SKU-215', name: 'HEPARIN 5000U', risk: 'CRITICAL', score: 9.1, cost: 18900, unit: 'VIAL' },
    { id: 'SKU-554', name: 'METFORMIN 1000MG', risk: 'AMBER', score: 5.5, cost: 1200, unit: 'TAB' },
    { id: 'SKU-882', name: 'CEFTRIAXONE 1G', risk: 'STABLE', score: 3.4, cost: 6700, unit: 'VIAL' },
    { id: 'SKU-001', name: 'MORPHINE 10MG', risk: 'CRITICAL', score: 9.8, cost: 8900, unit: 'AMP' },
];

const FINANCE_DATA = [
    { name: 'PHARMA-LINK CORP', amount: 842000, days: 2 },
    { name: 'APOLLO LOGISTICS', amount: 156000, days: 5 },
    { name: 'MED-CORE INC', amount: 290000, days: 12 },
];

const COLORS = {
    CRITICAL: '#C0392B',
    AMBER: '#E67E22',
    STABLE: '#27AE60',
    BASE: '#0A0A0A',
    ALT: '#111111',
    TEXT: '#FFFFFF',
    MUTED: '#666666',
};

const KPI = ({ label, value }) => (
    <div className="flex-1 border-r border-[#FFFFFF1A] px-6 py-8">
        <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/40 mb-2">
            {label}
        </div>
        <div className="font-mono text-5xl font-black text-white shrink-0">
            {value}
        </div>
    </div>
);

const ScoreBar = ({ score, risk }) => {
    const width = `${score * 10}%`;
    const color = COLORS[risk] || COLORS.STABLE;
    return (
        <div className="w-full h-1.5 bg-[#FFFFFF0D] relative overflow-hidden">
            <div
                className="h-full"
                style={{ width, backgroundColor: color }}
            />
        </div>
    );
};

export default function BrutalistDashboard() {
    const [items] = useState(MOCK_DATA);
    const totalExposure = FINANCE_DATA.reduce((acc, curr) => acc + curr.amount, 0);

    return (
        <div className="min-h-screen bg-[#0A0A0A] text-white font-sans selection:bg-[#C0392B] selection:text-white">
            {/* Top Strip */}
            <div className="flex border-b border-[#FFFFFF1A]">
                <KPI label="Critical Risk" value="04" />
                <KPI label="Stockout Imminent" value="12" />
                <KPI label="Pending Orders" value="08" />
                <KPI label="Liquidity Ratio" value="0.84" />
            </div>

            <div className="flex">
                {/* Priority Queue (70%) */}
                <div className="w-[70%] border-r border-[#FFFFFF1A]">
                    <table className="w-full border-collapse">
                        <thead className="sticky top-0 bg-[#0A0A0A] z-10">
                            <tr className="border-b-2 border-[#C0392B]">
                                <th className="px-6 py-4 text-left font-mono text-[10px] uppercase tracking-widest text-white/40 font-medium">Rank</th>
                                <th className="px-6 py-4 text-left font-mono text-[10px] uppercase tracking-widest text-white/40 font-medium">Medicine Name</th>
                                <th className="px-6 py-4 text-left font-mono text-[10px] uppercase tracking-widest text-white/40 font-medium">Risk</th>
                                <th className="px-6 py-4 text-left font-mono text-[10px] uppercase tracking-widest text-white/40 font-medium">Score</th>
                                <th className="px-6 py-4 text-left font-mono text-[10px] uppercase tracking-widest text-white/40 font-medium">Est. Cost</th>
                                <th className="px-6 py-4 text-left font-mono text-[10px] uppercase tracking-widest text-white/40 font-medium">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item, idx) => (
                                <tr
                                    key={item.id}
                                    className={idx % 2 === 0 ? 'bg-[#0A0A0A]' : 'bg-[#111111]'}
                                    style={{ borderBottom: '1px solid #FFFFFF0D' }}
                                >
                                    <td className="px-6 py-5 font-mono text-sm text-[#666666]">
                                        {(idx + 1).toString().padStart(2, '0')}
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="font-bold text-sm tracking-tight">{item.name}</div>
                                        <div className="font-mono text-[10px] text-[#666666] mt-0.5">{item.id}</div>
                                    </td>
                                    <td className="px-6 py-5 font-mono text-xs font-black tracking-widest uppercase" style={{ color: COLORS[item.risk] }}>
                                        {item.risk}
                                    </td>
                                    <td className="px-6 py-5 w-[140px]">
                                        <ScoreBar score={item.score} risk={item.risk} />
                                    </td>
                                    <td className="px-6 py-5 font-mono text-sm">
                                        ₹{item.cost.toLocaleString()}
                                    </td>
                                    <td className="px-6 py-5">
                                        <button className="border border-white/20 px-3 py-1 font-mono text-[10px] uppercase tracking-tighter hover:bg-white hover:text-black transition-colors">
                                            RELEASE
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Finance Snapshot (30%) */}
                <div className="w-[30%] p-10 flex flex-col h-[calc(100vh-140px)]">
                    <div className="font-mono text-[10px] tracking-[0.4em] uppercase text-white/40 mb-10 border-b border-[#FFFFFF1A] pb-4">
                        Payables Pressure
                    </div>

                    <div className="space-y-12 flex-1">
                        {FINANCE_DATA.map((f, idx) => (
                            <div key={idx} className="group">
                                <div className="flex justify-between items-baseline mb-2">
                                    <div className="text-sm font-bold tracking-tight uppercase">{f.name}</div>
                                    <div className="font-mono text-xs text-[#C0392B]">{f.days}D</div>
                                </div>
                                <div className="font-mono text-2xl font-light">₹{f.amount.toLocaleString()}</div>
                                <div className="h-px bg-[#FFFFFF1A] mt-6 group-last:hidden" />
                            </div>
                        ))}
                    </div>

                    <div className="mt-auto pt-8 border-t border-[#FFFFFF1A]">
                        <div className="flex justify-between items-end">
                            <div>
                                <div className="font-mono text-[10px] tracking-widest uppercase text-white/40 mb-1">Total Exposure</div>
                                <div className="font-mono text-4xl font-black text-[#C0392B]">
                                    ₹{totalExposure.toLocaleString()}
                                </div>
                            </div>
                        </div>
                        <button className="w-full bg-[#C0392B] text-white py-4 mt-8 font-mono text-xs uppercase tracking-[.3em] font-black pointer-events-none opacity-50">
                            LIQUIDITY_LOCK_ACTIVE
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
