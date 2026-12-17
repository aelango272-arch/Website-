import {
  Task,
  TaskCategory,
  TaskDraft,
  TaskFilterState,
  TaskPriority,
  TaskStats,
} from '../types/todo';

export const STORAGE_KEY = 'clearlist_tasks_v1';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const VALID_PRIORITIES: ReadonlySet<TaskPriority> = new Set(['low', 'medium', 'high']);
const VALID_CATEGORIES: ReadonlySet<TaskCategory> = new Set([
  'general',
  'work',
  'personal',
  'errands',
]);

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export function createTaskId(now = Date.now()): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task_${now}_${Math.random().toString(36).slice(2, 9)}`;
}

export function getTodayIsoDate(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDaysIso(baseDate: Date, days: number): string {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + days);
  return getTodayIsoDate(d);
}

export function createDefaultTasks(now = Date.now()): Task[] {
  const baseDate = new Date(now);
  return [
    {
      id: 'seed-task-1',
      title: 'Review Q4 product roadmap notes',
      completed: false,
      priority: 'high',
      category: 'work',
      dueDate: getTodayIsoDate(baseDate),
      createdAt: now - 4000,
      updatedAt: now - 4000,
    },
    {
      id: 'seed-task-2',
      title: 'Pick up espresso beans and oat milk',
      completed: false,
      priority: 'medium',
      category: 'errands',
      dueDate: addDaysIso(baseDate, 1),
      createdAt: now - 3000,
      updatedAt: now - 3000,
    },
    {
      id: 'seed-task-3',
      title: 'Schedule annual dental checkup',
      completed: false,
      priority: 'low',
      category: 'personal',
      dueDate: addDaysIso(baseDate, 4),
      createdAt: now - 2000,
      updatedAt: now - 2000,
    },
    {
      id: 'seed-task-4',
      title: 'Send weekly status summary to design team',
      completed: true,
      priority: 'medium',
      category: 'work',
      dueDate: getTodayIsoDate(baseDate),
      createdAt: now - 1000,
      updatedAt: now - 500,
    },
  ];
}

export function validateTaskTitle(
  rawTitle: string
): { valid: true; trimmed: string } | { valid: false; error: string } {
  const trimmed = rawTitle.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter a task title before saving.' };
  }
  if (trimmed.length > 200) {
    return { valid: false, error: 'Task title must be 200 characters or fewer.' };
  }
  return { valid: true, trimmed };
}

export function addTask(
  tasks: Task[],
  draft: TaskDraft,
  now = Date.now(),
  id = createTaskId(now)
): { tasks: Task[]; task?: Task; error?: string } {
  const validation = validateTaskTitle(draft.title);
  if (!validation.valid) {
    return { tasks, error: validation.error };
  }

  const newTask: Task = {
    id,
    title: validation.trimmed,
    completed: false,
    priority: VALID_PRIORITIES.has(draft.priority) ? draft.priority : 'medium',
    category: VALID_CATEGORIES.has(draft.category) ? draft.category : 'general',
    dueDate: isValidIsoDate(draft.dueDate) ? draft.dueDate : '',
    createdAt: now,
    updatedAt: now,
  };

  return {
    tasks: [newTask, ...tasks],
    task: newTask,
  };
}

export function updateTask(
  tasks: Task[],
  id: string,
  updates: Partial<Pick<Task, 'title' | 'priority' | 'category' | 'dueDate' | 'completed'>>,
  now = Date.now()
): { tasks: Task[]; error?: string } {
  let nextTitle: string | undefined;
  if (updates.title !== undefined) {
    const validation = validateTaskTitle(updates.title);
    if (!validation.valid) {
      return { tasks, error: validation.error };
    }
    nextTitle = validation.trimmed;
  }

  let found = false;
  const nextTasks = tasks.map((task) => {
    if (task.id !== id) return task;
    found = true;
    return {
      ...task,
      title: nextTitle !== undefined ? nextTitle : task.title,
      priority:
        updates.priority && VALID_PRIORITIES.has(updates.priority)
          ? updates.priority
          : task.priority,
      category:
        updates.category && VALID_CATEGORIES.has(updates.category)
          ? updates.category
          : task.category,
      dueDate:
        updates.dueDate !== undefined
          ? isValidIsoDate(updates.dueDate)
            ? updates.dueDate
            : ''
          : task.dueDate,
      completed: updates.completed !== undefined ? updates.completed : task.completed,
      updatedAt: now,
    };
  });

  return { tasks: found ? nextTasks : tasks };
}

export function toggleTaskCompletion(tasks: Task[], id: string, now = Date.now()): Task[] {
  return tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed, updatedAt: now } : task
  );
}

export function deleteTask(tasks: Task[], id: string): Task[] {
  return tasks.filter((task) => task.id !== id);
}

export function clearCompletedTasks(tasks: Task[]): Task[] {
  return tasks.filter((task) => !task.completed);
}

export function filterAndSortTasks(tasks: Task[], filters: TaskFilterState): Task[] {
  const query = filters.searchQuery.trim().toLowerCase();

  const filtered = tasks.filter((task) => {
    if (filters.status === 'active' && task.completed) return false;
    if (filters.status === 'completed' && !task.completed) return false;
    if (filters.category !== 'all' && task.category !== filters.category) return false;
    if (query && !task.title.toLowerCase().includes(query)) return false;
    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (filters.sortBy) {
      case 'priority': {
        const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        if (diff !== 0) return diff;
        return b.createdAt - a.createdAt;
      }
      case 'dueDate': {
        if (a.dueDate && b.dueDate) {
          const cmp = a.dueDate.localeCompare(b.dueDate);
          if (cmp !== 0) return cmp;
        } else if (a.dueDate && !b.dueDate) {
          return -1;
        } else if (!a.dueDate && b.dueDate) {
          return 1;
        }
        return b.createdAt - a.createdAt;
      }
      case 'alphabetical': {
        const cmp = a.title.localeCompare(b.title, undefined, { sensitivity: 'base' });
        if (cmp !== 0) return cmp;
        return b.createdAt - a.createdAt;
      }
      case 'newest':
      default:
        return b.createdAt - a.createdAt;
    }
  });
}

export function computeTaskStats(tasks: Task[]): TaskStats {
  const byCategory: Record<TaskCategory, number> = {
    general: 0,
    work: 0,
    personal: 0,
    errands: 0,
  };

  let completed = 0;
  for (const task of tasks) {
    if (task.completed) {
      completed += 1;
    }
    if (VALID_CATEGORIES.has(task.category)) {
      byCategory[task.category] += 1;
    }
  }

  return {
    total: tasks.length,
    active: tasks.length - completed,
    completed,
    byCategory,
  };
}

export function isValidIsoDate(value: string): boolean {
  if (!value) return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

export function formatDueDate(
  dueDate: string,
  completed = false,
  todayIso = getTodayIsoDate()
): { label: string; isOverdue: boolean; isToday: boolean } | null {
  if (!isValidIsoDate(dueDate)) return null;

  const [ty, tm, td] = todayIso.split('-').map(Number);
  const [dy, dm, dd] = dueDate.split('-').map(Number);
  const todayMs = Date.UTC(ty, tm - 1, td);
  const dueMs = Date.UTC(dy, dm - 1, dd);
  const diffDays = Math.round((dueMs - todayMs) / 86_400_000);

  const formattedShort = new Date(dy, dm - 1, dd).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  if (diffDays === 0) {
    return { label: 'Due Today', isOverdue: false, isToday: true };
  }
  if (diffDays === 1) {
    return { label: 'Due Tomorrow', isOverdue: false, isToday: false };
  }
  if (diffDays < 0 && !completed) {
    return { label: `Overdue · ${formattedShort}`, isOverdue: true, isToday: false };
  }
  return { label: `Due ${formattedShort}`, isOverdue: false, isToday: false };
}

function sanitizeStoredTask(raw: unknown): Task | null {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, unknown>;
  if (typeof record.id !== 'string' || !record.id.trim()) return null;
  if (typeof record.title !== 'string' || !record.title.trim()) return null;

  const priority = VALID_PRIORITIES.has(record.priority as TaskPriority)
    ? (record.priority as TaskPriority)
    : 'medium';
  const category = VALID_CATEGORIES.has(record.category as TaskCategory)
    ? (record.category as TaskCategory)
    : 'general';
  const dueDate =
    typeof record.dueDate === 'string' && isValidIsoDate(record.dueDate) ? record.dueDate : '';
  const createdAt =
    typeof record.createdAt === 'number' && Number.isFinite(record.createdAt)
      ? record.createdAt
      : Date.now();
  const updatedAt =
    typeof record.updatedAt === 'number' && Number.isFinite(record.updatedAt)
      ? record.updatedAt
      : createdAt;

  return {
    id: record.id,
    title: record.title.trim().slice(0, 200),
    completed: Boolean(record.completed),
    priority,
    category,
    dueDate,
    createdAt,
    updatedAt,
  };
}

export function loadTasksFromStorage(storage: StorageLike | null = getDefaultStorage()): Task[] {
  if (!storage) return createDefaultTasks();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seeded = createDefaultTasks();
      saveTasksToStorage(seeded, storage);
      return seeded;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return createDefaultTasks();
    }
    return parsed
      .map(sanitizeStoredTask)
      .filter((item): item is Task => item !== null);
  } catch {
    return createDefaultTasks();
  }
}

export function saveTasksToStorage(
  tasks: Task[],
  storage: StorageLike | null = getDefaultStorage()
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch {
    return false;
  }
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
