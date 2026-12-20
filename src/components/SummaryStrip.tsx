import { Flame, Layers, TrendingUp } from 'lucide-react';
import type { DateKey, Habit } from '../types';
import {
  formatStreakLong,
  get7DayWindow,
  getHabitStreak,
  getOverallCompletionPercent,
} from '../utils/dates';

interface SummaryStripProps {
  habits: Habit[];
  todayKey: DateKey;
}

export function SummaryStrip({ habits, todayKey }: SummaryStripProps) {
  const activeCount = habits.length;
  const completedTodayCount = habits.filter((h) => Boolean(h.completions[todayKey])).length;

  const sevenDayWindow = get7DayWindow(todayKey);
  const completion7d = getOverallCompletionPercent(habits, sevenDayWindow);

  // Compute current best streak across active habits (preferring daily day streaks if both tie/exist,
  // while cleanly displaying weekly streaks when a weekly habit leads or only weekly habits exist).
  let bestStreakValue = 0;
  let bestStreakUnit: 'day' | 'week' = 'day';
  let bestStreakHabitName = '';

  const dailyStreaks = habits
    .filter((h) => h.frequency === 'daily' || h.weeklyTarget === 7)
    .map((h) => ({ name: h.name, streak: getHabitStreak(h.completions, h.frequency, h.weeklyTarget, todayKey) }));

  const weeklyStreaks = habits
    .filter((h) => h.frequency === 'weekly' && h.weeklyTarget < 7)
    .map((h) => ({ name: h.name, streak: getHabitStreak(h.completions, h.frequency, h.weeklyTarget, todayKey) }));

  const topDaily = dailyStreaks.reduce<{ name: string; value: number } | null>(
    (acc, item) => (!acc || item.streak.current > acc.value ? { name: item.name, value: item.streak.current } : acc),
    null
  );
  const topWeekly = weeklyStreaks.reduce<{ name: string; value: number } | null>(
    (acc, item) => (!acc || item.streak.current > acc.value ? { name: item.name, value: item.streak.current } : acc),
    null
  );

  if (topDaily && topDaily.value > 0) {
    bestStreakValue = topDaily.value;
    bestStreakUnit = 'day';
    bestStreakHabitName = topDaily.name;
  } else if (topWeekly && topWeekly.value > 0) {
    bestStreakValue = topWeekly.value;
    bestStreakUnit = 'week';
    bestStreakHabitName = topWeekly.name;
  }

  return (
    <section
      aria-label="Habit summary"
      className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4"
    >
      {/* Active Habits */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Active Habits
          </span>
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2 text-2xl font-semibold tabular-nums tracking-tight text-slate-900 dark:text-slate-100">
          {activeCount}
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {activeCount === 0
            ? 'Add your first habit below'
            : `${completedTodayCount} of ${activeCount} completed today`}
        </p>
      </div>

      {/* Current Best Streak */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Current Best Streak
          </span>
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2 text-2xl font-semibold tabular-nums tracking-tight text-slate-900 dark:text-slate-100">
          {bestStreakValue > 0 ? formatStreakLong(bestStreakValue, bestStreakUnit) : '0 days'}
        </p>
        <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
          {bestStreakHabitName
            ? bestStreakHabitName
            : 'Complete a habit to start a streak'}
        </p>
      </div>

      {/* 7-Day Completion % */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            7-Day Completion
          </span>
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <p className="text-2xl font-semibold tabular-nums tracking-tight text-slate-900 dark:text-slate-100">
            {completion7d}%
          </p>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${completion7d}%` }}
            role="progressbar"
            aria-valuenow={completion7d}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="7-day completion percentage"
          />
        </div>
      </div>
    </section>
  );
}
