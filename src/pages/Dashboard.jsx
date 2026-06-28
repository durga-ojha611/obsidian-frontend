import React, { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../store/useAuthStore.js';
import { useUIStore } from '../store/useUIStore.js';
import { useTasks, useUpdateTask, useDeleteTask, useNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from '../api/queries.js';
import { io as socketIO } from 'socket.io-client';
import Header from '../components/Header.jsx';
import Sidebar from '../components/Sidebar.jsx';
import CreateTaskModal from '../components/tasks/CreateTaskModal.jsx';
import EditTaskModal from '../components/tasks/EditTaskModal.jsx';
import CreateLabelModal from '../components/labels/CreateLabelModal.jsx';
import NotificationsTray from '../components/notifications/NotificationsTray.jsx';
import {
  Plus, Search, Edit3, Trash2, Calendar,
  ArrowRight, CheckCircle2, Circle, Clock, CheckSquare, Sparkles, TrendingUp, X
} from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuthStore();
  const {
    activeTab,
    searchQuery,
    setSearchQuery,
    selectedPriority,
    selectedLabelId,
    setCreateModalOpen,
    setEditModalOpen,
  } = useUIStore();

  const [reminders, setReminders] = useState([]);
  const [socket, setSocket] = useState(null);

  // Queries
  const { data: tasks = [], isLoading, refetch } = useTasks({
    status: activeTab === 'tasks' ? '' : undefined, // let frontend filter or backend filter
    priority: selectedPriority,
    labelId: selectedLabelId,
    search: searchQuery
  });

  const updateMutation = useUpdateTask();
  const deleteMutation = useDeleteTask();

  const queryClient = useQueryClient();
  const { data: notifications = [] } = useNotifications();
  const markNotificationRead = useMarkNotificationRead();
  const markAllNotificationsRead = useMarkAllNotificationsRead();

  // Socket setup for real-time notifications
  useEffect(() => {
    if (user) {
      const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:8080';
      const s = socketIO(socketUrl, { withCredentials: true });
      setSocket(s);

      s.on('connect', () => {
        s.emit('join:user', user._id);
      });

      s.on('notification:new', (data) => {
        queryClient.invalidateQueries({ queryKey: ['notifications'] });
        
        if (data.notification.type === 'pending-reminder') {
          setReminders((prev) => [...prev, data]);
          
          setTimeout(() => {
            setReminders((current) => current.filter(r => r.notification._id !== data.notification._id));
          }, 15000);
        }
      });

      s.on('task:updated', () => {
        refetch();
      });



      return () => {
        s.disconnect();
      };
    }
  }, [user, refetch]);

  const handleMarkRead = (id) => {
    markNotificationRead.mutate(id);
  };

  const handleMarkAllRead = () => {
    markAllNotificationsRead.mutate();
  };

  const handleToggleTaskStatus = (task) => {
    const nextStatus = task.status === 'completed' ? 'todo' : 'completed';
    updateMutation.mutate({
      taskId: task._id,
      taskData: { status: nextStatus }
    });
  };

  const handleDeleteTask = (taskId) => {
    if (confirm('Delete this task node?')) {
      deleteMutation.mutate(taskId);
    }
  };

  // Notification count
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div style={styles.container}>
      {/* Top Navigation */}
      <Header notificationCount={unreadCount} />

      {/* Floating Notifications */}
      <NotificationsTray
        notifications={notifications}
        onMarkRead={handleMarkRead}
        onMarkAllRead={handleMarkAllRead}
      />

      <div style={styles.workspace}>
        {/* Sidebar Filters */}
        <Sidebar />

        {/* Main Content Area */}
        <main style={styles.main}>
          {activeTab === 'tasks' && renderTasksView()}
          {activeTab === 'upcoming' && renderUpcomingView()}
          {activeTab === 'analytics' && renderAnalyticsView()}
        </main>
      </div>

      {/* Dialog Modals */}
      <CreateTaskModal />
      <EditTaskModal />
      <CreateLabelModal />

      {/* Sky Blue Toast Alerts */}
      <div style={styles.toastContainer}>
        {reminders.map((reminder) => (
          <div key={reminder.notification._id} className="glass-panel animate-fade-in" style={styles.toast}>
            <div style={styles.toastHeader}>
              <h4 style={styles.toastTitle}>Pending Reminder</h4>
              <button 
                onClick={() => setReminders(curr => curr.filter(r => r.notification._id !== reminder.notification._id))} 
                style={styles.toastCloseBtn}
              >
                <X size={14} />
              </button>
            </div>
            <p style={styles.toastMessage}>{reminder.notification.message}</p>
            <button 
              style={styles.toastActionBtn}
              onClick={() => {
                handleToggleTaskStatus(reminder.task);
                setReminders(curr => curr.filter(r => r.notification._id !== reminder.notification._id));
              }}
            >
              <CheckCircle2 size={14} />
              Mark as Completed
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  // ---------- VIEW: Main Kanban / List View ----------
  function renderTasksView() {
    // Group tasks
    const todoTasks = tasks.filter(t => t.status === 'todo');
    const inProgressTasks = tasks.filter(t => t.status === 'in-progress');
    const completedTasks = tasks.filter(t => t.status === 'completed');

    return (
      <div className="animate-fade-in" style={styles.viewContainer}>
        {/* Search & Add row */}
        <div style={styles.toolbar}>
          <div style={styles.searchWrapper}>
            <Search size={16} style={styles.searchIcon} />
            <input
              type="text"
              placeholder="Query task titles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="glass-input"
              style={styles.searchInput}
            />
          </div>

          <button
            onClick={() => setCreateModalOpen(true)}
            className="btn-primary"
          >
            <Plus size={16} />
            <span>Create Task</span>
          </button>
        </div>

        {/* Board Columns */}
        {isLoading ? (
          <div style={styles.loading}>Hydrating workspace state...</div>
        ) : (
          <div style={styles.board}>
            {renderColumn('To Do', todoTasks, 'todo')}
            {renderColumn('In Progress', inProgressTasks, 'in-progress')}
            {renderColumn('Completed', completedTasks, 'completed')}
          </div>
        )}
      </div>
    );
  }

  function renderColumn(title, columnTasks, statusKey) {
    return (
      <div className="glass-panel" style={styles.column}>
        <div style={styles.columnHeader}>
          <div style={styles.columnTitleGroup}>
            <span style={{
              ...styles.columnDot,
              backgroundColor: statusKey === 'todo' ? 'var(--color-info)' : statusKey === 'in-progress' ? 'var(--color-warning)' : 'var(--color-success)'
            }} />
            <h4 style={styles.columnTitle}>{title}</h4>
          </div>
          <span style={styles.columnCount}>{columnTasks.length}</span>
        </div>

        <div style={styles.columnCards}>
          {columnTasks.length === 0 ? (
            <div style={styles.emptyColumn}>No nodes matching filter</div>
          ) : (
            columnTasks.map((task) => (
              <div
                key={task._id}
                className="glass-card animate-fade-in"
                style={styles.taskCard}
                onClick={() => setEditModalOpen(true, task)}
              >
                {/* Left side: Status Toggle */}
                <div style={styles.taskStatusCol}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleTaskStatus(task);
                    }}
                    style={styles.statusCheckBtn}
                  >
                    {task.status === 'completed' ? (
                      <CheckCircle2 size={16} color="var(--color-success)" />
                    ) : (
                      <Circle size={16} color="var(--color-text-muted)" />
                    )}
                  </button>
                </div>

                {/* Right side: Content */}
                <div style={styles.taskContentCol}>
                  <div style={styles.taskHeader}>
                    <h5 style={{
                      ...styles.taskTitle,
                      textDecoration: task.status === 'completed' ? 'line-through' : 'none',
                      color: task.status === 'completed' ? 'var(--color-text-muted)' : '#fff'
                    }}>
                      {task.title}
                    </h5>
                  </div>

                  {task.description && (
                    <p style={styles.taskDesc}>{task.description}</p>
                  )}

                  {/* Subtask completion bar */}
                  {task.subTasks && task.subTasks.length > 0 && (
                    <div style={styles.progressContainer}>
                      <div style={styles.progressMeta}>
                        <span>Subtasks</span>
                        <span>{task.completionPercentage}%</span>
                      </div>
                      <div style={styles.progressBarBg}>
                        <div
                          style={{
                            ...styles.progressBarFill,
                            width: `${task.completionPercentage}%`,
                            backgroundColor: task.completionPercentage === 100 ? 'var(--color-success)' : 'var(--accent-primary)'
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Labels & Footer */}
                  <div style={styles.taskFooter}>
                    <div style={styles.taskLabels}>
                      {task.labelIds?.map((l) => (
                        <span
                          key={l._id}
                          style={{
                            ...styles.taskLabelTag,
                            borderColor: `${l.color}44`,
                            color: l.color,
                            background: `${l.color}11`
                          }}
                        >
                          {l.name}
                        </span>
                      ))}

                      {/* Priority Indicator */}
                      <span
                        style={{
                          ...styles.taskPriorityTag,
                          backgroundColor: `var(--color-priority-${task.priority})22`,
                          color: `var(--color-priority-${task.priority})`,
                          borderColor: `var(--color-priority-${task.priority})33`
                        }}
                      >
                        {task.priority}
                      </span>
                    </div>

                    <div style={styles.taskActions}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditModalOpen(true, task);
                        }}
                        style={styles.actionBtn}
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteTask(task._id);
                        }}
                        style={styles.actionBtn}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // ---------- VIEW: Upcoming Timeline View ----------
  function renderUpcomingView() {
    // Sort tasks by due date — exclude completed tasks and show only upcoming (today or future)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const datedTasks = tasks
      .filter(t => t.dueDate && t.status !== 'completed' && new Date(t.dueDate) >= today)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

    return (
      <div className="animate-fade-in" style={styles.viewContainer}>
        <div style={styles.timelineHeader}>
          <Calendar size={18} color="var(--accent-secondary)" />
          <h3 style={styles.title}>Chronological Timeline</h3>
        </div>

        <div style={styles.timeline}>
          {datedTasks.length === 0 ? (
            <div style={styles.emptyTimeline}>No scheduled tasks with due dates.</div>
          ) : (
            datedTasks.map((t, index) => (
              <div key={t._id} style={styles.timelineNode}>
                <div style={styles.timelineDateCol}>
                  <span style={styles.timelineDateText}>
                    {new Date(t.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                  </span>
                  <span style={styles.timelineDayText}>
                    {new Date(t.dueDate).toLocaleDateString([], { weekday: 'short' })}
                  </span>
                </div>

                <div style={styles.timelineConnectorCol}>
                  <div style={styles.timelineDot} />
                  {index < datedTasks.length - 1 && <div style={styles.timelineLine} />}
                </div>

                <div
                  className="glass-card"
                  style={styles.timelineCard}
                  onClick={() => setEditModalOpen(true, t)}
                >
                  <div style={styles.timelineCardHeader}>
                    <h4 style={styles.taskTitle}>{t.title}</h4>
                    <span style={{
                      ...styles.taskPriorityTag,
                      backgroundColor: `var(--color-priority-${t.priority})22`,
                      color: `var(--color-priority-${t.priority})`
                    }}>
                      {t.priority}
                    </span>
                  </div>
                  <p style={styles.taskDesc}>{t.description}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // ---------- VIEW: Analytics Reporting View ----------
  function renderAnalyticsView() {
    // Compute quick sums for representation
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
    const urgent = tasks.filter(t => t.priority === 'urgent' && t.status !== 'completed').length;

    return (
      <div className="animate-fade-in" style={styles.viewContainer}>
        <div style={styles.timelineHeader}>
          <TrendingUp size={18} color="var(--accent-secondary)" />
          <h3 style={styles.title}>System Telemetry Analytics</h3>
        </div>

        {/* Top KPI row */}
        <div style={styles.kpiRow}>
          <div className="glass-panel" style={styles.kpiCard}>
            <span style={styles.kpiLabel}>Total Tasks</span>
            <span style={styles.kpiValue}>{total}</span>
          </div>

          <div className="glass-panel" style={styles.kpiCard}>
            <span style={styles.kpiLabel}>Completion Rate</span>
            <div style={styles.kpiRateWrapper}>
              <span style={styles.kpiValue}>{rate}%</span>
              <div style={styles.kpiBarBg}>
                <div style={{ ...styles.kpiBarFill, width: `${rate}%` }} />
              </div>
            </div>
          </div>

          <div className="glass-panel" style={styles.kpiCard}>
            <span style={styles.kpiLabel}>Active Urgent Tasks</span>
            <span style={{ ...styles.kpiValue, color: 'var(--color-priority-urgent)' }}>{urgent}</span>
          </div>
        </div>

        {/* Layout Charts */}
        <div style={styles.chartsGrid}>
          {/* Priority Breakdown (CSS Chart) */}
          <div className="glass-panel" style={styles.chartPanel}>
            <h4 style={styles.chartTitle}>Priority Volume Density</h4>
            <div style={styles.barChartContainer}>
              {['low', 'medium', 'high', 'urgent'].map(p => {
                const count = tasks.filter(t => t.priority === p).length;
                const percent = total > 0 ? Math.round((count / total) * 100) : 0;
                return (
                  <div key={p} style={styles.barRow}>
                    <span style={styles.barLabel}>{p}</span>
                    <div style={styles.barVisualContainer}>
                      <div
                        style={{
                          ...styles.barVisualFill,
                          width: `${percent}%`,
                          backgroundColor: `var(--color-priority-${p})`
                        }}
                      />
                    </div>
                    <span style={styles.barValue}>{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Productivity metrics visual representation */}
          <div className="glass-panel" style={styles.chartPanel}>
            <h4 style={styles.chartTitle}>Subtask Network Completion</h4>
            <div style={styles.circularProgressContainer}>
              <div style={styles.circleGraphic}>
                <Sparkles size={28} color="var(--accent-secondary)" style={{ marginBottom: '8px' }} />
                <span style={styles.circleText}>Workflow Networks</span>
              </div>
              <p style={styles.analyticsExplain}>
                Task breakdowns map goals into subtasks. Workflows completed with breakdown integration show 92% higher velocity metrics.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }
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
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  viewContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    flex: 1,
  },
  toolbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px',
  },
  searchWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    flex: 1,
    maxWidth: '400px',
  },
  searchIcon: {
    position: 'absolute',
    left: '14px',
    color: 'var(--color-text-muted)',
    pointerEvents: 'none',
  },
  searchInput: {
    paddingLeft: '44px',
  },
  board: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '20px',
    alignItems: 'start',
    flex: 1,
  },
  column: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    padding: '20px',
    minHeight: '480px',
    background: 'rgba(255, 255, 255, 0.01)',
  },
  columnHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottom: '1px solid var(--border-glass)',
    paddingBottom: '12px',
  },
  columnTitleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  columnDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
  },
  columnTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.9rem',
    fontWeight: '600',
    color: '#fff',
  },
  columnCount: {
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)',
    background: 'rgba(255, 255, 255, 0.03)',
    padding: '2px 8px',
    borderRadius: '20px',
  },
  columnCards: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    overflowY: 'auto',
    maxHeight: 'calc(100vh - 280px)',
  },
  emptyColumn: {
    fontSize: '0.8rem',
    color: 'var(--color-text-muted)',
    textAlign: 'center',
    padding: '40px 10px',
    border: '1px dashed var(--border-glass)',
    borderRadius: '10px',
  },
  taskCard: {
    cursor: 'pointer',
    textAlign: 'left',
    display: 'flex',
    flexDirection: 'row',
    gap: '12px',
    padding: '16px',
  },
  taskStatusCol: {
    display: 'flex',
    paddingTop: '2px',
  },
  taskContentCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    flex: 1,
    minWidth: 0,
  },
  taskHeader: {
    display: 'flex',
    alignItems: 'center',
  },
  statusCheckBtn: {
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    marginTop: '2px',
  },
  taskTitle: {
    fontSize: '0.85rem',
    fontWeight: '600',
    lineHeight: '1.4',
  },
  taskDesc: {
    fontSize: '0.75rem',
    color: 'var(--color-text-secondary)',
    lineHeight: '1.4',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    display: '-webkit-box',
    WebkitLineClamp: '2',
    WebkitBoxOrient: 'vertical',
  },
  progressContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    background: 'rgba(255, 255, 255, 0.01)',
    borderRadius: '6px',
    padding: '6px',
    border: '1px solid rgba(255, 255, 255, 0.02)',
  },
  progressMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.65rem',
    color: 'var(--color-text-muted)',
    fontWeight: '600',
  },
  progressBarBg: {
    height: '4px',
    background: 'rgba(255, 255, 255, 0.04)',
    borderRadius: '2px',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: '2px',
    transition: 'var(--transition-smooth)',
  },
  taskFooter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: '4px',
  },
  taskLabels: {
    display: 'flex',
    gap: '6px',
    flexWrap: 'wrap',
  },
  taskLabelTag: {
    fontSize: '0.65rem',
    fontWeight: '600',
    padding: '2px 8px',
    borderRadius: '4px',
    border: '1px solid',
  },
  taskPriorityTag: {
    fontSize: '0.65rem',
    fontWeight: '600',
    padding: '2px 8px',
    borderRadius: '4px',
    border: '1px solid transparent',
    textTransform: 'capitalize',
  },
  taskActions: {
    display: 'flex',
    gap: '8px',
  },
  actionBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--color-text-muted)',
    cursor: 'pointer',
    opacity: 0.6,
    transition: 'var(--transition-smooth)',
  },
  actionBtnHover: {
    opacity: 1,
  },
  loading: {
    textAlign: 'center',
    padding: '80px 20px',
    color: 'var(--color-text-muted)',
    fontSize: '0.9rem',
  },
  timelineHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    paddingBottom: '14px',
    borderBottom: '1px solid var(--border-glass)',
  },
  timeline: {
    display: 'flex',
    flexDirection: 'column',
    marginTop: '10px',
  },
  timelineNode: {
    display: 'flex',
    gap: '24px',
  },
  timelineDateCol: {
    width: '60px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    paddingTop: '16px',
  },
  timelineDateText: {
    fontSize: '0.85rem',
    fontWeight: '700',
    color: '#fff',
  },
  timelineDayText: {
    fontSize: '0.7rem',
    color: 'var(--color-text-muted)',
  },
  timelineConnectorCol: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    position: 'relative',
    width: '16px',
  },
  timelineDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    backgroundColor: 'var(--accent-secondary)',
    boxShadow: '0 0 10px var(--accent-secondary)',
    marginTop: '22px',
    zIndex: 2,
  },
  timelineLine: {
    width: '2px',
    flex: 1,
    background: 'linear-gradient(to bottom, var(--border-glass) 0%, rgba(255,255,255,0.01) 100%)',
    position: 'absolute',
    top: '32px',
    bottom: 0,
    zIndex: 1,
  },
  timelineCard: {
    flex: 1,
    marginBottom: '20px',
    padding: '20px',
    textAlign: 'left',
    cursor: 'pointer',
  },
  timelineCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  emptyTimeline: {
    fontSize: '0.85rem',
    color: 'var(--color-text-muted)',
    textAlign: 'center',
    padding: '60px 20px',
  },
  kpiRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '20px',
  },
  kpiCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    padding: '24px',
    textAlign: 'left',
  },
  kpiLabel: {
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  kpiValue: {
    fontSize: '2rem',
    fontWeight: '700',
    color: '#fff',
    fontFamily: 'var(--font-display)',
  },
  kpiRateWrapper: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px',
  },
  kpiBarBg: {
    flex: 1,
    height: '6px',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: '3px',
    overflow: 'hidden',
  },
  kpiBarFill: {
    height: '100%',
    backgroundColor: 'var(--color-success)',
    borderRadius: '3px',
  },
  toastContainer: {
    position: 'fixed',
    bottom: '24px',
    right: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    zIndex: 9999,
  },
  toast: {
    width: '320px',
    background: '#87CEEB',
    color: '#000',
    padding: '16px',
    borderRadius: '12px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  toastHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toastTitle: {
    fontSize: '0.9rem',
    fontWeight: '700',
    color: '#000',
  },
  toastCloseBtn: {
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    color: 'rgba(0,0,0,0.6)',
    display: 'flex',
    padding: '2px',
  },
  toastMessage: {
    fontSize: '0.85rem',
    color: 'rgba(0,0,0,0.85)',
    lineHeight: '1.4',
  },
  toastActionBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    background: '#000',
    color: '#fff',
    border: 'none',
    padding: '8px',
    borderRadius: '6px',
    fontSize: '0.8rem',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '4px',
    transition: 'background 0.2s',
  },
  chartsGrid: {
    display: 'grid',
    gridTemplateColumns: '1.2fr 1fr',
    gap: '20px',
  },
  chartPanel: {
    padding: '24px',
    textAlign: 'left',
  },
  chartTitle: {
    fontSize: '0.9rem',
    color: '#fff',
    marginBottom: '20px',
  },
  barChartContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  barRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
  },
  barLabel: {
    width: '60px',
    fontSize: '0.75rem',
    color: 'var(--color-text-secondary)',
    textTransform: 'capitalize',
  },
  barVisualContainer: {
    flex: 1,
    height: '8px',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  barVisualFill: {
    height: '100%',
    borderRadius: '4px',
  },
  barValue: {
    width: '20px',
    fontSize: '0.75rem',
    color: '#fff',
    textAlign: 'right',
  },
  circularProgressContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    padding: '10px 0',
  },
  circleGraphic: {
    width: '140px',
    height: '140px',
    borderRadius: '50%',
    border: '2px dashed var(--accent-secondary)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '20px',
  },
  circleText: {
    fontSize: '0.65rem',
    fontWeight: '700',
    color: 'var(--color-text-secondary)',
    textTransform: 'uppercase',
  },
  analyticsExplain: {
    fontSize: '0.75rem',
    color: 'var(--color-text-secondary)',
    textAlign: 'center',
    lineHeight: '1.4',
  },
};
