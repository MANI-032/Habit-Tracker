import { useState, type FormEvent } from 'react';
import { Plus, X } from 'lucide-react';
import { HABIT_COLORS } from '../constants/colors';
import type { FrequencyType, HabitColor, NewHabitInput } from '../types';

interface AddHabitBarProps {
  onAdd: (input: NewHabitInput) => void;
}

export function AddHabitBar({ onAdd }: AddHabitBarProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [frequency, setFrequency] = useState<FrequencyType>('daily');
  const [weeklyTarget, setWeeklyTarget] = useState(4);
  const [color, setColor] = useState<HabitColor>('emerald');
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setName('');
    setFrequency('daily');
    setWeeklyTarget(4);
    setColor('emerald');
    setError(null);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter a habit name.');
      return;
    }
    onAdd({
      name: trimmed,
      frequency,
      weeklyTarget: frequency === 'daily' ? 7 : weeklyTarget,
      color,
    });
    resetForm();
    setOpen(false);
  };

  if (!open) {
    return (
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Habit</span>
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900"
      aria-label="Add new habit"
    >
      <div className="flex items-center justify-between gap-2 pb-3">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          New Habit
        </h2>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setOpen(false);
          }}
          aria-label="Close add habit form"
          className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
        <div className="md:col-span-5">
          <label
            htmlFor="new-habit-name"
            className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            Name
          </label>
          <input
            id="new-habit-name"
            type="text"
            autoFocus
            maxLength={80}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g., Drink 2L water, Journal 10 min"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>

        <div className="md:col-span-4">
          <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Frequency
          </span>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-950">
              <button
                type="button"
                onClick={() => setFrequency('daily')}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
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
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  frequency === 'weekly'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                Weekly
              </button>
            </div>

            {frequency === 'weekly' && (
              <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                <select
                  aria-label="Weekly target days"
                  value={weeklyTarget}
                  onChange={(e) => setWeeklyTarget(Number(e.target.value))}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                    <option key={n} value={n}>
                      {n}× / week
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        </div>

        <div className="md:col-span-3">
          <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Color tag
          </span>
          <div className="flex flex-wrap items-center gap-1.5 py-1" role="radiogroup" aria-label="Color tag">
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
                  className={`h-5 w-5 rounded-full transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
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
      </div>

      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}

      <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
        <button
          type="button"
          onClick={() => {
            resetForm();
            setOpen(false);
          }}
          className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
        >
          Create Habit
        </button>
      </div>
    </form>
  );
}
