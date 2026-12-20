import { useState } from 'react';
import {
  Archive,
  ArrowDown,
  ArrowUp,
  Check,
  Flame,
  GripVertical,
  Pencil,
  Trash2,
} from 'lucide-react';
import { HABIT_COLOR_MAP } from '../constants/colors';
import type { DateKey, Habit } from '../types';
import {
  formatDisplayDate,
  formatStreakShort,
  getDayOfMonth,
  getHabitCompletionStats,
  getHabitStreak,
  getShortMonthDay,
  getShortWeekday,
  getWeekdayInitial,
  isWeekend,
} from '../utils/dates';

interface HabitMatrixProps {
  habits: Habit[];
  dateKeys: DateKey[];
  todayKey: DateKey;
  mode: '7d' | '30d';
  onToggle: (habitId: string, dateKey: DateKey) => void;
  onEdit: (habit: Habit) => void;
  onArchive: (habitId: string) => void;
  onDelete: (habit: Habit) => void;
  onReorder: (habitId: string, direction: 'up' | 'down') => void;
  onMoveHabit: (sourceId: string, targetId: string) => void;
}

export function HabitMatrix({
  habits,
  dateKeys,
  todayKey,
  mode,
  onToggle,
  onEdit,
  onArchive,
  onDelete,
  onReorder,
  onMoveHabit,
}: HabitMatrixProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  if (habits.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900/50">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          No habits to display
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Add a habit above or restore one from the archive to start tracking your streaks.
        </p>
      </div>
    );
  }

  const isCompact = mode === '30d';

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5 dark:border-slate-800">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {mode === '7d' ? 'Last 7 Days' : 'Last 30 Days'}
        </span>
        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {getShortMonthDay(dateKeys[0])} – {getShortMonthDay(dateKeys[dateKeys.length - 1])}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/50">
              <th
                scope="col"
                className="sticky left-0 z-10 min-w-[200px] max-w-[260px] border-r border-slate-100 bg-slate-50/95 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95 dark:text-slate-400"
              >
                Habit
              </th>

              {dateKeys.map((dateKey) => {
                const isToday = dateKey === todayKey;
                const weekend = isWeekend(dateKey);
                return (
                  <th
                    key={dateKey}
                    scope="col"
                    title={formatDisplayDate(dateKey)}
                    className={`px-1 py-2 text-center font-medium tabular-nums ${
                      isCompact ? 'min-w-[28px]' : 'min-w-[46px]'
                    } ${
                      isToday
                        ? 'bg-emerald-50/80 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                        : weekend
                        ? 'text-slate-400 dark:text-slate-500'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <div className="flex flex-col items-center leading-tight">
                      <span className={isCompact ? 'text-[9px]' : 'text-[10px] uppercase'}>
                        {isCompact ? getWeekdayInitial(dateKey) : getShortWeekday(dateKey)}
                      </span>
                      <span
                        className={`mt-0.5 font-semibold ${
                          isCompact ? 'text-[10px]' : 'text-xs'
                        } ${
                          isToday
                            ? 'inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white'
                            : ''
                        }`}
                      >
                        {getDayOfMonth(dateKey)}
                      </span>
                    </div>
                  </th>
                );
              })}

              <th
                scope="col"
                className="min-w-[84px] border-l border-slate-100 px-3 py-2.5 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400"
              >
                Streak
              </th>

              <th
                scope="col"
                className="min-w-[92px] px-3 py-2.5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                {mode === '7d' ? '7D %' : '30D %'}
              </th>

              <th
                scope="col"
                className="min-w-[100px] px-3 py-2.5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {habits.map((habit, index) => {
              const color = HABIT_COLOR_MAP[habit.color];
              const streak = getHabitStreak(
                habit.completions,
                habit.frequency,
                habit.weeklyTarget,
                todayKey
              );
              const stats = getHabitCompletionStats(habit, dateKeys);
              const isDragging = draggingId === habit.id;
              const isDragOver = dragOverId === habit.id && draggingId !== habit.id;

              return (
                <tr
                  key={habit.id}
                  draggable
                  onDragStart={(e) => {
                    setDraggingId(habit.id);
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', habit.id);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                    if (dragOverId !== habit.id) setDragOverId(habit.id);
                  }}
                  onDragLeave={() => {
                    if (dragOverId === habit.id) setDragOverId(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const sourceId = e.dataTransfer.getData('text/plain') || draggingId;
                    if (sourceId && sourceId !== habit.id) {
                      onMoveHabit(sourceId, habit.id);
                    }
                    setDraggingId(null);
                    setDragOverId(null);
                  }}
                  onDragEnd={() => {
                    setDraggingId(null);
                    setDragOverId(null);
                  }}
                  className={`group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/30 ${
                    isDragging ? 'opacity-50' : ''
                  } ${
                    isDragOver ? 'outline outline-2 -outline-offset-2 outline-emerald-500/60' : ''
                  }`}
                >
                  {/* Sticky Habit Label */}
                  <td className="sticky left-0 z-10 border-r border-slate-100 bg-white px-3 py-3 group-hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:group-hover:bg-slate-800">
                    <div className="flex items-center gap-2">
                      <span
                        className="cursor-grab text-slate-300 transition-colors hover:text-slate-500 active:cursor-grabbing dark:text-slate-700 dark:hover:text-slate-400"
                        title="Drag to reorder"
                        aria-hidden="true"
                      >
                        <GripVertical className="h-4 w-4" />
                      </span>
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${color.dot}`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => onEdit(habit)}
                          title={`Click to rename or edit ${habit.name}`}
                          className="block max-w-full truncate text-left text-sm font-medium text-slate-900 transition-colors hover:text-emerald-600 focus:outline-none focus-visible:underline dark:text-slate-100 dark:hover:text-emerald-400"
                        >
                          {habit.name}
                        </button>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          {habit.frequency === 'daily'
                            ? 'Daily'
                            : `${habit.weeklyTarget}× / week`}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Completion Cells */}
                  {dateKeys.map((dateKey) => {
                    const checked = Boolean(habit.completions[dateKey]);
                    const isToday = dateKey === todayKey;
                    return (
                      <td
                        key={dateKey}
                        className={`px-0.5 py-2.5 text-center ${
                          isToday ? 'bg-emerald-50/45 dark:bg-emerald-500/5' : ''
                        }`}
                      >
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={checked}
                          aria-label={`${habit.name} on ${formatDisplayDate(dateKey)}: ${
                            checked ? 'completed' : 'not completed'
                          }`}
                          title={`${habit.name} · ${formatDisplayDate(dateKey)}`}
                          onClick={() => onToggle(habit.id, dateKey)}
                          className={`mx-auto flex items-center justify-center border transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 dark:focus-visible:ring-offset-slate-900 ${
                            color.cellRing
                          } ${
                            isCompact
                              ? 'h-5 w-5 rounded-[5px]'
                              : 'h-7 w-7 rounded-lg'
                          } ${
                            checked
                              ? color.cellChecked
                              : isToday
                              ? 'border-emerald-300 bg-white text-transparent hover:border-emerald-400 dark:border-emerald-700/70 dark:bg-slate-950 dark:hover:border-emerald-500'
                              : 'border-slate-200 bg-slate-50/70 text-transparent hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700/80 dark:bg-slate-950/70 dark:hover:border-slate-600'
                          }`}
                        >
                          <Check
                            className={
                              isCompact
                                ? 'h-3 w-3 stroke-[3]'
                                : 'h-4 w-4 stroke-[2.75]'
                            }
                            aria-hidden="true"
                          />
                        </button>
                      </td>
                    );
                  })}

                  {/* Streak */}
                  <td className="border-l border-slate-100 px-3 py-2.5 text-center tabular-nums dark:border-slate-800">
                    <div className="inline-flex items-center justify-center gap-1 text-xs font-semibold text-slate-800 dark:text-slate-100">
                      <Flame
                        className={`h-3.5 w-3.5 ${
                          streak.current > 0
                            ? 'text-amber-500'
                            : 'text-slate-300 dark:text-slate-700'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{formatStreakShort(streak.current, streak.unit)}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 dark:text-slate-500">
                      best {formatStreakShort(streak.best, streak.unit)}
                    </div>
                  </td>

                  {/* Completion % */}
                  <td className="px-3 py-2.5 text-right tabular-nums">
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                      {stats.percent}%
                    </div>
                    <div className="mt-1 flex items-center justify-end gap-1.5">
                      <span className="text-[10px] text-slate-400 dark:text-slate-500">
                        {stats.completed}/{stats.target}
                      </span>
                      <div className="h-1 w-10 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${color.bar}`}
                          style={{ width: `${stats.percent}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  {/* Row Actions */}
                  <td className="px-2 py-2.5 text-right">
                    <div className="inline-flex items-center justify-end gap-0.5">
                      <button
                        type="button"
                        onClick={() => onReorder(habit.id, 'up')}
                        disabled={index === 0}
                        aria-label={`Move ${habit.name} up`}
                        title="Move up"
                        className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:opacity-25 disabled:hover:bg-transparent dark:hover:bg-slate-800 dark:hover:text-slate-200"
                      >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onReorder(habit.id, 'down')}
                        disabled={index === habits.length - 1}
                        aria-label={`Move ${habit.name} down`}
                        title="Move down"
                        className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:opacity-25 disabled:hover:bg-transparent dark:hover:bg-slate-800 dark:hover:text-slate-200"
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(habit)}
                        aria-label={`Edit ${habit.name}`}
                        title="Edit habit"
                        className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onArchive(habit.id)}
                        aria-label={`Archive ${habit.name}`}
                        title="Archive habit"
                        className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                      >
                        <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(habit)}
                        aria-label={`Delete ${habit.name}`}
                        title="Delete habit"
                        className="rounded p-1 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
