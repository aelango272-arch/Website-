import React, { useEffect, useRef, useState } from 'react';
import { Check, Pencil, Trash2, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  Task,
  TaskCategory,
  TaskPriority,
} from '../types/todo';
import { formatDueDate } from '../utils/taskLogic';

interface TaskRowProps {
  task: Task;
  onToggle: (id: string) => void;
  onUpdate: (
    id: string,
    updates: { title: string; category: TaskCategory; priority: TaskPriority; dueDate: string }
  ) => { error?: string };
  onDelete: (id: string) => void;
}

export function TaskRow({ task, onToggle, onUpdate, onDelete }: TaskRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editCategory, setEditCategory] = useState<TaskCategory>(task.category);
  const [editPriority, setEditPriority] = useState<TaskPriority>(task.priority);
  const [editDueDate, setEditDueDate] = useState(task.dueDate);
  const [editError, setEditError] = useState<string | null>(null);
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      editInputRef.current?.focus();
      editInputRef.current?.select();
    }
  }, [isEditing]);

  const startEditing = () => {
    setEditTitle(task.title);
    setEditCategory(task.category);
    setEditPriority(task.priority);
    setEditDueDate(task.dueDate);
    setEditError(null);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setEditError(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onUpdate(task.id, {
      title: editTitle,
      category: editCategory,
      priority: editPriority,
      dueDate: editDueDate,
    });
    if (res.error) {
      setEditError(res.error);
      editInputRef.current?.focus();
      return;
    }
    setIsEditing(false);
    setEditError(null);
  };

  const dueInfo = formatDueDate(task.dueDate, task.completed);

  const priorityTextColor =
    task.completed
      ? 'text-slate-400'
      : task.priority === 'high'
        ? 'text-red-600 font-medium'
        : task.priority === 'medium'
          ? 'text-amber-700'
          : 'text-slate-500';

  if (isEditing) {
    return (
      <li className="p-4 sm:px-5 bg-slate-50/70">
        <form onSubmit={handleSave} noValidate className="space-y-3">
          <div>
            <label htmlFor={`edit-title-${task.id}`} className="sr-only">
              Edit task title
            </label>
            <input
              ref={editInputRef}
              id={`edit-title-${task.id}`}
              type="text"
              value={editTitle}
              onChange={(e) => {
                setEditTitle(e.target.value);
                if (editError) setEditError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault();
                  cancelEditing();
                }
              }}
              maxLength={200}
              aria-invalid={editError ? 'true' : 'false'}
              className={`w-full h-10 px-3 rounded-lg border bg-white text-sm sm:text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 ${
                editError ? 'border-red-500' : 'border-slate-300 focus:border-blue-600'
              }`}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <label htmlFor={`edit-category-${task.id}`} className="text-xs text-slate-600">
                  List
                </label>
                <select
                  id={`edit-category-${task.id}`}
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value as TaskCategory)}
                  className="h-9 px-2 rounded-md border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:border-blue-600"
                >
                  {(Object.keys(CATEGORY_LABELS) as TaskCategory[]).map((key) => (
                    <option key={key} value={key}>
                      {CATEGORY_LABELS[key]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <label htmlFor={`edit-priority-${task.id}`} className="text-xs text-slate-600">
                  Priority
                </label>
                <select
                  id={`edit-priority-${task.id}`}
                  value={editPriority}
                  onChange={(e) => setEditPriority(e.target.value as TaskPriority)}
                  className="h-9 px-2 rounded-md border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:border-blue-600"
                >
                  {(Object.keys(PRIORITY_LABELS) as TaskPriority[]).map((key) => (
                    <option key={key} value={key}>
                      {PRIORITY_LABELS[key]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <label htmlFor={`edit-due-${task.id}`} className="text-xs text-slate-600">
                  Due
                </label>
                <input
                  id={`edit-due-${task.id}`}
                  type="date"
                  value={editDueDate}
                  onChange={(e) => setEditDueDate(e.target.value)}
                  className="h-9 px-2 rounded-md border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={cancelEditing}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Cancel</span>
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Save</span>
              </button>
            </div>
          </div>

          {editError && (
            <p role="alert" className="text-xs font-medium text-red-600">
              {editError}
            </p>
          )}
        </form>
      </li>
    );
  }

  return (
    <li className="group flex items-start sm:items-center justify-between gap-3 px-4 py-3.5 sm:px-5 hover:bg-slate-50/80 transition-colors duration-150">
      <div className="flex items-start gap-3.5 min-w-0 flex-1">
        <div className="flex items-center justify-center w-10 h-10 -ml-2 -my-1.5 shrink-0">
          <input
            id={`task-check-${task.id}`}
            type="checkbox"
            checked={task.completed}
            onChange={() => onToggle(task.id)}
            aria-label={`Mark "${task.title}" as ${task.completed ? 'active' : 'completed'}`}
            className="w-5 h-5 rounded border-slate-300 text-blue-600 accent-blue-600 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          />
        </div>

        <div className="min-w-0 flex-1 pt-0.5 sm:pt-0">
          <label
            htmlFor={`task-check-${task.id}`}
            onDoubleClick={(e) => {
              e.preventDefault();
              startEditing();
            }}
            className={`block text-sm sm:text-[15px] leading-snug break-words cursor-pointer transition-colors duration-150 ${
              task.completed ? 'line-through text-slate-400' : 'font-medium text-slate-900'
            }`}
          >
            {task.title}
          </label>

          <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500">
            <span className="whitespace-nowrap">{CATEGORY_LABELS[task.category]}</span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span aria-hidden="true">·</span>
              <span className={priorityTextColor}>{PRIORITY_LABELS[task.priority]} priority</span>
            </span>
            {dueInfo && (
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span aria-hidden="true">·</span>
                <span
                  className={`font-mono tabular-nums ${
                    task.completed
                      ? 'text-slate-400'
                      : dueInfo.isOverdue
                        ? 'text-red-600 font-medium'
                        : dueInfo.isToday
                          ? 'text-blue-600 font-medium'
                          : 'text-slate-500'
                  }`}
                >
                  {dueInfo.label}
                </span>
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={startEditing}
          aria-label={`Edit "${task.title}"`}
          title="Edit task"
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
        >
          <Pencil className="w-4 h-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onDelete(task.id)}
          aria-label={`Delete "${task.title}"`}
          title="Delete task"
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}
