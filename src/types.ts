export type DateKey = string;

export type DateRange = 'today' | '7d' | '30d';

export type Theme = 'light' | 'dark';

export type FrequencyType = 'daily' | 'weekly';

export type HabitColor =
  | 'emerald'
  | 'blue'
  | 'violet'
  | 'amber'
  | 'rose'
  | 'teal'
  | 'indigo'
  | 'orange';

export interface Habit {
  id: string;
  name: string;
  frequency: FrequencyType;
  weeklyTarget: number;
  color: HabitColor;
  archived: boolean;
  createdAt: DateKey;
  order: number;
  completions: Record<DateKey, true>;
}

export interface HabitStoreData {
  version: 1;
  theme: Theme;
  habits: Habit[];
}

export interface NewHabitInput {
  name: string;
  frequency: FrequencyType;
  weeklyTarget: number;
  color: HabitColor;
}

export interface ValidationResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export interface StreakStats {
  current: number;
  best: number;
  unit: 'day' | 'week';
}

export interface CompletionStats {
  completed: number;
  target: number;
  percent: number;
}
