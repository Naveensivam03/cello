/**
 * @param {{ children: React.ReactNode }} props
 */
export default function SectionLabel({ children }) {
  return (
    <div
      style={{
        fontFamily: 'var(--font-ui)',
        fontSize: 10,
        fontWeight: 700,
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
        color: 'var(--rust)',
        marginBottom: 12,
      }}
    >
      {children}
    </div>
  );
}
