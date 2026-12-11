import { type FormEvent, useMemo, useState } from 'react';
import { generateIdempotencyKey } from '../api/http';
import type {
  CreateTransactionPayload,
  Transaction,
  TransactionStatus
} from '../types';

interface TransactionSectionProps {
  transactions: Transaction[];
  loading: boolean;
  busy: boolean;
  onCreate: (payload: CreateTransactionPayload, idempotencyKey: string) => Promise<void>;
  onSelectForWebhook: (referenceCode: string) => void;
}

export default function TransactionSection({
  transactions,
  loading,
  busy,
  onCreate,
  onSelectForWebhook
}: TransactionSectionProps) {
  const [referenceCode, setReferenceCode] = useState('INV-2026-001');
  const [amount, setAmount] = useState('150000');
  const [currency, setCurrency] = useState('IDR');
  const [notes, setNotes] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState(() => generateIdempotencyKey('trx'));

  const [statusFilter, setStatusFilter] = useState<'ALL' | TransactionStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const metrics = useMemo(() => {
    let paidCount = 0;
    let pendingCount = 0;
    let failedCount = 0;
    let paidSum = 0;
    let totalSum = 0;

    for (const trx of transactions) {
      const val = Number(trx.amount || 0);
      totalSum += val;
      if (trx.status === 'PAID') {
        paidCount += 1;
        paidSum += val;
      } else if (trx.status === 'FAILED') {
        failedCount += 1;
      } else {
        pendingCount += 1;
      }
    }

    return {
      totalCount: transactions.length,
      paidCount,
      pendingCount,
      failedCount,
      paidSum,
      totalSum
    };
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((trx) => {
      const matchStatus = statusFilter === 'ALL' || trx.status === statusFilter;
      const matchSearch =
        !q ||
        trx.referenceCode.toLowerCase().includes(q) ||
        (trx.notes || '').toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [transactions, statusFilter, searchQuery]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    await onCreate(
      {
        referenceCode: referenceCode.trim(),
        amount: Number(amount),
        currency: currency.trim() || 'IDR',
        notes: notes.trim() || undefined
      },
      idempotencyKey.trim()
    );
  }

  return (
    <>
      <section className="stats-grid" aria-label="Ringkasan Transaksi">
        <div className="stat-card">
          <div className="stat-label">Total Transaksi</div>
          <div className="stat-value">{metrics.totalCount}</div>
          <div className="stat-sub">
            Akumulasi: IDR {metrics.totalSum.toLocaleString('id-ID')}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">PAID (Berhasil)</div>
          <div className="stat-value">{metrics.paidCount}</div>
          <div className="stat-sub">
            Cair: IDR {metrics.paidSum.toLocaleString('id-ID')}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">PENDING</div>
          <div className="stat-value">{metrics.pendingCount}</div>
          <div className="stat-sub">Menunggu callback webhook</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">FAILED</div>
          <div className="stat-value">{metrics.failedCount}</div>
          <div className="stat-sub">Ditolak / gagal bayar</div>
        </div>
      </section>

      <div className="panel-card">
        <div className="panel-header-row">
          <h3 style={{ margin: 0 }}>Buat Transaksi (Idempotency-Key)</h3>
          <button
            type="button"
            className="btn-secondary"
            disabled={busy}
            onClick={() => setIdempotencyKey(generateIdempotencyKey('trx'))}
          >
            Generate Key Baru
          </button>
        </div>

        <form onSubmit={handleSubmit} className="stack-form">
          <div className="row-2">
            <div className="field-group">
              <label className="field-label" htmlFor="trx-ref">
                Reference Code
              </label>
              <input
                id="trx-ref"
                className="field-input"
                placeholder="Reference Code (mis. INV-2026-001)"
                value={referenceCode}
                onChange={(e) => setReferenceCode(e.target.value)}
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="trx-amount">
                Nominal
              </label>
              <input
                id="trx-amount"
                className="field-input"
                type="number"
                min="1"
                step="any"
                placeholder="Nominal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="row-2">
            <div className="field-group">
              <label className="field-label" htmlFor="trx-currency">
                Currency
              </label>
              <input
                id="trx-currency"
                className="field-input"
                placeholder="Currency (IDR)"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="trx-notes">
                Catatan
              </label>
              <input
                id="trx-notes"
                className="field-input"
                placeholder="Catatan (opsional)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="trx-idem">
              Idempotency-Key
            </label>
            <div className="key-inline-row">
              <input
                id="trx-idem"
                className="field-input"
                placeholder="Idempotency-Key"
                value={idempotencyKey}
                onChange={(e) => setIdempotencyKey(e.target.value)}
                required
              />
              <button
                type="button"
                className="btn-secondary"
                disabled={busy}
                onClick={() => setIdempotencyKey(generateIdempotencyKey('trx'))}
              >
                Key Baru
              </button>
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={busy}>
            {busy
              ? 'Mengirim...'
              : 'Kirim Transaksi (Klik ulang dengan key sama untuk uji replay)'}
          </button>
        </form>
      </div>

      <div className="panel-card">
        <div className="panel-header-row">
          <h3 style={{ margin: 0 }}>Daftar Transaksi ({filteredTransactions.length})</h3>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              className="field-input"
              style={{ width: 210 }}
              placeholder="Cari reference / catatan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <select
              className="field-select"
              style={{ width: 150 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | TransactionStatus)}
            >
              <option value="ALL">Semua Status</option>
              <option value="PENDING">PENDING</option>
              <option value="PAID">PAID</option>
              <option value="FAILED">FAILED</option>
            </select>
          </div>
        </div>

        {loading ? (
          <p style={{ margin: 0 }}>Memuat transaksi...</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Nominal</th>
                  <th>Status</th>
                  <th>Catatan</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={5}>Belum ada transaksi.</td>
                  </tr>
                ) : (
                  filteredTransactions.map((trx) => {
                    const badgeClass =
                      trx.status === 'PAID'
                        ? 'badge badge-paid'
                        : trx.status === 'FAILED'
                        ? 'badge badge-failed'
                        : 'badge badge-pending';

                    return (
                      <tr key={trx.id}>
                        <td>{trx.referenceCode}</td>
                        <td>
                          {trx.currency} {Number(trx.amount).toLocaleString('id-ID')}
                        </td>
                        <td>
                          <span className={badgeClass}>{trx.status}</span>
                        </td>
                        <td>{trx.notes || '-'}</td>
                        <td>
                          <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => onSelectForWebhook(trx.referenceCode)}
                          >
                            Simulasi Webhook
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}