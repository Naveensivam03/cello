/**
 * @param {{ children: React.ReactNode, variant?: 'default'|'muted'|'rust' }} props
 */
export default function MonoData({ children, variant = 'default' }) {
  let color = 'var(--text-primary)';
  if (variant === 'muted') color = 'var(--text-muted)';
  else if (variant === 'rust') color = 'var(--rust)';
  else if (variant === 'danger') color = 'var(--rust-deep)';
  else if (variant === 'amber') color = 'var(--amber)';
  else if (variant === 'inverse') color = '#F0EAE0';

  return (
    <span
      style={{
        fontFamily: 'var(--font-mono)',
        fontSize: 11,
        color,
      }}
    >
      {children}
    </span>
  );
}
