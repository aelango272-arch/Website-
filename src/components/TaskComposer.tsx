import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import {
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  TaskCategory,
  TaskDraft,
  TaskPriority,
} from '../types/todo';

interface TaskComposerProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  defaultCategory: TaskCategory;
  onAddTask: (draft: TaskDraft) => { error?: string };
}

export function TaskComposer({ inputRef, defaultCategory, onAddTask }: TaskComposerProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TaskCategory>(defaultCategory);
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Sync composer category when user switches list filter if composer is untouched
  React.useEffect(() => {
    setCategory(defaultCategory);
  }, [defaultCategory]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = onAddTask({ title, category, priority, dueDate });
    if (result.error) {
      setError(result.error);
      inputRef.current?.focus();
      return;
    }
    setTitle('');
    setDueDate('');
    setError(null);
  };

  return (
    <section
      aria-label="Add a new task"
      className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label htmlFor="new-task-title" className="sr-only">
              Task title
            </label>
            <input
              ref={inputRef}
              id="new-task-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Add a task (e.g., Prepare sprint review notes)..."
              maxLength={200}
              aria-invalid={error ? 'true' : 'false'}
              aria-describedby={error ? 'new-task-error' : undefined}
              className={`w-full h-11 px-3.5 rounded-lg border text-sm sm:text-base text-slate-900 placeholder:text-slate-400 bg-slate-50/60 focus:bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600/20 ${
                error
                  ? 'border-red-500 focus:border-red-600'
                  : 'border-slate-200 focus:border-blue-600'
              }`}
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Add Task</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <div className="flex items-center gap-2">
            <label htmlFor="new-task-category" className="text-xs font-medium text-slate-600">
              List
            </label>
            <select
              id="new-task-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as TaskCategory)}
              className="h-9 px-2.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-600"
            >
              {(Object.keys(CATEGORY_LABELS) as TaskCategory[]).map((key) => (
                <option key={key} value={key}>
                  {CATEGORY_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="new-task-priority" className="text-xs font-medium text-slate-600">
              Priority
            </label>
            <select
              id="new-task-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="h-9 px-2.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-600"
            >
              {(Object.keys(PRIORITY_LABELS) as TaskPriority[]).map((key) => (
                <option key={key} value={key}>
                  {PRIORITY_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="new-task-due" className="text-xs font-medium text-slate-600">
              Due
            </label>
            <input
              id="new-task-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="h-9 px-2.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        {error && (
          <p id="new-task-error" role="alert" className="text-xs font-medium text-red-600 pt-0.5">
            {error}
          </p>
        )}
      </form>
    </section>
  );
}
