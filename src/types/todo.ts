export type TaskPriority = 'low' | 'medium' | 'high';

export type TaskCategory = 'general' | 'work' | 'personal' | 'errands';

export type TaskStatusFilter = 'all' | 'active' | 'completed';

export type TaskSortOption = 'newest' | 'priority' | 'dueDate' | 'alphabetical';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: TaskPriority;
  category: TaskCategory;
  dueDate: string; // YYYY-MM-DD or ''
  createdAt: number;
  updatedAt: number;
}

export interface TaskDraft {
  title: string;
  priority: TaskPriority;
  category: TaskCategory;
  dueDate: string;
}

export interface TaskFilterState {
  status: TaskStatusFilter;
  category: TaskCategory | 'all';
  searchQuery: string;
  sortBy: TaskSortOption;
}

export interface TaskStats {
  total: number;
  active: number;
  completed: number;
  byCategory: Record<TaskCategory, number>;
}

export const CATEGORY_LABELS: Record<TaskCategory, string> = {
  general: 'General',
  work: 'Work',
  personal: 'Personal',
  errands: 'Errands',
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};
