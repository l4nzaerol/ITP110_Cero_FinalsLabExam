export interface User {
  id: string;
  name: string;
  email: string;
  provider?: 'local' | 'google';
}

export interface Task {
  _id: string;
  title: string;
  description?: string;
  category: 'shooting' | 'defense' | 'conditioning' | 'strategy';
  intensity: 'low' | 'medium' | 'high';
  dueDate?: string;
  completed: boolean;
  createdAt?: string;
  updatedAt?: string;
}

