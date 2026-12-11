import { type FormEvent, useEffect, useState } from 'react';
import { simulatePaymentWebhook } from '../api/webhookApi';
import type { WebhookCallbackResult } from '../types';

interface WebhookSimulatorProps {
  initialReferenceCode?: string;
  onCompleted: () => Promise<void>;
}

export default function WebhookSimulator({
  initialReferenceCode = 'INV-2026-001',
  onCompleted
}: WebhookSimulatorProps) {
  const [referenceCode, setReferenceCode] = useState(initialReferenceCode);
  const [status, setStatus] = useState<'PAID' | 'FAILED'>('PAID');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [lastResult, setLastResult] = useState<WebhookCallbackResult | null>(null);

  useEffect(() => {
    if (initialReferenceCode) {
      setReferenceCode(initialReferenceCode);
    }
  }, [initialReferenceCode]);

  async function handleSimulate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setErrorMsg('');
    try {
      const result = await simulatePaymentWebhook({
        referenceCode: referenceCode.trim(),
        status
      });
      setLastResult(result);
      await onCompleted();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal mengirim webhook.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="panel-card">
      <h3 style={{ marginTop: 0, marginBottom: 12 }}>
        Payment Webhook Simulator (HMAC-SHA256)
      </h3>

      {errorMsg && <p style={{ color: '#dc2626', marginTop: 0 }}>{errorMsg}</p>}

      <form onSubmit={handleSimulate} className="stack-form">
        <div className="row-2">
          <input
            className="field-input"
            placeholder="Reference Code transaksi"
            value={referenceCode}
            onChange={(e) => setReferenceCode(e.target.value)}
            required
          />
          <select
            className="field-select"
            value={status}
            onChange={(e) => setStatus(e.target.value as 'PAID' | 'FAILED')}
          >
            <option value="PAID">Status: PAID</option>
            <option value="FAILED">Status: FAILED</option>
          </select>
        </div>

        <button type="submit" className="btn-primary" disabled={busy}>
          {busy ? 'Mengirim Callback...' : 'Kirim Signed Webhook Callback'}
        </button>
      </form>

      {lastResult && (
        <pre className="code-box">
          {JSON.stringify(
            {
              status: lastResult.data.status,
              referenceCode: lastResult.data.referenceCode,
              replayed: lastResult.replayed,
              idempotencyKey: lastResult.idempotencyKey,
              timestamp: lastResult.timestamp,
              signature: lastResult.signature
            },
            null,
            2
          )}
        </pre>
      )}
    </div>
  );
}