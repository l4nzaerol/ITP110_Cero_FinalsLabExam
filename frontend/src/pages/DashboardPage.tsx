import { useEffect, useMemo, useState } from 'react';
import PageShell from '../components/PageShell';
import TaskComposer from '../components/TaskComposer';
import TaskList from '../components/TaskList';
import InstallBanner from '../components/InstallBanner';
import Modal from '../components/Modal';
import useTaskStore from '../store/useTaskStore';
import useAuthStore from '../store/useAuthStore';
import type { Task } from '../store/types';
import { initSocket } from '../utils/socket';

type Filter = 'all' | 'shooting' | 'defense' | 'conditioning' | 'strategy';

const filters: { label: string; value: Filter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Shooting', value: 'shooting' },
  { label: 'Defense', value: 'defense' },
  { label: 'Conditioning', value: 'conditioning' },
  { label: 'Strategy', value: 'strategy' },
];

const DashboardPage = () => {
  const { user } = useAuthStore();
  const [editing, setEditing] = useState<Task | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const {
    tasks,
    fetchTasks,
    hydrateFromCache,
    createTask,
    updateTask,
    deleteTask,
    toggleComplete,
    filter,
    setFilter,
    setTasksFromSocket,
  } = useTaskStore();

  useEffect(() => {
    hydrateFromCache();
    fetchTasks().catch(() => {
      // offline fallback uses cached records
    });
  }, [fetchTasks, hydrateFromCache]);

  useEffect(() => {
    if (!user) return;
    
    const socket = initSocket();
    socket.emit('join', user.id);
    
    const handleTaskUpdate = (payload: { type: string; task?: Task; taskId?: string }) => {
      setTasksFromSocket(payload);
    };
    
    socket.on('tasks:update', handleTaskUpdate);
    
    return () => {
      socket.off('tasks:update', handleTaskUpdate);
    };
  }, [user?.id, setTasksFromSocket]);

  const visibleTasks = useMemo(() => {
    if (filter === 'all') return tasks;
    return tasks.filter((task) => task.category === filter);
  }, [tasks, filter]);

  const active = visibleTasks.filter((task) => !task.completed);

  const [showComposer, setShowComposer] = useState(false);

  return (
    <PageShell>
      <InstallBanner />
      <div className="dashboard-layout">
        {/* Left Sidebar - Filters */}
        <aside className="dashboard-sidebar">
          <div className="sidebar-header">
            <h2 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--gilas-blue)' }}>FILTERS</h2>
            <div className="filter-divider"></div>
          </div>
          <div className="sidebar-filters">
            {filters.map((f) => (
              <button
                key={f.value}
                className={`sidebar-filter-btn ${filter === f.value ? 'active' : ''}`}
                onClick={() => setFilter(f.value)}
              >
                <span className="filter-icon">{f.value === 'all' ? '🏀' : f.value === 'shooting' ? '🎯' : f.value === 'defense' ? '🛡️' : f.value === 'conditioning' ? '💪' : '📋'}</span>
                <span>{f.label}</span>
                {filter === f.value && <span className="filter-indicator"></span>}
              </button>
            ))}
          </div>
          <div className="sidebar-stats">
            <div className="stat-item">
              <span className="stat-label">Total Tasks</span>
              <span className="stat-value">{tasks.length}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Active</span>
              <span className="stat-value">{active.length}</span>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="dashboard-main">
          {/* Top Bar with Title and Create Button */}
          <div className="dashboard-header">
            <div>
              <h1 className="dashboard-title">BASKETBALL TRAINING</h1>
              <p className="dashboard-subtitle">Manage your practice schedule and drills</p>
            </div>
            <button
              className="floating-create-btn"
              onClick={() => setShowComposer(!showComposer)}
            >
              <span className="btn-icon">{showComposer ? '✕' : '+'}</span>
              <span>{showComposer ? 'Close' : 'New Task'}</span>
            </button>
          </div>

          {/* Task Composer - Collapsible */}
          {showComposer && (
            <div className="composer-container">
              <TaskComposer
                onSubmit={async (payload) => {
                  try {
                    await createTask(payload);
                    setShowComposer(false);
                  } catch (error: any) {
                    console.error('Failed to create task:', error);
                    alert(error?.response?.data?.message || error?.message || 'Failed to create task. Please try again.');
                  }
                }}
              />
            </div>
          )}

          {/* Tasks Grid */}
          <div className="tasks-section">
            <div className="section-header">
              <h3 className="section-title">
                <span className="title-accent"></span>
                ACTIVE TASKS
              </h3>
              <span className="task-count">{active.length} {active.length === 1 ? 'task' : 'tasks'}</span>
            </div>
            <TaskList
              tasks={active}
              onEdit={(task) => {
                setEditing(task);
                setShowEditModal(true);
              }}
              onDelete={(task) => {
                setDeleteTarget(task);
                setDeleteModalOpen(true);
              }}
              onToggle={(task) => toggleComplete(task._id, !task.completed)}
            />
          </div>
        </main>
      </div>
      {showEditModal && editing && (
        <Modal
          onClose={() => {
            setShowEditModal(false);
            setEditing(null);
          }}
        >
          <h2 style={{ marginTop: 0 }}>Edit Basketball Task</h2>
          <TaskComposer
            initialTask={editing}
            onSubmit={async (payload) => {
              await updateTask(editing._id, payload);
              setShowEditModal(false);
              setEditing(null);
            }}
            onCancel={() => {
              setShowEditModal(false);
              setEditing(null);
            }}
          />
        </Modal>
      )}
      {deleteModalOpen && deleteTarget && (
        <Modal
          onClose={() => {
            setDeleteModalOpen(false);
            setDeleteTarget(null);
          }}
        >
          <h2 style={{ marginTop: 0 }}>Remove Task</h2>
          <p>Are you sure you want to remove "{deleteTarget.title}" from your training schedule?</p>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', justifyContent: 'flex-end' }}>
            <button className="ghost-btn" onClick={() => {
              setDeleteModalOpen(false);
              setDeleteTarget(null);
            }}>
              Cancel
            </button>
            <button
              className="primary-btn"
              style={{ background: '#dc2626', boxShadow: '0 12px 22px rgba(220,38,38,0.35)' }}
              onClick={async () => {
                await deleteTask(deleteTarget._id);
                setDeleteModalOpen(false);
                setDeleteTarget(null);
              }}
            >
              Remove
            </button>
          </div>
        </Modal>
      )}
    </PageShell>
  );
};

export default DashboardPage;

