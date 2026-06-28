import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore.js';
import { useUIStore } from '../store/useUIStore.js';
import { useThemeStore } from '../store/useThemeStore.js';
import { Bell, LogOut, Shield, Compass, BarChart2, Calendar, Sun, Moon, Settings } from 'lucide-react';

export default function Header({ notificationCount = 0 }) {
  const { user, logout } = useAuthStore();
  const { activeTab, setActiveTab, isNotificationsTrayOpen, setNotificationsTrayOpen } = useUIStore();
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();

  return (
    <header className="glass-panel" style={styles.header}>
      <div style={styles.left}>
        <div style={styles.logo}>
          <Shield size={22} color="var(--accent-secondary)" />
          <span style={styles.logoText}>Obsidian</span>
        </div>

        <nav style={styles.nav}>
          <button
            onClick={() => setActiveTab('tasks')}
            style={{
              ...styles.navBtn,
              ...(activeTab === 'tasks' ? styles.navBtnActive : {})
            }}
          >
            <Compass size={16} />
            <span>Tasks</span>
          </button>

          <button
            onClick={() => setActiveTab('upcoming')}
            style={{
              ...styles.navBtn,
              ...(activeTab === 'upcoming' ? styles.navBtnActive : {})
            }}
          >
            <Calendar size={16} />
            <span>Upcoming</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            style={{
              ...styles.navBtn,
              ...(activeTab === 'analytics' ? styles.navBtnActive : {})
            }}
          >
            <BarChart2 size={16} />
            <span>Analytics</span>
          </button>
        </nav>
      </div>

      <div style={styles.right}>
        {/* Notification Bell */}
        <button
          onClick={() => setNotificationsTrayOpen(!isNotificationsTrayOpen)}
          style={{
            ...styles.bellBtn,
            ...(isNotificationsTrayOpen ? styles.bellBtnActive : {})
          }}
          className="btn-icon"
        >
          <Bell size={18} />
          {notificationCount > 0 && (
            <span style={styles.badge} className="animate-soft-pulse">{notificationCount}</span>
          )}
        </button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="btn-icon"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          style={styles.themeBtn}
        >
          {theme === 'dark'
            ? <Sun size={17} color="var(--color-warning)" />
            : <Moon size={17} color="var(--accent-primary)" />
          }
        </button>

        {/* Settings Button */}
        <button
          onClick={() => navigate('/settings')}
          className="btn-icon"
          title="Open Settings"
        >
          <Settings size={17} />
        </button>

        {/* User Card */}
        {user && (
          <div style={styles.userCard}>
            <div style={styles.avatar}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div style={styles.userInfo}>
              <span style={styles.userName}>{user.name}</span>
              <span style={styles.userEmail}>{user.email}</span>
            </div>
          </div>
        )}

        {/* Logout Button */}
        <button
          onClick={logout}
          style={styles.logoutBtn}
          title="Sign out of vault"
          className="btn-icon"
        >
          <LogOut size={16} color="var(--color-error)" />
        </button>
      </div>
    </header>
  );
}

const styles = {
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 28px',
    borderRadius: '0px 0px 16px 16px',
    borderTop: 'none',
    marginBottom: '24px',
    width: '100%',
  },
  left: {
    display: 'flex',
    alignItems: 'center',
    gap: '40px',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  logoText: {
    fontFamily: 'var(--font-display)',
    fontWeight: '700',
    fontSize: '1.2rem',
    letterSpacing: '0.05em',
    background: 'linear-gradient(135deg, #fff 0%, var(--color-text-secondary) 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    background: 'rgba(255, 255, 255, 0.01)',
    border: '1px solid var(--border-glass)',
    borderRadius: '10px',
    padding: '4px',
  },
  navBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: 'transparent',
    border: 'none',
    color: 'var(--color-text-secondary)',
    padding: '8px 16px',
    borderRadius: '7px',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: '500',
    transition: 'var(--transition-smooth)',
  },
  navBtnActive: {
    background: 'rgba(255, 255, 255, 0.04)',
    color: '#fff',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  bellBtn: {
    position: 'relative',
  },
  bellBtnActive: {
    borderColor: 'var(--accent-secondary)',
    boxShadow: '0 0 10px rgba(0, 245, 212, 0.2)',
  },
  badge: {
    position: 'absolute',
    top: '-4px',
    right: '-4px',
    background: 'var(--color-error)',
    color: '#fff',
    fontSize: '0.65rem',
    fontWeight: '700',
    minWidth: '16px',
    height: '16px',
    borderRadius: '99px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '2px solid var(--bg-base)',
    padding: '0 2px',
  },
  userCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '4px 12px 4px 6px',
    background: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid var(--border-glass)',
    borderRadius: '10px',
  },
  avatar: {
    width: '28px',
    height: '28px',
    borderRadius: '6px',
    background: 'linear-gradient(135deg, var(--accent-primary) 0%, #6f2dbd 100%)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '700',
    fontSize: '0.85rem',
    fontFamily: 'var(--font-display)',
  },
  userInfo: {
    display: 'flex',
    flexDirection: 'column',
    textAlign: 'left',
  },
  userName: {
    fontSize: '0.8rem',
    fontWeight: '600',
    color: '#fff',
    lineHeight: '1.2',
  },
  userEmail: {
    fontSize: '0.65rem',
    color: 'var(--color-text-muted)',
  },
  logoutBtn: {
    borderColor: 'rgba(239, 68, 68, 0.1)',
  },
  themeBtn: {
    transition: 'var(--transition-fast)',
  },
};
