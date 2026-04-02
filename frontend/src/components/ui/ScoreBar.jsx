const FILL = {
  rust: 'var(--rust)',
  amber: 'var(--amber)',
  green: 'var(--green)',
};

/**
 * @param {{ score: number, color: 'rust'|'amber'|'green' }} props
 */
export default function ScoreBar({ score }) {
  const s = Number(score);
  const pct = Math.max(0, Math.min(100, (s / 10) * 100));

  let fill = 'var(--green)';
  if (s >= 7) fill = 'var(--rust-deep)';
  else if (s >= 4) fill = 'var(--amber)';

  return (
    <div className="flex items-center gap-[10px] min-w-[120px]">
      <div
        className="grow"
        style={{
          height: 5,
          background: 'var(--border-subtle)',
          opacity: 0.5,
          borderRadius: 0,
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${pct}%`,
            background: fill,
            borderRadius: 0,
            opacity: 1, /* Ensure fill is fully opaque */
          }}
        />
      </div>
      <span
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 13,
          color: 'var(--text-secondary)',
          minWidth: 28,
          textAlign: 'right',
        }}
      >
        {s.toFixed(1)}
      </span>
    </div>
  );
}
