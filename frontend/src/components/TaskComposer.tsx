import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import dayjs from 'dayjs';
import type { Task } from '../store/types';

type Props = {
  initialTask?: Task | null;
  onSubmit: (payload: Partial<Task>) => Promise<void>;
  onCancel?: () => void;
};

type TaskForm = {
  title: string;
  description: string;
  category: Task['category'];
  intensity: Task['intensity'];
  dueDate: string;
};

const defaultForm: TaskForm = {
  title: '',
  description: '',
  category: 'shooting',
  intensity: 'medium',
  dueDate: '',
};

const TaskComposer = ({ initialTask = null, onSubmit, onCancel }: Props) => {
  const [form, setForm] = useState<TaskForm>({ ...defaultForm });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialTask) {
      setForm({
        title: initialTask.title,
        description: initialTask.description || '',
        category: initialTask.category,
        intensity: initialTask.intensity,
        dueDate: initialTask.dueDate ? dayjs(initialTask.dueDate).format('YYYY-MM-DD') : '',
      });
    } else {
      setForm({ ...defaultForm });
    }
  }, [initialTask]);

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setForm((prev) => {
      if (name === 'category') {
        return { ...prev, category: value as Task['category'] };
      }
      if (name === 'intensity') {
        return { ...prev, intensity: value as Task['intensity'] };
      }
      return { ...prev, [name]: value } as TaskForm;
    });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    
    setSubmitting(true);
    try {
      await onSubmit({
        ...form,
        dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : undefined,
      });
      if (!initialTask) {
        setForm({ ...defaultForm });
      }
    } catch (error) {
      console.error('Error submitting task:', error);
      // Error is handled by the parent component
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="modern-composer" onSubmit={handleSubmit}>
      <div className="composer-header">
        <div className="composer-title-section">
          <div className="composer-icon">🏀</div>
          <div>
            <h3 className="composer-title">{initialTask ? 'Update Task' : 'Create New Task'}</h3>
            <p className="composer-subtitle">
              {initialTask ? 'Modify your basketball training task' : 'Add a new training drill to your schedule'}
            </p>
          </div>
        </div>
        {initialTask && (
          <button type="button" className="composer-close-btn" onClick={onCancel}>
            ✕
          </button>
        )}
      </div>

      <div className="composer-fields">
        <div className="field-group">
          <label className="field-label">
            <span className="label-text">Task Title</span>
            <input 
              required 
              name="title" 
              value={form.title} 
              onChange={handleChange} 
              placeholder="e.g., Free throw practice, Defensive drills"
              className="field-input"
            />
          </label>
        </div>

        <div className="field-group">
          <label className="field-label">
            <span className="label-text">Description</span>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
              placeholder="Add training details, drills, or notes"
              className="field-textarea"
            />
          </label>
        </div>

        <div className="composer-grid">
          <div className="field-group">
            <label className="field-label">
              <span className="label-text">Category</span>
              <select name="category" value={form.category} onChange={handleChange} className="field-select">
                <option value="shooting">🎯 Shooting</option>
                <option value="defense">🛡️ Defense</option>
                <option value="conditioning">💪 Conditioning</option>
                <option value="strategy">📋 Strategy</option>
              </select>
            </label>
          </div>

          <div className="field-group">
            <label className="field-label">
              <span className="label-text">Intensity</span>
              <select name="intensity" value={form.intensity} onChange={handleChange} className="field-select">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
          </div>

          <div className="field-group">
            <label className="field-label">
              <span className="label-text">Due Date</span>
              <input 
                type="date" 
                name="dueDate" 
                value={form.dueDate} 
                onChange={handleChange}
                className="field-input"
              />
            </label>
          </div>
        </div>
      </div>

      <div className="composer-actions">
        <button 
          className="composer-submit-btn" 
          type="submit" 
          disabled={submitting}
        >
          <span>{submitting ? 'Saving…' : initialTask ? 'Update Task' : 'Create Task'}</span>
          <span className="btn-arrow">→</span>
        </button>
      </div>
    </form>
  );
};

export default TaskComposer;

