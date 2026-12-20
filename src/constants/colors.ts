import type { HabitColor } from '../types';

export interface HabitColorMeta {
  id: HabitColor;
  label: string;
  dot: string;
  cellChecked: string;
  cellRing: string;
  swatch: string;
  badge: string;
  bar: string;
}

export const HABIT_COLORS: HabitColorMeta[] = [
  {
    id: 'emerald',
    label: 'Emerald',
    dot: 'bg-emerald-500',
    cellChecked:
      'bg-emerald-500 border-emerald-500 text-white hover:bg-emerald-600 dark:bg-emerald-500 dark:border-emerald-400 dark:hover:bg-emerald-400',
    cellRing: 'focus-visible:ring-emerald-500',
    swatch: 'bg-emerald-500',
    badge:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20',
    bar: 'bg-emerald-500',
  },
  {
    id: 'blue',
    label: 'Blue',
    dot: 'bg-blue-500',
    cellChecked:
      'bg-blue-500 border-blue-500 text-white hover:bg-blue-600 dark:bg-blue-500 dark:border-blue-400 dark:hover:bg-blue-400',
    cellRing: 'focus-visible:ring-blue-500',
    swatch: 'bg-blue-500',
    badge:
      'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-500/20',
    bar: 'bg-blue-500',
  },
  {
    id: 'violet',
    label: 'Violet',
    dot: 'bg-violet-500',
    cellChecked:
      'bg-violet-500 border-violet-500 text-white hover:bg-violet-600 dark:bg-violet-500 dark:border-violet-400 dark:hover:bg-violet-400',
    cellRing: 'focus-visible:ring-violet-500',
    swatch: 'bg-violet-500',
    badge:
      'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:border-violet-500/20',
    bar: 'bg-violet-500',
  },
  {
    id: 'amber',
    label: 'Amber',
    dot: 'bg-amber-500',
    cellChecked:
      'bg-amber-500 border-amber-500 text-white hover:bg-amber-600 dark:bg-amber-500 dark:border-amber-400 dark:hover:bg-amber-400',
    cellRing: 'focus-visible:ring-amber-500',
    swatch: 'bg-amber-500',
    badge:
      'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20',
    bar: 'bg-amber-500',
  },
  {
    id: 'rose',
    label: 'Rose',
    dot: 'bg-rose-500',
    cellChecked:
      'bg-rose-500 border-rose-500 text-white hover:bg-rose-600 dark:bg-rose-500 dark:border-rose-400 dark:hover:bg-rose-400',
    cellRing: 'focus-visible:ring-rose-500',
    swatch: 'bg-rose-500',
    badge:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/20',
    bar: 'bg-rose-500',
  },
  {
    id: 'teal',
    label: 'Teal',
    dot: 'bg-teal-500',
    cellChecked:
      'bg-teal-500 border-teal-500 text-white hover:bg-teal-600 dark:bg-teal-500 dark:border-teal-400 dark:hover:bg-teal-400',
    cellRing: 'focus-visible:ring-teal-500',
    swatch: 'bg-teal-500',
    badge:
      'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-500/10 dark:text-teal-300 dark:border-teal-500/20',
    bar: 'bg-teal-500',
  },
  {
    id: 'indigo',
    label: 'Indigo',
    dot: 'bg-indigo-500',
    cellChecked:
      'bg-indigo-500 border-indigo-500 text-white hover:bg-indigo-600 dark:bg-indigo-500 dark:border-indigo-400 dark:hover:bg-indigo-400',
    cellRing: 'focus-visible:ring-indigo-500',
    swatch: 'bg-indigo-500',
    badge:
      'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-300 dark:border-indigo-500/20',
    bar: 'bg-indigo-500',
  },
  {
    id: 'orange',
    label: 'Orange',
    dot: 'bg-orange-500',
    cellChecked:
      'bg-orange-500 border-orange-500 text-white hover:bg-orange-600 dark:bg-orange-500 dark:border-orange-400 dark:hover:bg-orange-400',
    cellRing: 'focus-visible:ring-orange-500',
    swatch: 'bg-orange-500',
    badge:
      'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-500/10 dark:text-orange-300 dark:border-orange-500/20',
    bar: 'bg-orange-500',
  },
];

export const HABIT_COLOR_MAP: Record<HabitColor, HabitColorMeta> = HABIT_COLORS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<HabitColor, HabitColorMeta>
);

export function isHabitColor(value: unknown): value is HabitColor {
  return typeof value === 'string' && value in HABIT_COLOR_MAP;
}
