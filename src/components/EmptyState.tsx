import { CheckSquare } from 'lucide-react';

interface EmptyStateProps {
  hasAnyTasks: boolean;
  onCreateFocus: () => void;
  onResetFilters: () => void;
}

export function EmptyState({ hasAnyTasks, onCreateFocus, onResetFilters }: EmptyStateProps) {
  if (!hasAnyTasks) {
    return (
      <div className="px-6 py-14 text-center">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
          <CheckSquare className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="text-base font-semibold text-slate-900">No tasks yet</h3>
        <p className="mt-1 text-sm text-slate-600 max-w-sm mx-auto">
          Add your first task above to start organizing your day. Tasks are saved automatically in
          your browser.
        </p>
        <button
          type="button"
          onClick={onCreateFocus}
          className="mt-5 inline-flex items-center justify-center h-10 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Add First Task
        </button>
      </div>
    );
  }

  return (
    <div className="px-6 py-12 text-center">
      <h3 className="text-base font-semibold text-slate-900">No matching tasks</h3>
      <p className="mt-1 text-sm text-slate-600 max-w-sm mx-auto">
        No tasks match your current list, status, or search filter.
      </p>
      <button
        type="button"
        onClick={onResetFilters}
        className="mt-4 inline-flex items-center justify-center h-10 px-4 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        Reset filters
      </button>
    </div>
  );
}
