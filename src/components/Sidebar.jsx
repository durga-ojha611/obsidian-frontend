import React from 'react';
import { useUIStore } from '../store/useUIStore.js';
import { useLabels, useDeleteLabel } from '../api/queries.js';
import { Filter, Tag, Flag, RefreshCw, Plus, X, Trash2 } from 'lucide-react';

export default function Sidebar() {
  const {
    selectedPriority,
    setSelectedPriority,
    selectedLabelId,
    setSelectedLabelId,
    setCreateLabelModalOpen,
    resetFilters,
  } = useUIStore();

  const { data: labels = [], isLoading } = useLabels();
  const deleteLabelMutation = useDeleteLabel();

  const priorities = [
    { value: 'low', label: 'Low Priority', color: 'var(--color-priority-low)' },
    { value: 'medium', label: 'Medium Priority', color: 'var(--color-priority-medium)' },
    { value: 'high', label: 'High Priority', color: 'var(--color-priority-high)' },
    { value: 'urgent', label: 'Urgent Priority', color: 'var(--color-priority-urgent)' },
  ];

  const handleDeleteLabel = (e, labelId) => {
    e.stopPropagation();
    if (confirm('Delete this label? It will be removed from all tasks.')) {
      deleteLabelMutation.mutate(labelId);
    }
  };

  return (
    <aside style={styles.sidebar}>
      {/* Header section */}
      <div style={styles.header}>
        <div style={styles.titleRow}>
          <Filter size={16} color="var(--color-text-secondary)" />
          <h3 style={styles.title}>Filter Engine</h3>
        </div>
        <button
          onClick={resetFilters}
          style={styles.resetBtn}
          title="Reset active query variables"
        >
          <RefreshCw size={12} />
        </button>
      </div>

      {/* Priority Filters */}
      <div style={styles.section}>
        <h4 style={styles.sectionTitle}>Priority Matrix</h4>
        <div style={styles.list}>
          {priorities.map((p) => {
            const isActive = selectedPriority === p.value;
            return (
              <button
                key={p.value}
                onClick={() => setSelectedPriority(isActive ? '' : p.value)}
                style={{
                  ...styles.itemBtn,
                  ...(isActive ? styles.itemBtnActive : {})
                }}
              >
                <div style={{ ...styles.colorIndicator, backgroundColor: p.color }} />
                <span style={styles.itemLabel}>{p.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Labels section */}
      <div style={styles.section}>
        <div style={styles.sectionTitleRow}>
          <h4 style={styles.sectionTitle}>Taxonomy Labels</h4>
          <button
            onClick={() => setCreateLabelModalOpen(true)}
            style={styles.addLabelBtn}
            title="Register new taxonomy label"
          >
            <Plus size={14} />
          </button>
        </div>

        <div style={styles.list}>
          {isLoading ? (
            <div style={styles.loadingText}>Hydrating labels...</div>
          ) : labels.length === 0 ? (
            <div style={styles.emptyText}>No labels registered.</div>
          ) : (
            labels.map((label) => {
              const isActive = selectedLabelId === label._id;
              return (
                <button
                  key={label._id}
                  onClick={() => setSelectedLabelId(isActive ? '' : label._id)}
                  style={{
                    ...styles.itemBtn,
                    ...(isActive ? styles.itemBtnActive : {})
                  }}
                >
                  <Tag size={12} style={{ color: label.color }} />
                  <span style={styles.itemLabel}>{label.name}</span>

                  {/* Delete button (only show on hover/flex layout) */}
                  <span
                    onClick={(e) => handleDeleteLabel(e, label._id)}
                    style={styles.deleteLabelIcon}
                    className="delete-label-btn"
                  >
                    <Trash2 size={12} />
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Footer statistics / state values */}
      <div style={styles.footer}>
        <div style={styles.statusBlob}>
          <div style={styles.statusDot} />
          <span style={styles.statusText}>Secure vault synchronized</span>
        </div>
      </div>
    </aside>
  );
}

const styles = {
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
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: '14px',
    borderBottom: '1px solid var(--border-glass)',
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.95rem',
    fontWeight: '600',
    color: '#fff',
  },
  resetBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--color-text-muted)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4px',
    borderRadius: '4px',
    transition: 'var(--transition-smooth)',
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  sectionTitleRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: 'var(--color-text-muted)',
    fontWeight: '700',
  },
  addLabelBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--accent-secondary)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2px',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  itemBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    background: 'transparent',
    border: 'none',
    color: 'var(--color-text-secondary)',
    padding: '8px 12px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '0.85rem',
    textAlign: 'left',
    transition: 'var(--transition-smooth)',
    position: 'relative',
  },
  itemBtnActive: {
    background: 'rgba(255, 255, 255, 0.03)',
    color: '#fff',
    border: '1px solid rgba(255, 255, 255, 0.05)',
  },
  colorIndicator: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
  },
  itemLabel: {
    flex: '1',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  deleteLabelIcon: {
    color: 'var(--color-text-muted)',
    opacity: '0.7',
    display: 'inline-flex',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
  },
  loadingText: {
    fontSize: '0.8rem',
    color: 'var(--color-text-muted)',
    padding: '4px 12px',
  },
  emptyText: {
    fontSize: '0.8rem',
    color: 'var(--color-text-muted)',
    padding: '4px 12px',
  },
  footer: {
    marginTop: 'auto',
    borderTop: '1px solid var(--border-glass)',
    paddingTop: '14px',
  },
  statusBlob: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  statusDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: 'var(--color-success)',
    boxShadow: '0 0 8px var(--color-success)',
  },
  statusText: {
    fontSize: '0.7rem',
    color: 'var(--color-text-muted)',
    fontWeight: '500',
  },
};
