import type { ReactNode } from 'react';
import type { AdminTab, User } from '../types';
import { LogoutIcon, MenuTabIcon } from './NavIcons';

interface AdminLayoutProps {
  user: User;
  activeTab: AdminTab;
  transactionCount: number;
  onSelectTab: (tab: AdminTab) => void;
  onLogout: () => Promise<void>;
  children: ReactNode;
}

const MENU_ITEMS: { key: AdminTab; label: string }[] = [
  { key: 'transactions', label: 'Transaksi' },
  { key: 'webhook', label: 'Webhook' },
  { key: 'account', label: 'Akun' }
];

export default function AdminLayout({
  user,
  activeTab,
  transactionCount,
  onSelectTab,
  onLogout,
  children
}: AdminLayoutProps) {
  const activeMenu = MENU_ITEMS.find((item) => item.key === activeTab) || MENU_ITEMS[0];

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div>
          <div className="admin-brand">
            <div className="admin-brand-title">Webhook Admin</div>
            <div className="admin-brand-sub">React TS + Node MySQL</div>
          </div>

          <nav className="admin-nav-list" aria-label="Sidebar Navigasi">
            {MENU_ITEMS.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`admin-nav-btn ${activeTab === item.key ? 'active' : ''}`}
                onClick={() => onSelectTab(item.key)}
              >
                <span className="admin-nav-left">
                  <MenuTabIcon tab={item.key} />
                  <span>{item.label}</span>
                </span>
                {item.key === 'transactions' && (
                  <span className="nav-count-pill">{transactionCount}</span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div>
          <div className="sidebar-user-card">
            <div className="sidebar-user-name">{user.name}</div>
            <div className="sidebar-user-meta">
              {user.email} · <strong>{user.role}</strong>
            </div>
          </div>

          <button
            type="button"
            className="btn-secondary"
            style={{ width: '100%' }}
            onClick={onLogout}
          >
            <LogoutIcon />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <MenuTabIcon tab={activeTab} />
            <strong>{activeMenu.label}</strong>
            <span style={{ fontSize: 12, color: '#64748b' }}>
              ({user.name} · {user.role})
            </span>
          </div>

          <button type="button" className="btn-secondary" onClick={onLogout}>
            <LogoutIcon />
            <span>Logout</span>
          </button>
        </header>

        <main className="admin-content">{children}</main>
      </div>

      <nav className="mobile-bottom-menu" aria-label="Menu Bawah">
        {MENU_ITEMS.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`mobile-bottom-btn ${activeTab === item.key ? 'active' : ''}`}
            onClick={() => onSelectTab(item.key)}
          >
            <MenuTabIcon tab={item.key} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}