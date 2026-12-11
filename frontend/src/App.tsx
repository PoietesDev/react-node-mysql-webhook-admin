import { useEffect, useState } from 'react';
import './styles/admin.css';
import { getCurrentUser, loginUser, logoutUser, registerUser } from './api/authApi';
import { createIdempotentTransaction, fetchTransactions } from './api/transactionApi';
import AuthForm from './components/AuthForm';
import AdminLayout from './components/AdminLayout';
import TransactionSection from './components/TransactionSection';
import WebhookSimulator from './components/WebhookSimulator';
import AccountSection from './components/AccountSection';
import type {
  AdminTab,
  CreateTransactionPayload,
  LoginPayload,
  RegisterPayload,
  Transaction,
  User
} from './types';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('transactions');
  const [initializing, setInitializing] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [webhookRefCode, setWebhookRefCode] = useState('INV-2026-001');
  const [loadingList, setLoadingList] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  async function loadTransactions() {
    setLoadingList(true);
    setErrorMsg('');
    try {
      const list = await fetchTransactions();
      setTransactions(list);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat transaksi.');
    } finally {
      setLoadingList(false);
    }
  }

  useEffect(() => {
    (async () => {
      try {
        const profile = await getCurrentUser();
        setUser(profile);
        if (profile) {
          await loadTransactions();
        }
      } finally {
        setInitializing(false);
      }
    })();
  }, []);

  async function handleLogin(payload: LoginPayload) {
    setBusy(true);
    setErrorMsg('');
    setNotice('');
    try {
      const res = await loginUser(payload);
      setUser(res.user);
      setActiveTab('transactions');
      await loadTransactions();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Login gagal.');
    } finally {
      setBusy(false);
    }
  }

  async function handleRegister(payload: RegisterPayload) {
    setBusy(true);
    setErrorMsg('');
    setNotice('');
    try {
      const res = await registerUser(payload);
      setUser(res.user);
      setActiveTab('transactions');
      await loadTransactions();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Registrasi gagal.');
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    setErrorMsg('');
    setNotice('');
    await logoutUser();
    setUser(null);
    setTransactions([]);
    setActiveTab('transactions');
  }

  async function handleCreateTransaction(
    payload: CreateTransactionPayload,
    idempotencyKey: string
  ) {
    setBusy(true);
    setErrorMsg('');
    setNotice('');
    try {
      const result = await createIdempotentTransaction(payload, idempotencyKey);
      setWebhookRefCode(result.data.referenceCode);
      setNotice(
        result.replayed
          ? `Idempotent replay terdeteksi (${idempotencyKey}) — tidak membuat baris ganda.`
          : `Transaksi ${result.data.referenceCode} tersimpan (${result.data.status}).`
      );
      await loadTransactions();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal membuat transaksi.');
    } finally {
      setBusy(false);
    }
  }

  function handleSelectForWebhook(referenceCode: string) {
    setWebhookRefCode(referenceCode);
    setActiveTab('webhook');
  }

  if (initializing) {
    return <p style={{ textAlign: 'center', marginTop: 40 }}>Memeriksa sesi...</p>;
  }

  if (!user) {
    return (
      <div className="auth-page">
        <div style={{ width: '100%', maxWidth: 420 }}>
          {errorMsg && <p style={{ color: '#dc2626', marginTop: 0 }}>{errorMsg}</p>}
          <AuthForm onLogin={handleLogin} onRegister={handleRegister} busy={busy} />
        </div>
      </div>
    );
  }

  return (
    <AdminLayout
      user={user}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onLogout={handleLogout}
    >
      {errorMsg && <p style={{ color: '#dc2626', marginTop: 0 }}>{errorMsg}</p>}
      {notice && <p style={{ color: '#166534', marginTop: 0 }}>{notice}</p>}

      {activeTab === 'transactions' && (
        <TransactionSection
          transactions={transactions}
          loading={loadingList}
          busy={busy}
          onCreate={handleCreateTransaction}
          onSelectForWebhook={handleSelectForWebhook}
        />
      )}

      {activeTab === 'webhook' && (
        <WebhookSimulator
          initialReferenceCode={webhookRefCode}
          onCompleted={loadTransactions}
        />
      )}

      {activeTab === 'account' && (
        <AccountSection user={user} onLogout={handleLogout} />
      )}
    </AdminLayout>
  );
}