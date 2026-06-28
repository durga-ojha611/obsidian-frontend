import React from 'react';
import { useUIStore } from '../../store/useUIStore.js';
import { Bell, X, Check, CheckCheck, Inbox } from 'lucide-react';

export default function NotificationsTray({ notifications = [], onMarkRead, onMarkAllRead }) {
  const { isNotificationsTrayOpen, setNotificationsTrayOpen } = useUIStore();

  if (!isNotificationsTrayOpen) return null;

  return (
    <div className="glass-panel animate-fade-in" style={styles.tray}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.titleGroup}>
          <Bell size={16} color="var(--accent-secondary)" />
          <h3 style={styles.title}>Notification Center</h3>
        </div>
        <div style={styles.actionGroup}>
          {notifications.some(n => !n.read) && (
            <button 
              onClick={onMarkAllRead} 
              style={styles.markAllBtn}
              title="Mark all as read"
            >
              <CheckCheck size={14} />
            </button>
          )}
          <button 
            onClick={() => setNotificationsTrayOpen(false)} 
            style={styles.closeBtn}
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* List */}
      <div style={styles.list}>
        {notifications.length === 0 ? (
          <div style={styles.empty}>
            <Inbox size={28} color="var(--color-text-muted)" style={{ marginBottom: '8px' }} />
            <span style={styles.emptyText}>All logs are cleared</span>
          </div>
        ) : (
          notifications.map((n) => (
            <div 
              key={n._id} 
              style={{
                ...styles.item,
                ...(n.read ? styles.itemRead : styles.itemUnread)
              }}
            >
              <div style={styles.itemContent}>
                <span style={styles.message}>{n.message}</span>
                <span style={styles.time}>
                  {new Date(n.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              {!n.read && (
                <button 
                  onClick={() => onMarkRead(n._id)} 
                  style={styles.checkBtn}
                  title="Acknowledge alert"
                >
                  <Check size={12} />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const styles = {
  tray: {
    position: 'absolute',
    top: '76px',
    right: '28px',
    width: '320px',
    maxHeight: '400px',
    display: 'flex',
    flexDirection: 'column',
    zIndex: 100,
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    borderBottom: '1px solid var(--border-glass)',
    background: 'rgba(255, 255, 255, 0.01)',
  },
  titleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.85rem',
    fontWeight: '600',
    color: '#fff',
  },
  actionGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  markAllBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--accent-secondary)',
    cursor: 'pointer',
    display: 'flex',
  },
  closeBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--color-text-muted)',
    cursor: 'pointer',
    display: 'flex',
  },
  list: {
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
  },
  item: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    borderBottom: '1px solid var(--border-glass)',
    gap: '12px',
    transition: 'var(--transition-smooth)',
  },
  itemUnread: {
    background: 'rgba(138, 43, 226, 0.02)',
  },
  itemRead: {
    opacity: 0.6,
  },
  itemContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    flex: 1,
  },
  message: {
    fontSize: '0.8rem',
    color: '#fff',
    lineHeight: '1.3',
  },
  time: {
    fontSize: '0.65rem',
    color: 'var(--color-text-muted)',
  },
  checkBtn: {
    background: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid var(--border-glass)',
    borderRadius: '4px',
    width: '20px',
    height: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    color: 'var(--color-text-secondary)',
    transition: 'var(--transition-smooth)',
  },
  empty: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 20px',
    textAlign: 'center',
  },
  emptyText: {
    fontSize: '0.8rem',
    color: 'var(--color-text-muted)',
  },
};
