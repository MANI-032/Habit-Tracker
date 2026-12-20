import { useState } from 'react';
import { ArchiveRestore, ChevronDown, ChevronRight, Trash2 } from 'lucide-react';
import { HABIT_COLOR_MAP } from '../constants/colors';
import type { Habit } from '../types';

interface ArchivedSectionProps {
  habits: Habit[];
  onRestore: (id: string) => void;
  onDelete: (habit: Habit) => void;
}

export function ArchivedSection({ habits, onRestore, onDelete }: ArchivedSectionProps) {
  const [expanded, setExpanded] = useState(false);

  if (habits.length === 0) return null;

  return (
    <section className="pt-2">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-200/60 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
      >
        {expanded ? (
          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span>Archived Habits ({habits.length})</span>
      </button>

      {expanded && (
        <ul className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/70">
          {habits.map((habit) => {
            const color = HABIT_COLOR_MAP[habit.color];
            const totalLogs = Object.keys(habit.completions).length;
            return (
              <li
                key={habit.id}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full opacity-60 ${color.dot}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-600 dark:text-slate-300">
                      {habit.name}
                    </p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
                      {habit.frequency === 'daily' ? 'Daily' : `${habit.weeklyTarget}×/wk`} ·{' '}
                      {totalLogs} logged {totalLogs === 1 ? 'day' : 'days'}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onRestore(habit.id)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <ArchiveRestore className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Restore</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(habit)}
                    aria-label={`Delete ${habit.name}`}
                    className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
