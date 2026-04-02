import { NavLink } from 'react-router-dom';

const linkBase = "block font-mono text-[11px] tracking-[0.2em] uppercase px-6 py-4 transition-all duration-300 border-l-4 border-transparent flex items-center gap-3";

export default function Sidebar() {
  return (
    <aside
      className="shrink-0 flex flex-col relative z-20"
      style={{
        width: 'var(--sidebar-w)',
        background: 'var(--sidebar-bg)',
        minHeight: 'calc(100vh - var(--topbar-h))',
      }}
    >
      <div className="font-ui text-[9px] font-bold tracking-[0.2em] uppercase px-6 pt-10 pb-6 whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
        PROTOCOL VIEWS
      </div>

      <nav className="flex-1">
        <NavItem to="/" label="Restock" icon="inventory_2" />
        <NavItem to="/forecast" label="Forecast" icon="trending_up" />
        <NavItem to="/priority" label="Priority" icon="priority_high" />
        <NavItem to="/payments" label="Settlements" icon="account_balance_wallet" />
      </nav>

      <div className="px-6 py-8 mt-auto flex items-center gap-2">
        <div className="w-[6px] h-[6px] rounded-full bg-[var(--rust)] animate-[pulse-fast_1s_ease-in-out_infinite_alternate]"></div>
        <span className="font-mono text-[9px] tracking-[0.14em] text-[var(--rust)] uppercase">LIVE</span>
      </div>

      <style>{`
        @keyframes pulse-fast {
          0% { opacity: 1; }
          100% { opacity: 0.3; }
        }
      `}</style>
    </aside>
  );
}

function NavItem({ to, label, icon }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-3 h-[44px] pl-[20px] font-ui text-[11px] tracking-[0.16em] uppercase transition-all duration-300 ${isActive
          ? 'bg-[var(--sidebar-active-bg)] border-l-2 border-[var(--rust)]'
          : 'hover:bg-[#1C1610]'
        }`
      }
      style={({ isActive }) => ({
        color: isActive ? 'var(--rust)' : 'var(--text-muted)'
      })}
    >
      <span className="material-symbols-outlined text-[18px]" style={{ fontSize: 18, width: 18 }}>{icon}</span>
      {label}
    </NavLink>
  );
}
