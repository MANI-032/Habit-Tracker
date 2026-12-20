import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { HABIT_COLORS } from '../constants/colors';
import type { FrequencyType, Habit, HabitColor } from '../types';

interface HabitEditModalProps {
  habit: Habit | null;
  onClose: () => void;
  onSave: (
    id: string,
    patch: { name: string; frequency: FrequencyType; weeklyTarget: number; color: HabitColor }
  ) => void;
}

export function HabitEditModal({ habit, onClose, onSave }: HabitEditModalProps) {
  const [name, setName] = useState('');
  const [frequency, setFrequency] = useState<FrequencyType>('daily');
  const [weeklyTarget, setWeeklyTarget] = useState(4);
  const [color, setColor] = useState<HabitColor>('emerald');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (habit) {
      setName(habit.name);
      setFrequency(habit.frequency);
      setWeeklyTarget(habit.weeklyTarget);
      setColor(habit.color);
      setError(null);
    }
  }, [habit]);

  useEffect(() => {
    if (!habit) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [habit, onClose]);

  if (!habit) return null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Habit name cannot be empty.');
      return;
    }
    onSave(habit.id, {
      name: trimmed,
      frequency,
      weeklyTarget: frequency === 'daily' ? 7 : weeklyTarget,
      color,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-habit-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between pb-4">
          <h2
            id="edit-habit-title"
            className="text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            Edit Habit
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="edit-habit-name"
              className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Habit name
            </label>
            <input
              id="edit-habit-name"
              type="text"
              autoFocus
              maxLength={80}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Frequency
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-950">
                <button
                  type="button"
                  onClick={() => setFrequency('daily')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    frequency === 'daily'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                  }`}
                >
                  Daily
                </button>
                <button
                  type="button"
                  onClick={() => setFrequency('weekly')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    frequency === 'weekly'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                  }`}
                >
                  Weekly target
                </button>
              </div>

              {frequency === 'weekly' && (
                <select
                  aria-label="Weekly target days"
                  value={weeklyTarget}
                  onChange={(e) => setWeeklyTarget(Number(e.target.value))}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                    <option key={n} value={n}>
                      {n}× per week
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Color tag
            </span>
            <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Color tag">
              {HABIT_COLORS.map((c) => {
                const selected = color === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={c.label}
                    onClick={() => setColor(c.id)}
                    className={`h-6 w-6 rounded-full transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
                      c.swatch
                    } ${
                      selected
                        ? 'scale-110 ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3.5 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
