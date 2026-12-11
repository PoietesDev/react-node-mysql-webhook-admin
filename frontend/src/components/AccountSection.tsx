import type { User } from '../types';

interface AccountSectionProps {
  user: User;
  onLogout: () => Promise<void>;
}

export default function AccountSection({ user, onLogout }: AccountSectionProps) {
  return (
    <div className="panel-card">
      <h3 style={{ marginTop: 0, marginBottom: 12 }}>Profil & Sesi</h3>
      <p style={{ margin: '4px 0' }}>
        <strong>Nama:</strong> {user.name}
      </p>
      <p style={{ margin: '4px 0' }}>
        <strong>Email:</strong> {user.email}
      </p>
      <p style={{ margin: '4px 0 16px 0' }}>
        <strong>Role:</strong> {user.role}
      </p>

      <button type="button" className="btn-danger" onClick={onLogout}>
        Logout (Revoke Refresh Token)
      </button>
    </div>
  );
}