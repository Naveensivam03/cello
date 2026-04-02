import { useState } from 'react';
import SectionLabel from '../ui/SectionLabel';
import ActionButton from '../ui/ActionButton';
import ReasonCard from '../ui/ReasonCard';
import { inventoryApi } from '../../config/api';

/**
 * Google Gemini brief — generated server-side using GEMINI_API_KEY.
 */
export default function AiExecutiveBrief({ disabled }) {
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);
  const [missingKey, setMissingKey] = useState(false);

  function handleApiError(e) {
    const status = e.response?.status;
    const code = e.response?.data?.code;
    const msg =
      e.response?.data?.error ||
      e.message ||
      'Could not reach the AI summary endpoint.';
    if (status === 503 && code === 'MISSING_API_KEY') {
      setMissingKey(true);
      setError(
        'Add GEMINI_API_KEY to inventory-intelligence/.env (Google AI Studio), then restart the API.'
      );
      return;
    }
    setError(msg);
  }

  async function generate() {
    setError(null);
    setInfo(null);
    setMissingKey(false);
    setLoading(true);
    setSummary('');
    try {
      const res = await inventoryApi.post('/api/inventory/ai-summary', {});
      if (res.data?.success && res.data?.summary) {
        setSummary(res.data.summary);
        if (res.data?.source === 'fallback' && res.data?.warning) {
          setInfo(res.data.warning);
        }
      } else {
        setError(res.data?.error || 'Unexpected response');
      }
    } catch (e) {
      handleApiError(e);
    } finally {
      setLoading(false);
    }
  }

  async function downloadPdfReport() {
    setError(null);
    setInfo(null);
    setMissingKey(false);
    setDownloading(true);
    try {
      const res = await inventoryApi.post('/api/inventory/ai-summary/pdf', {}, { responseType: 'blob' });
      const file = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(file);
      const anchor = document.createElement('a');
      const today = new Date().toISOString().slice(0, 10);
      anchor.href = url;
      anchor.download = `inventory-executive-report-${today}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
      const source = res.headers?.['x-report-source'];
      const warning = res.headers?.['x-report-warning'];
      if (source === 'fallback' && warning) {
        setInfo(warning);
      }
    } catch (e) {
      if (e.response?.data instanceof Blob) {
        try {
          const text = await e.response.data.text();
          const parsed = JSON.parse(text);
          e.response.data = parsed;
        } catch (_blobParseErr) {
          // Keep fallback behavior.
        }
      }
      handleApiError(e);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div
      style={{
        background: '#18110A',
        borderRadius: 0,
        padding: '18px 24px',
        border: 'none'
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <div style={{
            fontFamily: 'var(--font-ui)',
            fontSize: 9,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: 'var(--rust)'
          }}>
            AI EXECUTIVE BRIEF
          </div>
          <p
            style={{
              margin: '8px 0 0',
              fontFamily: 'var(--font-body)',
              fontSize: 13,
              color: '#A89880',
              maxWidth: 540,
              lineHeight: 1.6,
            }}
          >
            One-click narrative from live restock and payables data via{' '}
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>Google Gemini</span>.
            Useful for ward huddles, pharmacy–finance alignment, and weekly steering.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={generate}
            disabled={disabled || loading || downloading}
            style={{
              border: '1px solid var(--rust)',
              color: 'var(--rust)',
              background: 'transparent',
              borderRadius: 0,
              fontFamily: 'var(--font-ui)',
              fontSize: 10,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              padding: '9px 18px',
              cursor: 'pointer',
              opacity: (disabled || loading || downloading) ? 0.5 : 1
            }}
            className="hover:opacity-75 transition-opacity"
          >
            {loading ? 'Generating…' : 'Preview brief'}
          </button>
          <button
            onClick={downloadPdfReport}
            disabled={disabled || downloading || loading}
            style={{
              background: 'var(--rust)',
              color: '#F0EAE0',
              border: 'none',
              borderRadius: 0,
              fontFamily: 'var(--font-ui)',
              fontSize: 10,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              padding: '9px 18px',
              cursor: 'pointer',
              opacity: (disabled || downloading || loading) ? 0.5 : 1
            }}
            className="hover:opacity-85 transition-opacity"
          >
            {downloading ? 'Generating…' : 'Generate report'}
          </button>
        </div>
      </div>

      {(loading || downloading) ? (
        <div className="font-mono text-[10px] text-[var(--rust)] pt-4">
          LOADING...
        </div>
      ) : null}

      {error ? (
        <div className="mt-4 pt-4 border-t border-white/10">
          <ReasonCard text={error} />
        </div>
      ) : null}

      {summary && !loading ? (
        <div
          style={{
            marginTop: 16,
            paddingTop: 16,
            borderTop: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: 13,
              lineHeight: 1.65,
              color: '#A89880',
              whiteSpace: 'pre-wrap',
            }}
          >
            {summary}
          </div>
        </div>
      ) : null}
    </div>
  );
}
