import { type FormEvent, useState } from 'react';
import type { LoginPayload, RegisterPayload, UserRole } from '../types';

interface AuthFormProps {
  onLogin: (payload: LoginPayload) => Promise<void>;
  onRegister: (payload: RegisterPayload) => Promise<void>;
  busy: boolean;
}

export default function AuthForm({ onLogin, onRegister, busy }: AuthFormProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('user');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (mode === 'login') {
      await onLogin({ email: email.trim(), password });
    } else {
      await onRegister({
        name: name.trim(),
        email: email.trim(),
        password,
        role
      });
    }
  }

  return (
    <div className="panel-card" style={{ width: '100%', maxWidth: 420 }}>
      <h2 style={{ marginTop: 0, marginBottom: 12 }}>Webhook Admin Panel</h2>

      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        <button
          type="button"
          className={mode === 'login' ? 'btn-primary' : 'btn-secondary'}
          disabled={busy}
          onClick={() => setMode('login')}
        >
          Login
        </button>
        <button
          type="button"
          className={mode === 'register' ? 'btn-primary' : 'btn-secondary'}
          disabled={busy}
          onClick={() => setMode('register')}
        >
          Register
        </button>
      </div>

      <form onSubmit={handleSubmit} className="stack-form">
        {mode === 'register' && (
          <input
            className="field-input"
            type="text"
            placeholder="Nama lengkap"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        )}

        <input
          className="field-input"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          className="field-input"
          type="password"
          placeholder="Password (min. 6 karakter)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={6}
          required
        />

        {mode === 'register' && (
          <select
            className="field-select"
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
          >
            <option value="user">Role: user</option>
            <option value="staff">Role: staff</option>
            <option value="admin">Role: admin</option>
          </select>
        )}

        <button type="submit" className="btn-primary" disabled={busy}>
          {busy ? 'Memproses...' : mode === 'login' ? 'Masuk' : 'Daftar & Masuk'}
        </button>
      </form>
    </div>
  );
}