const SIDE = {
  critical: 'var(--rust-deep)',
  warn: 'var(--amber)',
  ok: 'var(--green)',
  neutral: 'var(--border-mid)',
};

export default function KpiCard({ label, value, sub, variant }) {
  return (
    <div
      className="flex-1 flex flex-col min-w-0 kpi-card"
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border-subtle)',
        borderLeft: `3px solid ${SIDE[variant] || SIDE.neutral}`,
        padding: '20px 20px 18px',
      }}
    >
      <div
        style={{
          fontFamily: 'var(--font-ui)',
          fontSize: 10,
          fontWeight: 600,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: 'var(--text-muted)',
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 44,
          fontWeight: 600,
          lineHeight: 1,
          color: 'var(--text-primary)',
          margin: '8px 0 4px',
        }}
      >
        {value}
      </div>
      {sub ? (
        <div
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: 12,
            color: 'var(--text-secondary)',
          }}
        >
          {sub}
        </div>
      ) : null}
    </div>
  );
}
