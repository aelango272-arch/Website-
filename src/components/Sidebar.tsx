import { CATEGORY_LABELS, TaskCategory, TaskStats } from '../types/todo';

interface SidebarProps {
  selectedCategory: TaskCategory | 'all';
  onSelectCategory: (category: TaskCategory | 'all') => void;
  stats: TaskStats;
}

const CATEGORIES: Array<TaskCategory | 'all'> = ['all', 'general', 'work', 'personal', 'errands'];

export function Sidebar({ selectedCategory, onSelectCategory, stats }: SidebarProps) {
  return (
    <aside aria-label="Task lists" className="w-full lg:w-64 shrink-0">
      <div className="lg:sticky lg:top-6">
        <h2 className="px-3 mb-2 text-xs font-semibold tracking-normal text-slate-500">
          Lists
        </h2>
        <nav className="flex flex-wrap lg:flex-col gap-1.5 lg:gap-1 pb-1 lg:pb-0">
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            const label = category === 'all' ? 'All Tasks' : CATEGORY_LABELS[category];
            const count = category === 'all' ? stats.total : stats.byCategory[category];

            return (
              <button
                key={category}
                type="button"
                onClick={() => onSelectCategory(category)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center justify-between gap-2.5 px-3 py-2 min-h-[40px] rounded-lg text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 lg:w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 bg-white border border-slate-200 lg:border-transparent lg:bg-transparent hover:bg-slate-200/70 hover:text-slate-900'
                }`}
              >
                <span>{label}</span>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    isActive ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block mt-8 pt-6 border-t border-slate-200 px-3 space-y-3">
          <h2 className="text-xs font-semibold tracking-normal text-slate-500">
            Overview
          </h2>
          <dl className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-slate-600">Active</dt>
              <dd className="font-mono font-medium tabular-nums text-slate-900">{stats.active}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-600">Completed</dt>
              <dd className="font-mono font-medium tabular-nums text-slate-900">
                {stats.completed}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-600">Completion rate</dt>
              <dd className="font-mono font-medium tabular-nums text-slate-900">
                {stats.total === 0 ? '0%' : `${Math.round((stats.completed / stats.total) * 100)}%`}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </aside>
  );
}
