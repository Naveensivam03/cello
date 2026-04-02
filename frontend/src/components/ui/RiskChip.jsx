const LEVEL_COLORS = {
  CRITICAL: 'var(--rust-deep)',
  HIGH: 'var(--rust)',
  MEDIUM: 'var(--amber)',
  LOW: 'var(--green)',
};

export default function RiskChip({ level, flexibility, children, className = '' }) {
  if (flexibility) {
    const f = String(flexibility).toLowerCase();
    const dots = f === 'low' ? '●○○' : f === 'medium' ? '●●○' : '●●●';
    const color = f === 'low' ? 'var(--rust-deep)' : f === 'medium' ? 'var(--amber)' : 'var(--green)';
    const muted = 'var(--text-muted)';

    return (
      <div className={`flex gap-[3px] items-center ${className}`}>
        {dots.split('').map((dot, i) => (
          <span
            key={i}
            style={{
              color: dot === '●' ? color : muted,
              fontSize: 7,
              lineHeight: 1
            }}
          >
            ●
          </span>
        ))}
      </div>
    );
  }

  const color = LEVEL_COLORS[level] || LEVEL_COLORS.LOW;
  return (
    <span
      className={className}
      style={{
        fontFamily: 'var(--font-ui)',
        fontSize: '10px',
        fontWeight: 700,
        letterSpacing: '0.16em',
        textTransform: 'uppercase',
        color,
      }}
    >
      {children || level}
    </span>
  );
}
