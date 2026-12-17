import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STORAGE_KEY,
  StorageLike,
  addTask,
  clearCompletedTasks,
  computeTaskStats,
  createDefaultTasks,
  deleteTask,
  filterAndSortTasks,
  formatDueDate,
  loadTasksFromStorage,
  saveTasksToStorage,
  toggleTaskCompletion,
  updateTask,
} from './taskLogic';
import { TaskFilterState } from '../types/todo';

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

test('addTask trims title and rejects empty or whitespace-only titles', () => {
  const emptyResult = addTask([], {
    title: '   ',
    priority: 'medium',
    category: 'general',
    dueDate: '',
  });
  assert.equal(emptyResult.tasks.length, 0);
  assert.ok(emptyResult.error);

  const validResult = addTask(
    [],
    {
      title: '  Prepare sprint demo  ',
      priority: 'high',
      category: 'work',
      dueDate: '2026-12-20',
    },
    1000,
    't1'
  );
  assert.equal(validResult.error, undefined);
  assert.equal(validResult.tasks.length, 1);
  assert.equal(validResult.tasks[0].title, 'Prepare sprint demo');
  assert.equal(validResult.tasks[0].completed, false);
});

test('updateTask modifies fields and rejects blank titles', () => {
  const { tasks } = addTask(
    [],
    { title: 'Draft proposal', priority: 'low', category: 'work', dueDate: '' },
    1000,
    't1'
  );

  const invalidEdit = updateTask(tasks, 't1', { title: '   ' }, 2000);
  assert.ok(invalidEdit.error);
  assert.equal(invalidEdit.tasks[0].title, 'Draft proposal');

  const validEdit = updateTask(
    tasks,
    't1',
    { title: '  Finalize proposal  ', priority: 'high', category: 'personal', dueDate: '2026-12-22' },
    3000
  );
  assert.equal(validEdit.error, undefined);
  assert.equal(validEdit.tasks[0].title, 'Finalize proposal');
  assert.equal(validEdit.tasks[0].priority, 'high');
  assert.equal(validEdit.tasks[0].category, 'personal');
  assert.equal(validEdit.tasks[0].dueDate, '2026-12-22');
  assert.equal(validEdit.tasks[0].updatedAt, 3000);
});

test('toggleTaskCompletion, deleteTask, and clearCompletedTasks update state accurately', () => {
  let tasks = createDefaultTasks(10000);
  const initialCount = tasks.length;

  tasks = toggleTaskCompletion(tasks, 'seed-task-1', 11000);
  const toggled = tasks.find((t) => t.id === 'seed-task-1');
  assert.equal(toggled?.completed, true);

  tasks = clearCompletedTasks(tasks);
  assert.equal(tasks.some((t) => t.completed), false);
  assert.equal(tasks.length, initialCount - 2);

  tasks = deleteTask(tasks, 'seed-task-2');
  assert.equal(tasks.some((t) => t.id === 'seed-task-2'), false);
});

test('filterAndSortTasks filters by status, category, search query, and sorts properly', () => {
  const t1 = addTask(
    [],
    { title: 'Alpha task', priority: 'low', category: 'work', dueDate: '2026-12-25' },
    1000,
    't1'
  ).tasks[0];
  const t2 = addTask(
    [],
    { title: 'Beta urgent', priority: 'high', category: 'work', dueDate: '2026-12-18' },
    2000,
    't2'
  ).tasks[0];
  const t3 = {
    ...addTask(
      [],
      { title: 'Gamma groceries', priority: 'medium', category: 'errands', dueDate: '' },
      3000,
      't3'
    ).tasks[0],
    completed: true,
  };

  const all = [t1, t2, t3];

  const baseFilter: TaskFilterState = {
    status: 'active',
    category: 'work',
    searchQuery: 'beta',
    sortBy: 'newest',
  };
  const searched = filterAndSortTasks(all, baseFilter);
  assert.deepEqual(
    searched.map((t) => t.id),
    ['t2']
  );

  const byPriority = filterAndSortTasks(all, {
    status: 'all',
    category: 'all',
    searchQuery: '',
    sortBy: 'priority',
  });
  assert.deepEqual(
    byPriority.map((t) => t.id),
    ['t2', 't3', 't1']
  );

  const byDueDate = filterAndSortTasks(all, {
    status: 'all',
    category: 'all',
    searchQuery: '',
    sortBy: 'dueDate',
  });
  assert.deepEqual(
    byDueDate.map((t) => t.id),
    ['t2', 't1', 't3']
  );
});

test('computeTaskStats summarizes total, active, completed, and category counts', () => {
  const tasks = createDefaultTasks(10000);
  const stats = computeTaskStats(tasks);
  assert.equal(stats.total, 4);
  assert.equal(stats.active, 3);
  assert.equal(stats.completed, 1);
  assert.equal(stats.byCategory.work, 2);
  assert.equal(stats.byCategory.errands, 1);
  assert.equal(stats.byCategory.personal, 1);
  assert.equal(stats.byCategory.general, 0);
});

test('loadTasksFromStorage and saveTasksToStorage persist empty arrays and recover from corrupt JSON', () => {
  const emptyInitStorage = createMemoryStorage();
  const seeded = loadTasksFromStorage(emptyInitStorage);
  assert.equal(seeded.length, 4);
  assert.ok(emptyInitStorage.getItem(STORAGE_KEY));

  // Clearing all tasks must persist empty array rather than re-seeding
  saveTasksToStorage([], emptyInitStorage);
  const reloadedEmpty = loadTasksFromStorage(emptyInitStorage);
  assert.equal(reloadedEmpty.length, 0);

  // Corrupt JSON falls back safely
  const corruptStorage = createMemoryStorage({ [STORAGE_KEY]: '{not-valid-json' });
  const recovered = loadTasksFromStorage(corruptStorage);
  assert.equal(recovered.length, 4);
});

test('formatDueDate labels today, tomorrow, overdue, and future dates cleanly', () => {
  assert.deepEqual(formatDueDate('2026-12-16', false, '2026-12-16'), {
    label: 'Due Today',
    isOverdue: false,
    isToday: true,
  });
  assert.deepEqual(formatDueDate('2026-12-17', false, '2026-12-16'), {
    label: 'Due Tomorrow',
    isOverdue: false,
    isToday: false,
  });
  assert.equal(formatDueDate('2026-12-14', false, '2026-12-16')?.isOverdue, true);
  assert.equal(formatDueDate('2026-12-14', true, '2026-12-16')?.isOverdue, false);
});
