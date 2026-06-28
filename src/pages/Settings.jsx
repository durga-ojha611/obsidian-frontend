import React, { useState } from 'react';
import { useAuthStore } from '../store/useAuthStore.js';
import { useThemeStore } from '../store/useThemeStore.js';
import Header from '../components/Header.jsx';
import { User, Palette, Bell, AlertTriangle, X } from 'lucide-react';

export default function Settings() {
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  
  const [activeTab, setActiveTab] = useState('account');
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState('');
  
  // Dummy states for settings
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    updates: true,
  });

  const handleDeleteAccount = () => {
    if (deleteConfirmation.toLowerCase() === 'delete my account') {
      alert("Account deleted. (Simulated)");
      logout();
    }
  };

  const Switch = ({ checked, onChange }) => (
    <div 
      onClick={() => onChange(!checked)}
      style={{
        width: '44px',
        height: '24px',
        borderRadius: '12px',
        background: checked ? 'var(--accent-primary)' : 'rgba(255,255,255,0.1)',
        position: 'relative',
        cursor: 'pointer',
        transition: 'background 0.3s',
        border: '1px solid var(--border-glass)'
      }}
    >
      <div 
        style={{
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          background: '#fff',
          position: 'absolute',
          top: '2px',
          left: checked ? '22px' : '3px',
          transition: 'left 0.3s',
          boxShadow: '0 1px 3px rgba(0,0,0,0.3)'
        }}
      />
    </div>
  );

  return (
    <div style={styles.container}>
      {/* Top Navigation */}
      <Header />

      <div style={styles.workspace}>
        {/* Settings Sidebar */}
        <aside style={styles.sidebar}>
          <div style={styles.sidebarHeader}>
            <h3 style={styles.sidebarTitle}>Settings</h3>
          </div>
          
          <nav style={styles.sidebarNav}>
            <button
              onClick={() => setActiveTab('account')}
              style={{
                ...styles.navItem,
                ...(activeTab === 'account' ? styles.navItemActive : {})
              }}
            >
              <User size={16} />
              <span>Account</span>
            </button>
            <button
              onClick={() => setActiveTab('theme')}
              style={{
                ...styles.navItem,
                ...(activeTab === 'theme' ? styles.navItemActive : {})
              }}
            >
              <Palette size={16} />
              <span>Theme</span>
            </button>
            <button
              onClick={() => setActiveTab('notifications')}
              style={{
                ...styles.navItem,
                ...(activeTab === 'notifications' ? styles.navItemActive : {})
              }}
            >
              <Bell size={16} />
              <span>Notifications</span>
            </button>
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="glass-panel" style={styles.mainContent}>
          {activeTab === 'account' && (
            <div className="animate-fade-in" style={styles.tabContent}>
              <h2 style={styles.sectionHeading}>Account Settings</h2>
              <p style={styles.sectionDesc}>Update your profile details and manage your account.</p>
              
              <div style={styles.formGroup}>
                <label style={styles.label}>Full Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="glass-input" 
                  placeholder="Enter your full name" 
                />
              </div>
              
              <div style={styles.formGroup}>
                <label style={styles.label}>Email Address</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="glass-input" 
                  placeholder="name@company.com" 
                />
              </div>
              
              <div style={styles.formGroup}>
                <label style={styles.label}>New Password</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="glass-input" 
                  placeholder="••••••••" 
                />
              </div>
              
              <div style={styles.actionRow}>
                <button className="btn-primary">Save Changes</button>
              </div>

              {/* Danger Zone */}
              <div style={styles.dangerZone}>
                <h3 style={styles.dangerTitle}>Danger Zone</h3>
                <p style={styles.dangerDesc}>Permanently delete your account and all associated data. This action cannot be undone.</p>
                <button 
                  onClick={() => setDeleteModalOpen(true)}
                  style={styles.deleteBtn}
                >
                  <AlertTriangle size={16} />
                  Delete Account
                </button>
              </div>
            </div>
          )}

          {activeTab === 'theme' && (
            <div className="animate-fade-in" style={styles.tabContent}>
              <h2 style={styles.sectionHeading}>Theme & Appearance</h2>
              <p style={styles.sectionDesc}>Customize the look and feel of your workspace.</p>
              
              <div style={styles.themeToggleRow}>
                <span style={styles.themeLabel}>Current Theme: <strong>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</strong></span>
                <button onClick={toggleTheme} className="btn-secondary">
                  Toggle Theme
                </button>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="animate-fade-in" style={styles.tabContent}>
              <h2 style={styles.sectionHeading}>Notification Preferences</h2>
              <p style={styles.sectionDesc}>Choose what updates you want to receive.</p>
              
              <div style={styles.toggleRow}>
                <div>
                  <h4 style={styles.toggleTitle}>Email Notifications</h4>
                  <p style={styles.toggleDesc}>Receive daily summaries and alerts via email.</p>
                </div>
                <Switch 
                  checked={notifications.email} 
                  onChange={(val) => setNotifications(prev => ({...prev, email: val}))} 
                />
              </div>
              
              <div style={styles.toggleRow}>
                <div>
                  <h4 style={styles.toggleTitle}>Push Notifications</h4>
                  <p style={styles.toggleDesc}>Get real-time alerts in your browser.</p>
                </div>
                <Switch 
                  checked={notifications.push} 
                  onChange={(val) => setNotifications(prev => ({...prev, push: val}))} 
                />
              </div>
              
            </div>
          )}
        </main>
      </div>

      {/* Delete Account Modal */}
      {isDeleteModalOpen && (
        <div style={styles.modalOverlay}>
          <div className="glass-panel animate-fade-in" style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>Confirm Account Deletion</h3>
              <button 
                onClick={() => { setDeleteModalOpen(false); setDeleteConfirmation(''); }}
                style={styles.closeBtn}
              >
                <X size={18} />
              </button>
            </div>
            
            <div style={styles.modalBody}>
              <p style={styles.modalWarning}>
                <strong>Warning:</strong> You are about to permanently delete your account, including all tasks, labels, and personal data.
              </p>
              <p style={styles.modalInstructions}>
                To proceed, please type <strong>delete my account</strong> below:
              </p>
              <input 
                type="text" 
                className="glass-input" 
                placeholder="delete my account"
                value={deleteConfirmation}
                onChange={(e) => setDeleteConfirmation(e.target.value)}
                style={styles.modalInput}
              />
            </div>
            
            <div style={styles.modalFooter}>
              <button 
                className="btn-secondary" 
                onClick={() => { setDeleteModalOpen(false); setDeleteConfirmation(''); }}
              >
                Cancel
              </button>
              <button 
                className="btn-primary" 
                style={{
                  ...styles.btnDanger,
                  opacity: deleteConfirmation.toLowerCase() === 'delete my account' ? 1 : 0.5,
                  cursor: deleteConfirmation.toLowerCase() === 'delete my account' ? 'pointer' : 'not-allowed'
                }}
                disabled={deleteConfirmation.toLowerCase() !== 'delete my account'}
                onClick={handleDeleteAccount}
              >
                Permanently Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    width: '100%',
    padding: '0 28px 28px 28px',
  },
  workspace: {
    display: 'flex',
    gap: '24px',
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: '260px',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
    padding: '24px',
    background: 'var(--bg-glass)',
    borderRight: '1px solid var(--border-glass)',
    height: 'calc(100vh - 120px)',
    borderRadius: '16px',
    position: 'sticky',
    top: '100px',
  },
  sidebarHeader: {
    paddingBottom: '14px',
    borderBottom: '1px solid var(--border-glass)',
  },
  sidebarTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.1rem',
    fontWeight: '600',
    color: 'var(--color-text-primary)',
  },
  sidebarNav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    background: 'transparent',
    border: 'none',
    color: 'var(--color-text-secondary)',
    padding: '12px 16px',
    borderRadius: '10px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: '500',
    textAlign: 'left',
    transition: 'var(--transition-smooth)',
  },
  navItemActive: {
    background: 'rgba(255, 255, 255, 0.04)',
    color: 'var(--color-text-primary)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
  },
  mainContent: {
    flex: 1,
    padding: '40px',
    display: 'flex',
    flexDirection: 'column',
    minHeight: 'calc(100vh - 120px)',
  },
  tabContent: {
    maxWidth: '600px',
    width: '100%',
  },
  sectionHeading: {
    fontSize: '1.5rem',
    marginBottom: '8px',
    color: 'var(--color-text-primary)',
  },
  sectionDesc: {
    fontSize: '0.9rem',
    color: 'var(--color-text-muted)',
    marginBottom: '32px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginBottom: '20px',
  },
  label: {
    fontSize: '0.85rem',
    fontWeight: '600',
    color: 'var(--color-text-secondary)',
  },
  actionRow: {
    marginTop: '12px',
    display: 'flex',
    justifyContent: 'flex-start',
  },
  dangerZone: {
    marginTop: '60px',
    padding: '24px',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    borderRadius: '12px',
    background: 'rgba(239, 68, 68, 0.02)',
  },
  dangerTitle: {
    fontSize: '1.1rem',
    color: 'var(--color-error)',
    marginBottom: '8px',
  },
  dangerDesc: {
    fontSize: '0.85rem',
    color: 'var(--color-text-muted)',
    marginBottom: '20px',
    lineHeight: '1.5',
  },
  deleteBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: 'rgba(239, 68, 68, 0.1)',
    color: 'var(--color-error)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    padding: '10px 20px',
    borderRadius: '8px',
    fontSize: '0.9rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
  },
  themeToggleRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 20px',
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--border-glass)',
    borderRadius: '10px',
  },
  themeLabel: {
    fontSize: '0.95rem',
    color: 'var(--color-text-primary)',
  },
  toggleRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 20px',
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--border-glass)',
    borderRadius: '10px',
    marginBottom: '16px',
  },
  toggleTitle: {
    fontSize: '0.95rem',
    color: 'var(--color-text-primary)',
    marginBottom: '4px',
  },
  toggleDesc: {
    fontSize: '0.8rem',
    color: 'var(--color-text-muted)',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    width: '100%',
    maxWidth: '480px',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    color: 'var(--color-error)',
    fontSize: '1.2rem',
  },
  closeBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--color-text-muted)',
    cursor: 'pointer',
    display: 'flex',
  },
  modalBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  modalWarning: {
    fontSize: '0.9rem',
    color: 'var(--color-text-secondary)',
    lineHeight: '1.5',
  },
  modalInstructions: {
    fontSize: '0.9rem',
    color: 'var(--color-text-primary)',
  },
  modalInput: {
    marginTop: '8px',
  },
  modalFooter: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '10px',
  },
  btnDanger: {
    background: 'var(--color-error)',
    color: '#fff',
    border: 'none',
    boxShadow: 'none',
  },
};
