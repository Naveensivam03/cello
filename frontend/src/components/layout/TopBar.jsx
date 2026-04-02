import { useEffect, useState } from 'react';
import { inventoryApi, financeApi } from '../../config/api';
import StatusPill from '../ui/StatusPill';

export default function TopBar() {
  const [status, setStatus] = useState('SYNCING');

  useEffect(() => {
    let cancelled = false;

    async function check() {
      try {
        const [inv, fin] = await Promise.allSettled([
          inventoryApi.get('/api/inventory/service-health'),
          financeApi.get('/api/finance/service-health'),
        ]);
        const invOk =
          inv.status === 'fulfilled' && inv.value?.data?.ok === true;
        const finOk =
          fin.status === 'fulfilled' && fin.value?.data?.ok === true;
        if (!cancelled) setStatus(invOk && finOk ? 'LIVE' : 'OFFLINE');
      } catch {
        if (!cancelled) setStatus('OFFLINE');
      }
    }

    check();
    const t = setInterval(check, 30000);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, []);

  return (
    <header
      className="flex items-center justify-between px-5"
      style={{
        height: '44px',
        background: '#0F0A05',
        borderBottom: '1px solid #2A1F14',
      }}
    >
      <div className="flex items-center">
        <div className="flex items-baseline">
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 500, color: 'var(--rust)' }}>
            CELLO
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 400, color: 'var(--text-muted)' }}>
            .OPS
          </span>
        </div>
        <span
          style={{
            fontFamily: 'var(--font-ui)',
            fontSize: 9,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
            marginLeft: 12,
            fontWeight: 500,
          }}
        >
          HOSPITAL OPERATIONS
        </span>
      </div>

      <div
        style={{
          border: '1px solid var(--rust)',
          color: 'var(--rust)',
          fontSize: 9,
          fontFamily: 'var(--font-ui)',
          textTransform: 'uppercase',
          letterSpacing: '0.14em',
          padding: '2px 8px',
          borderRadius: 0
        }}
      >
        LIVE
      </div>
    </header>
  );
}
