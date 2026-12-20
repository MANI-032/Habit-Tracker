import {
  Archive,
  ArrowDown,
  ArrowUp,
  Check,
  Flame,
  Pencil,
  Trash2,
} from 'lucide-react';
import { HABIT_COLOR_MAP } from '../constants/colors';
import type { DateKey, Habit } from '../types';
import {
  formatDisplayDate,
  formatStreakShort,
  getCurrentWeekProgress,
  getHabitStreak,
} from '../utils/dates';

interface TodayViewProps {
  habits: Habit[];
  todayKey: DateKey;
  onToggle: (habitId: string, dateKey: DateKey) => void;
  onEdit: (habit: Habit) => void;
  onArchive: (habitId: string) => void;
  onDelete: (habit: Habit) => void;
  onReorder: (habitId: string, direction: 'up' | 'down') => void;
}

export function TodayView({
  habits,
  todayKey,
  onToggle,
  onEdit,
  onArchive,
  onDelete,
  onReorder,
}: TodayViewProps) {
  if (habits.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900/50">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          No active habits yet
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Click <span className="font-medium">Add Habit</span> above to create your first daily or weekly target.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Today · {formatDisplayDate(todayKey)}
        </h2>
        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {habits.filter((h) => Boolean(h.completions[todayKey])).length}/{habits.length} done
        </span>
      </div>

      <ul className="space-y-2" aria-label="Today's habits">
        {habits.map((habit, index) => {
          const checked = Boolean(habit.completions[todayKey]);
          const color = HABIT_COLOR_MAP[habit.color];
          const streak = getHabitStreak(habit.completions, habit.frequency, habit.weeklyTarget, todayKey);
          const weekProgress = getCurrentWeekProgress(habit, todayKey);

          return (
            <li
              key={habit.id}
              className={`group flex items-center justify-between gap-3 rounded-xl border bg-white px-4 py-3.5 shadow-soft transition-colors dark:bg-slate-900/90 ${
                checked
                  ? 'border-slate-200/90 dark:border-slate-800'
                  : 'border-slate-200/90 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  aria-label={`Mark ${habit.name} as ${checked ? 'incomplete' : 'complete'} for today`}
                  onClick={() => onToggle(habit.id, todayKey)}
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
                    color.cellRing
                  } ${
                    checked
                      ? color.cellChecked
                      : 'border-slate-300 bg-white text-transparent hover:border-slate-400 dark:border-slate-600 dark:bg-slate-950 dark:hover:border-slate-500'
                  }`}
                >
                  <Check className="h-4 w-4 stroke-[2.75]" aria-hidden="true" />
                </button>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`truncate text-sm font-medium transition-colors ${
                        checked
                          ? 'text-slate-500 line-through dark:text-slate-400'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {habit.name}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${color.badge}`}
                    >
                      {habit.frequency === 'daily'
                        ? 'Daily'
                        : `${habit.weeklyTarget}×/wk`}
                    </span>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Flame
                        className={`h-3 w-3 ${
                          streak.current > 0
                            ? 'text-amber-500'
                            : 'text-slate-400 dark:text-slate-600'
                        }`}
                        aria-hidden="true"
                      />
                      <span>
                        {formatStreakShort(streak.current, streak.unit)} streak
                      </span>
                    </span>
                    <span className="text-slate-300 dark:text-slate-700">•</span>
                    <span>Best {formatStreakShort(streak.best, streak.unit)}</span>
                    <span className="text-slate-300 dark:text-slate-700">•</span>
                    <span>
                      This week: {weekProgress.done}/{weekProgress.target}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => onReorder(habit.id, 'up')}
                  disabled={index === 0}
                  aria-label={`Move ${habit.name} up`}
                  title="Move up"
                  className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:opacity-30 disabled:hover:bg-transparent dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onReorder(habit.id, 'down')}
                  disabled={index === habits.length - 1}
                  aria-label={`Move ${habit.name} down`}
                  title="Move down"
                  className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:opacity-30 disabled:hover:bg-transparent dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(habit)}
                  aria-label={`Edit ${habit.name}`}
                  title="Edit habit"
                  className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onArchive(habit.id)}
                  aria-label={`Archive ${habit.name}`}
                  title="Archive habit"
                  className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(habit)}
                  aria-label={`Delete ${habit.name}`}
                  title="Delete habit"
                  className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
