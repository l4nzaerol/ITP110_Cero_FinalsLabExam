import dayjs from 'dayjs';
import type { Task } from '../store/types';

type Props = {
  tasks: Task[];
  onEdit: (task: Task) => void | Promise<void>;
  onDelete: (task: Task) => void | Promise<void>;
  onToggle: (task: Task) => void | Promise<void>;
};

const labels: Record<Task['category'], string> = {
  shooting: 'Shooting',
  defense: 'Defense',
  conditioning: 'Conditioning',
  strategy: 'Strategy',
};

const TaskList = ({ tasks, onEdit, onDelete, onToggle }: Props) => {
  if (!tasks.length) {
    return (
      <div className="empty-tasks-state">
        <div className="empty-icon">🏀</div>
        <h3 className="empty-title">No Active Tasks</h3>
        <p className="empty-message">Start your basketball training by creating your first task!</p>
      </div>
    );
  }

  return (
    <div className="modern-task-grid">
      {tasks.map((task) => (
        <article key={task._id} className="modern-task-card">
          <div className="task-card-header">
            <div className="task-category-badge">
              <span className="category-icon">
                {task.category === 'shooting' ? '🎯' : task.category === 'defense' ? '🛡️' : task.category === 'conditioning' ? '💪' : '📋'}
              </span>
              <span className="category-text">{labels[task.category]}</span>
            </div>
            <span className={`intensity-badge intensity-${task.intensity}`}>
              {task.intensity.toUpperCase()}
            </span>
          </div>
          
          <div className="task-card-body">
            <h3 className="task-title">{task.title}</h3>
            <p className="task-description">{task.description || 'No description provided'}</p>
          </div>

          <div className="task-card-footer">
            <div className="task-meta">
              {task.dueDate ? (
                <div className="due-date">
                  <span className="date-icon">📅</span>
                  <span>{dayjs(task.dueDate).format('MMM D, YYYY')}</span>
                </div>
              ) : (
                <span className="no-date">No due date</span>
              )}
            </div>
            <div className="task-actions">
              <button 
                className="task-action-btn complete-btn" 
                onClick={() => onToggle(task)}
                title={task.completed ? 'Reactivate' : 'Mark Complete'}
              >
                ✓
              </button>
              <button 
                className="task-action-btn edit-btn" 
                onClick={() => onEdit(task)}
                title="Edit Task"
              >
                ✎
              </button>
              <button
                className="task-action-btn delete-btn"
                onClick={() => onDelete(task)}
                title="Delete Task"
              >
                🗑
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
};

export default TaskList;

