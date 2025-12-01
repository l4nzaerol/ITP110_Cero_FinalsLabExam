import { create } from 'zustand';
import dayjs from 'dayjs';
import client from '../api/client';
import type { Task } from './types';
import { saveTasksOffline, readTasksOffline } from '../utils/offlineCache';

// Helper function to remove duplicate tasks by _id
const removeDuplicates = (tasks: Task[]): Task[] => {
  const seen = new Set<string>();
  return tasks.filter((task) => {
    if (!task._id || seen.has(task._id)) {
      return false;
    }
    seen.add(task._id);
    return true;
  });
};

type State = {
  tasks: Task[];
  loading: boolean;
  filter: 'all' | 'shooting' | 'defense' | 'conditioning' | 'strategy';
  fetchTasks: () => Promise<void>;
  hydrateFromCache: () => Promise<void>;
  createTask: (payload: Partial<Task>) => Promise<void>;
  updateTask: (id: string, payload: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleComplete: (id: string, completed: boolean) => Promise<void>;
  setFilter: (filter: State['filter']) => void;
  setTasksFromSocket: (payload: { type: string; task?: Task; taskId?: string }) => void;
};

const useTaskStore = create<State>((set, get) => ({
  tasks: [],
  loading: false,
  filter: 'all',
  fetchTasks: async () => {
    set({ loading: true });
    try {
      const { data } = await client.get('/api/tasks');
      // Remove duplicates by _id
      const uniqueTasks = removeDuplicates(data.tasks);
      const sorted = uniqueTasks.sort(
        (a: Task, b: Task) =>
          dayjs(b.createdAt || b.dueDate || 0).valueOf() - dayjs(a.createdAt || a.dueDate || 0).valueOf()
      );
      set({ tasks: sorted, loading: false });
      saveTasksOffline(sorted);
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },
  hydrateFromCache: async () => {
    const cached = await readTasksOffline();
    if (cached) {
      set({ tasks: cached });
    }
  },
  createTask: async (payload) => {
    try {
      set({ loading: true });
      const { data } = await client.post('/api/tasks', payload);
      const currentTasks = get().tasks;
      // Check if task already exists (prevent duplicates from socket events)
      const exists = currentTasks.some((t) => t._id === data.task._id);
      if (!exists) {
        const newTasks = [data.task, ...currentTasks];
        const uniqueTasks = removeDuplicates(newTasks);
        set({ tasks: uniqueTasks, loading: false });
        saveTasksOffline(uniqueTasks);
      } else {
        set({ loading: false });
      }
    } catch (err: any) {
      set({ loading: false });
      console.error('Error creating task:', err);
      throw err;
    }
  },
  updateTask: async (id, payload) => {
    const { data } = await client.put(`/api/tasks/${id}`, payload);
    const tasks = get().tasks.map((task) => (task._id === id ? data.task : task));
    set({ tasks });
    saveTasksOffline(tasks);
  },
  deleteTask: async (id) => {
    await client.delete(`/api/tasks/${id}`);
    const tasks = get().tasks.filter((task) => task._id !== id);
    set({ tasks });
    saveTasksOffline(tasks);
  },
  toggleComplete: async (id, completed) => {
    const { data } = await client.put(`/api/tasks/${id}`, { completed });
    const tasks = get().tasks.map((task) => (task._id === id ? data.task : task));
    set({ tasks });
    saveTasksOffline(tasks);
  },
  setFilter: (filter) => set({ filter }),
  setTasksFromSocket: (payload) => {
    const { type, task, taskId } = payload;
    let tasks = get().tasks;
    
    if (type === 'created' && task) {
      // Check if task already exists to prevent duplicates
      const exists = tasks.some((t) => t._id === task._id);
      if (!exists) {
        // Only add if it doesn't exist
        const newTasks = [task, ...tasks];
        const uniqueTasks = removeDuplicates(newTasks);
        set({ tasks: uniqueTasks });
        saveTasksOffline(uniqueTasks);
      }
      // If it exists, ignore the socket event (task was already added via API response)
    } else if (type === 'updated' && task) {
      // Only update if task exists
      const exists = tasks.some((t) => t._id === task._id);
      if (exists) {
        tasks = tasks.map((t) => (t._id === task._id ? task : t));
        set({ tasks });
        saveTasksOffline(tasks);
      }
    } else if (type === 'deleted' && taskId) {
      // Only remove if task exists
      const exists = tasks.some((t) => t._id === taskId);
      if (exists) {
        tasks = tasks.filter((t) => t._id !== taskId);
        set({ tasks });
        saveTasksOffline(tasks);
      }
    }
  },
}));

export default useTaskStore;

