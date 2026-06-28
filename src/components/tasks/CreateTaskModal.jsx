import React, { useState } from 'react';
import { useUIStore } from '../../store/useUIStore.js';
import { useCreateTask, useLabels } from '../../api/queries.js';
import { X, Plus, Calendar, Flag, Tag, CheckSquare, Loader2 } from 'lucide-react';

export default function CreateTaskModal() {
  const { isCreateModalOpen, setCreateModalOpen } = useUIStore();
  const { data: labels = [] } = useLabels();
  const createTaskMutation = useCreateTask();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('todo');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [selectedLabels, setSelectedLabels] = useState([]);

  if (!isCreateModalOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    createTaskMutation.mutate(
      {
        title,
        description,
        status,
        priority,
        dueDate: dueDate ? new Date(dueDate) : null,
        labelIds: selectedLabels,
      },
      {
        onSuccess: () => {
          handleClose();
        },
      }
    );
  };

  const handleClose = () => {
    setTitle('');
    setDescription('');
    setStatus('todo');
    setPriority('medium');
    setDueDate('');
    setSelectedLabels([]);
    setCreateModalOpen(false);
  };

  const toggleLabel = (labelId) => {
    setSelectedLabels((prev) =>
      prev.includes(labelId)
        ? prev.filter((id) => id !== labelId)
        : [...prev, labelId]
    );
  };

  return (
    <div style={styles.overlay}>
      <div className="glass-panel animate-fade-in" style={styles.modal}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.titleGroup}>
            <CheckSquare size={18} color="var(--accent-secondary)" />
            <h3 style={styles.title}>Construct Task Node</h3>
          </div>
          <button onClick={handleClose} style={styles.closeBtn}>
            <X size={16} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Task Title</label>
            <input
              type="text"
              required
              placeholder="Record code coverage logs..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="glass-input"
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Description</label>
            <textarea
              placeholder="Context description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="glass-input"
              style={styles.textarea}
            />
          </div>

          <div style={styles.grid}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Status Node</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="glass-input"
                style={styles.select}
              >
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Priority Tier</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="glass-input"
                style={styles.select}
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
                <option value="urgent">Urgent Priority</option>
              </select>
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Target Due Date</label>
            <div style={styles.dateWrapper}>
              <Calendar size={16} style={styles.dateIcon} />
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="glass-input"
                style={styles.dateInput}
              />
            </div>
          </div>

          {/* Label selector */}
          <div style={styles.inputGroup}>
            <label style={styles.label}>Taxonomy Labels</label>
            {labels.length === 0 ? (
              <span style={styles.noLabelsText}>No labels registered in index</span>
            ) : (
              <div style={styles.labelsContainer}>
                {labels.map((l) => {
                  const isSelected = selectedLabels.includes(l._id);
                  return (
                    <button
                      type="button"
                      key={l._id}
                      onClick={() => toggleLabel(l._id)}
                      style={{
                        ...styles.labelTag,
                        borderColor: l.color,
                        background: isSelected ? `${l.color}22` : 'transparent',
                        color: isSelected ? '#fff' : 'var(--color-text-secondary)',
                      }}
                    >
                      <Tag size={10} style={{ color: l.color }} />
                      <span>{l.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer Submit */}
          <div style={styles.footer}>
            <button type="button" onClick={handleClose} className="btn-secondary">
              Cancel
            </button>
            <button
              type="submit"
              disabled={createTaskMutation.isPending}
              className="btn-primary"
            >
              {createTaskMutation.isPending ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <>
                  <Plus size={16} />
                  <span>Construct Task</span>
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
    maxWidth: '520px',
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
  textarea: {
    minHeight: '80px',
    resize: 'none',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  select: {
    cursor: 'pointer',
  },
  dateWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  dateIcon: {
    position: 'absolute',
    left: '14px',
    color: 'var(--color-text-muted)',
    pointerEvents: 'none',
  },
  dateInput: {
    paddingLeft: '44px',
    cursor: 'pointer',
  },
  noLabelsText: {
    fontSize: '0.8rem',
    color: 'var(--color-text-muted)',
  },
  labelsContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    maxHeight: '100px',
    overflowY: 'auto',
    padding: '4px 0',
  },
  labelTag: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 12px',
    borderRadius: '6px',
    border: '1px solid',
    fontSize: '0.75rem',
    fontWeight: '500',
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
