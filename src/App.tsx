import { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { EmptyState } from './components/EmptyState';
import { Sidebar } from './components/Sidebar';
import { TaskComposer } from './components/TaskComposer';
import { TaskRow } from './components/TaskRow';
import {
  CATEGORY_LABELS,
  Task,
  TaskCategory,
  TaskDraft,
  TaskFilterState,
  TaskPriority,
  TaskSortOption,
  TaskStatusFilter,
} from './types/todo';
import {
  addTask,
  clearCompletedTasks,
  computeTaskStats,
  deleteTask,
  filterAndSortTasks,
  loadTasksFromStorage,
  saveTasksToStorage,
  toggleTaskCompletion,
  updateTask,
} from './utils/taskLogic';

const STATUS_TABS: Array<{ value: TaskStatusFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasksFromStorage());
  const [filters, setFilters] = useState<TaskFilterState>({
    status: 'all',
    category: 'all',
    searchQuery: '',
    sortBy: 'newest',
  });

  const composerInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    saveTasksToStorage(tasks);
  }, [tasks]);

  const stats = useMemo(() => computeTaskStats(tasks), [tasks]);
  const visibleTasks = useMemo(() => filterAndSortTasks(tasks, filters), [tasks, filters]);

  const handleAddTask = (draft: TaskDraft) => {
    const result = addTask(tasks, draft);
    if (result.error) {
      return { error: result.error };
    }
    setTasks(result.tasks);
    if (filters.status === 'completed') {
      setFilters((prev) => ({ ...prev, status: 'all' }));
    }
    return {};
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) => toggleTaskCompletion(prev, id));
  };

  const handleUpdateTask = (
    id: string,
    updates: { title: string; category: TaskCategory; priority: TaskPriority; dueDate: string }
  ) => {
    const result = updateTask(tasks, id, updates);
    if (result.error) {
      return { error: result.error };
    }
    setTasks(result.tasks);
    return {};
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => deleteTask(prev, id));
  };

  const handleClearCompleted = () => {
    setTasks((prev) => clearCompletedTasks(prev));
  };

  const handleResetFilters = () => {
    setFilters({
      status: 'all',
      category: 'all',
      searchQuery: '',
      sortBy: 'newest',
    });
  };

  const focusComposer = () => {
    composerInputRef.current?.focus();
    composerInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const activeListTitle =
    filters.category === 'all' ? 'All Tasks' : CATEGORY_LABELS[filters.category];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleResetFilters();
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Clearlist
          </a>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={focusComposer}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>New Task</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-10">
          <Sidebar
            selectedCategory={filters.category}
            onSelectCategory={(category) => setFilters((prev) => ({ ...prev, category }))}
            stats={stats}
          />

          <main className="flex-1 min-w-0 space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {activeListTitle}
              </h1>
              <p className="text-sm text-slate-600 font-mono tabular-nums">
                {stats.active} active <span aria-hidden="true">·</span> {stats.completed} completed
              </p>
            </div>

            <TaskComposer
              inputRef={composerInputRef}
              defaultCategory={filters.category === 'all' ? 'general' : filters.category}
              onAddTask={handleAddTask}
            />

            <section aria-label="Task controls and list" className="space-y-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div
                  role="tablist"
                  aria-label="Filter by completion status"
                  className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start"
                >
                  {STATUS_TABS.map((tab) => {
                    const isActive = filters.status === tab.value;
                    const tabCount =
                      tab.value === 'all'
                        ? stats.total
                        : tab.value === 'active'
                          ? stats.active
                          : stats.completed;

                    return (
                      <button
                        key={tab.value}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setFilters((prev) => ({ ...prev, status: tab.value }))}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-md text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 ${
                          isActive
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span className="font-mono tabular-nums text-slate-500">{tabCount}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 flex-1 md:max-w-md justify-end">
                  <div className="relative flex-1 min-w-0">
                    <Search
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <label htmlFor="task-search" className="sr-only">
                      Search tasks
                    </label>
                    <input
                      id="task-search"
                      type="search"
                      value={filters.searchQuery}
                      onChange={(e) =>
                        setFilters((prev) => ({ ...prev, searchQuery: e.target.value }))
                      }
                      placeholder="Search tasks..."
                      className="w-full h-10 pl-9 pr-8 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                    />
                    {filters.searchQuery && (
                      <button
                        type="button"
                        onClick={() => setFilters((prev) => ({ ...prev, searchQuery: '' }))}
                        aria-label="Clear search"
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 inline-flex items-center justify-center rounded text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center shrink-0">
                    <label htmlFor="task-sort" className="sr-only">
                      Sort tasks
                    </label>
                    <select
                      id="task-sort"
                      value={filters.sortBy}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          sortBy: e.target.value as TaskSortOption,
                        }))
                      }
                      className="h-10 px-2.5 sm:px-3 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-700 focus:outline-none focus:border-blue-600 cursor-pointer"
                    >
                      <option value="newest">Sort: Newest</option>
                      <option value="priority">Sort: Priority</option>
                      <option value="dueDate">Sort: Due date</option>
                      <option value="alphabetical">Sort: A–Z</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                {visibleTasks.length === 0 ? (
                  <EmptyState
                    hasAnyTasks={tasks.length > 0}
                    onCreateFocus={focusComposer}
                    onResetFilters={handleResetFilters}
                  />
                ) : (
                  <ul aria-label="Task list" data-testid="task-list" className="divide-y divide-slate-200">
                    {visibleTasks.map((task) => (
                      <TaskRow
                        key={task.id}
                        task={task}
                        onToggle={handleToggleTask}
                        onUpdate={handleUpdateTask}
                        onDelete={handleDeleteTask}
                      />
                    ))}
                  </ul>
                )}

                {tasks.length > 0 && (
                  <div className="px-4 py-3 sm:px-5 bg-slate-50/70 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                    <span className="font-mono tabular-nums">
                      Showing {visibleTasks.length} of {tasks.length} tasks
                    </span>

                    {stats.completed > 0 && (
                      <button
                        type="button"
                        onClick={handleClearCompleted}
                        className="font-medium text-slate-700 hover:text-red-600 transition-colors whitespace-nowrap shrink-0 py-1 px-2 -mr-2 rounded cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
                      >
                        Clear completed ({stats.completed})
                      </button>
                    )}
                  </div>
                )}
              </div>
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}
