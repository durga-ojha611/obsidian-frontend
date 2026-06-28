import React, { useState } from 'react';
import { useUIStore } from '../../store/useUIStore.js';
import { useCreateLabel } from '../../api/queries.js';
import { X, Tag, Plus, Loader2 } from 'lucide-react';

export default function CreateLabelModal() {
  const { isCreateLabelModalOpen, setCreateLabelModalOpen } = useUIStore();
  const createLabelMutation = useCreateLabel();

  const [name, setName] = useState('');
  const [color, setColor] = useState('#8a2be2'); // Default to primary accent hex

  if (!isCreateLabelModalOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    createLabelMutation.mutate(
      { name, color },
      {
        onSuccess: () => {
          handleClose();
        },
      }
    );
  };

  const handleClose = () => {
    setName('');
    setColor('#8a2be2');
    setCreateLabelModalOpen(false);
  };

  const presets = [
    '#8a2be2', // Purple
    '#00f5d4', // Teal
    '#ef4444', // Red
    '#f59e0b', // Yellow
    '#3b82f6', // Blue
    '#10b981', // Green
    '#ec4899', // Pink
    '#6366f1', // Indigo
  ];

  return (
    <div style={styles.overlay}>
      <div className="glass-panel animate-fade-in" style={styles.modal}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.titleGroup}>
            <Tag size={18} color="var(--accent-secondary)" />
            <h3 style={styles.title}>Register Taxonomy Label</h3>
          </div>
          <button onClick={handleClose} style={styles.closeBtn}>
            <X size={16} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Label Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Frontend, DB, Security"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="glass-input"
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Label Hex Color</label>
            <div style={styles.colorPickerRow}>
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                style={styles.picker}
              />
              <input
                type="text"
                required
                placeholder="#HEXCODE"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="glass-input"
                style={styles.colorText}
              />
            </div>
          </div>

          {/* Presets */}
          <div style={styles.inputGroup}>
            <label style={styles.label}>Presets</label>
            <div style={styles.presetGrid}>
              {presets.map((p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => setColor(p)}
                  style={{
                    ...styles.presetBtn,
                    backgroundColor: p,
                    outline: color === p ? '2px solid #fff' : 'none',
                  }}
                />
              ))}
            </div>
          </div>

          {/* Footer Submit */}
          <div style={styles.footer}>
            <button type="button" onClick={handleClose} className="btn-secondary">
              Cancel
            </button>
            <button
              type="submit"
              disabled={createLabelMutation.isPending}
              className="btn-primary"
            >
              {createLabelMutation.isPending ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <>
                  <Plus size={16} />
                  <span>Create Label</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    background: 'rgba(0, 0, 0, 0.6)',
    backdropFilter: 'blur(8px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
    padding: '20px',
  },
  modal: {
    width: '100%',
    maxWidth: '400px',
    padding: '32px',
    boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '24px',
  },
  titleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.2rem',
    fontWeight: '600',
    color: '#fff',
  },
  closeBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--color-text-muted)',
    cursor: 'pointer',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: '0.8rem',
    fontWeight: '600',
    color: 'var(--color-text-secondary)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  colorPickerRow: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
  },
  picker: {
    width: '44px',
    height: '44px',
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
  },
  colorText: {
    flex: 1,
  },
  presetGrid: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
  },
  presetBtn: {
    width: '32px',
    height: '32px',
    borderRadius: '6px',
    border: 'none',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
  },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '12px',
  },
};
