import React, { useState, useEffect } from 'react';
import { useUIStore } from '../../store/useUIStore.js';
import { useUpdateTask, useLabels, useTaskDetails } from '../../api/queries.js';
import { X, Save, Calendar, Tag, CheckSquare, Sparkles, Loader2, Play } from 'lucide-react';

export default function EditTaskModal() {
  const { isEditModalOpen, setEditModalOpen, activeTaskForEdit } = useUIStore();
  const { data: labels = [] } = useLabels();
  const updateTaskMutation = useUpdateTask();


  // Retrieve full task details (including populate activities)
  const { data: fullTask, isLoading: isLoadingDetails } = useTaskDetails(activeTaskForEdit?._id);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('todo');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [selectedLabels, setSelectedLabels] = useState([]);
  const [subTasks, setSubTasks] = useState([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  // Hydrate fields on open
  useEffect(() => {
    if (activeTaskForEdit) {
      setTitle(activeTaskForEdit.title || '');
      setDescription(activeTaskForEdit.description || '');
      setStatus(activeTaskForEdit.status || 'todo');
      setPriority(activeTaskForEdit.priority || 'medium');
      setDueDate(activeTaskForEdit.dueDate ? new Date(activeTaskForEdit.dueDate).toISOString().split('T')[0] : '');
      setSelectedLabels(activeTaskForEdit.labelIds?.map(l => typeof l === 'object' ? l._id : l) || []);
      setSubTasks(activeTaskForEdit.subTasks || []);
    }
  }, [activeTaskForEdit]);

  // Sync subtasks if detailed task hydrates
  useEffect(() => {
    if (fullTask) {
      setSubTasks(fullTask.subTasks || []);
    }
  }, [fullTask]);

  if (!isEditModalOpen || !activeTaskForEdit) return null;

  const handleClose = () => {
    setEditModalOpen(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    updateTaskMutation.mutate(
      {
        taskId: activeTaskForEdit._id,
        taskData: {
          title,
          description,
          status,
          priority,
          dueDate: dueDate ? new Date(dueDate) : null,
          labelIds: selectedLabels,
          subTasks,
        },
      },
      {
        onSuccess: () => {
          handleClose();
        },
      }
    );
  };

  const toggleLabel = (labelId) => {
    setSelectedLabels((prev) =>
      prev.includes(labelId)
        ? prev.filter((id) => id !== labelId)
        : [...prev, labelId]
    );
  };



  const handleToggleSubtask = (subTaskId) => {
    setSubTasks(prev =>
      prev.map(s => s._id === subTaskId ? { ...s, completed: !s.completed } : s)
    );
  };

  const handleAddSubtask = (e) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;

    const newSub = {
      title: newSubtaskTitle,
      priority: 'medium',
      completed: false,
    };

    setSubTasks(prev => [...prev, newSub]);
    setNewSubtaskTitle('');
  };

  return (
    <div style={styles.overlay}>
      <div className="glass-panel animate-fade-in" style={styles.modal}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.titleGroup}>
            <CheckSquare size={18} color="var(--accent-primary)" />
            <h3 style={styles.title}>Refine Task Node</h3>
          </div>
          <button onClick={handleClose} style={styles.closeBtn}>
            <X size={16} />
          </button>
        </div>

        {/* Content layout: Left Side (Form info), Right Side (Subtasks & Activity Feed) */}
        <div style={styles.content}>
          {/* Form */}
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Task Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="glass-input"
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Description</label>
              <textarea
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
            </div>

            {/* Footer Buttons */}
            <div style={styles.footer}>
              <button type="button" onClick={handleClose} className="btn-secondary">
                Cancel
              </button>
              <button
                type="submit"
                disabled={updateTaskMutation.isPending}
                className="btn-primary"
              >
                {updateTaskMutation.isPending ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <>
                    <Save size={16} />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Subtasks Panel & Logs */}
          <div style={styles.rightPanel}>
            {/* AI subtask breakdown section */}
            <div style={styles.subtasksHeader}>
              <label style={styles.label}>Subtask Network</label>
            </div>

            {/* Subtask list */}
            <div style={styles.subtaskList}>
              {subTasks.length === 0 ? (
                <div style={styles.emptySubtasks}>No subtasks found. Add a subtask below.</div>
              ) : (
                subTasks.map((sub, index) => (
                  <div key={sub._id || index} style={styles.subtaskItem}>
                    <input
                      type="checkbox"
                      checked={sub.completed}
                      onChange={() => handleToggleSubtask(sub._id)}
                      style={styles.subtaskCheck}
                    />
                    <div style={styles.subtaskInfo}>
                      <span style={{
                        ...styles.subtaskTitle,
                        textDecoration: sub.completed ? 'line-through' : 'none',
                        color: sub.completed ? 'var(--color-text-muted)' : '#fff',
                      }}>
                        {sub.title}
                      </span>
                      {sub.estimatedTime && (
                        <span style={styles.subtaskMeta}>
                          {sub.estimatedTime} • {sub.priority}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Manual subtask creation input */}
            <form onSubmit={handleAddSubtask} style={styles.addSubtaskRow}>
              <input
                type="text"
                placeholder="Append subtask..."
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                className="glass-input"
                style={styles.addSubtaskInput}
              />
              <button type="submit" style={styles.addSubtaskBtn} className="btn-secondary">
                Add
              </button>
            </form>

            {/* Activity Logs history */}
            <div style={{ marginTop: '20px' }}>
              <label style={styles.label}>Audit History Log</label>
              <div style={styles.logsList}>
                {isLoadingDetails ? (
                  <span style={styles.logText}>Loading audits...</span>
                ) : !fullTask?.activities || fullTask.activities.length === 0 ? (
                  <span style={styles.logText}>No logged actions</span>
                ) : (
                  fullTask.activities.map((a) => (
                    <div key={a._id} style={styles.logItem}>
                      <span style={styles.logMessage}>{a.description}</span>
                      <span style={styles.logTime}>
                        {new Date(a.timestamp).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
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
    maxWidth: '920px', // Wider modal to fit both panels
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
  content: {
    display: 'grid',
    gridTemplateColumns: '1.2fr 1fr',
    gap: '32px',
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
    minHeight: '100px',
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
  rightPanel: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    borderLeft: '1px solid var(--border-glass)',
    paddingLeft: '32px',
  },
  subtasksHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  aiBtn: {
    background: 'rgba(138, 43, 226, 0.1)',
    color: '#d4af37', // Gold highlight
    border: '1px solid rgba(138, 43, 226, 0.3)',
    borderRadius: '8px',
    padding: '6px 12px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '0.75rem',
    fontWeight: '600',
    transition: 'var(--transition-smooth)',
  },
  subtaskList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    maxHeight: '180px',
    overflowY: 'auto',
    background: 'rgba(0, 0, 0, 0.1)',
    borderRadius: '10px',
    padding: '10px',
    border: '1px solid var(--border-glass)',
  },
  emptySubtasks: {
    fontSize: '0.8rem',
    color: 'var(--color-text-muted)',
    textAlign: 'center',
    padding: '20px 10px',
  },
  subtaskItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '6px 8px',
    background: 'rgba(255,255,255,0.01)',
    borderRadius: '6px',
    border: '1px solid rgba(255, 255, 255, 0.02)',
  },
  subtaskCheck: {
    cursor: 'pointer',
  },
  subtaskInfo: {
    display: 'flex',
    flexDirection: 'column',
    textAlign: 'left',
  },
  subtaskTitle: {
    fontSize: '0.8rem',
    fontWeight: '500',
  },
  subtaskMeta: {
    fontSize: '0.65rem',
    color: 'var(--color-text-muted)',
  },
  addSubtaskRow: {
    display: 'flex',
    gap: '8px',
  },
  addSubtaskInput: {
    padding: '8px 12px',
    fontSize: '0.8rem',
  },
  addSubtaskBtn: {
    padding: '8px 12px',
  },
  logsList: {
    maxHeight: '100px',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    padding: '6px',
  },
  logText: {
    fontSize: '0.8rem',
    color: 'var(--color-text-muted)',
  },
  logItem: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.75rem',
    color: 'var(--color-text-secondary)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.02)',
    paddingBottom: '4px',
  },
  logMessage: {
    textAlign: 'left',
  },
  logTime: {
    color: 'var(--color-text-muted)',
    whiteSpace: 'nowrap',
  },
};
