import { useCallback, useEffect, useState } from 'react';
import { isHabitColor } from '../constants/colors';
import type {
  DateKey,
  FrequencyType,
  Habit,
  HabitColor,
  HabitStoreData,
  NewHabitInput,
  Theme,
  ValidationResult,
} from '../types';
import {
  addDays,
  getTodayKey,
  getWeekStartKey,
  isValidDateKey,
} from '../utils/dates';

export const STORAGE_KEY = 'habit_tracker_v1';
export const SCHEMA_VERSION = 1 as const;

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `habit_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function getSystemTheme(): Theme {
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

function buildCompletionMap(keys: DateKey[], maxKey: DateKey): Record<DateKey, true> {
  const map: Record<DateKey, true> = {};
  for (const key of keys) {
    if (isValidDateKey(key) && key <= maxKey) {
      map[key] = true;
    }
  }
  return map;
}

export function createStarterHabits(todayKey: DateKey = getTodayKey()): Habit[] {
  const runOffsets = [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 18, 19, 20, 21, 23, 24, 25, 27, 28, 29];
  const readOffsets = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 13, 14, 15, 17, 18, 19, 20, 22, 23, 24, 26, 27, 28, 29];
  const walkOffsets = [0, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 16, 17, 18, 20, 21, 23, 24, 25, 27, 28];

  const currentWeekStart = getWeekStartKey(todayKey);
  const strengthDates: DateKey[] = [];
  // Prior 3 full weeks: 4 sessions each (Mon, Tue, Thu, Sat)
  for (let w = 1; w <= 3; w += 1) {
    const ws = addDays(currentWeekStart, -7 * w);
    strengthDates.push(addDays(ws, 0), addDays(ws, 1), addDays(ws, 3), addDays(ws, 5));
  }
  // Current week: up to 3 sessions so far (clamped to <= todayKey)
  strengthDates.push(
    addDays(currentWeekStart, 0),
    addDays(currentWeekStart, 2),
    addDays(currentWeekStart, 4)
  );
  // Extra earlier week session for 30-day window depth
  strengthDates.push(addDays(currentWeekStart, -26), addDays(currentWeekStart, -24));

  return [
    {
      id: 'starter-morning-run',
      name: 'Morning Run',
      frequency: 'daily',
      weeklyTarget: 7,
      color: 'emerald',
      archived: false,
      createdAt: addDays(todayKey, -30),
      order: 0,
      completions: buildCompletionMap(
        runOffsets.map((d) => addDays(todayKey, -d)),
        todayKey
      ),
    },
    {
      id: 'starter-read-pages',
      name: 'Read 20 Pages',
      frequency: 'daily',
      weeklyTarget: 7,
      color: 'blue',
      archived: false,
      createdAt: addDays(todayKey, -30),
      order: 1,
      completions: buildCompletionMap(
        readOffsets.map((d) => addDays(todayKey, -d)),
        todayKey
      ),
    },
    {
      id: 'starter-strength-training',
      name: 'Strength Training',
      frequency: 'weekly',
      weeklyTarget: 4,
      color: 'violet',
      archived: false,
      createdAt: addDays(todayKey, -30),
      order: 2,
      completions: buildCompletionMap(strengthDates, todayKey),
    },
    {
      id: 'starter-mindful-walk',
      name: 'Mindful Walk',
      frequency: 'weekly',
      weeklyTarget: 5,
      color: 'amber',
      archived: false,
      createdAt: addDays(todayKey, -30),
      order: 3,
      completions: buildCompletionMap(
        walkOffsets.map((d) => addDays(todayKey, -d)),
        todayKey
      ),
    },
  ];
}

function normalizeHabitOrder(habits: Habit[]): Habit[] {
  return [...habits]
    .sort((a, b) => a.order - b.order)
    .map((habit, index) => ({ ...habit, order: index }));
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Validates and sanitizes an unknown payload against schema version 1.
 */
export function validateStoreData(raw: unknown): ValidationResult<HabitStoreData> {
  if (!isPlainObject(raw)) {
    return { ok: false, error: 'Invalid data format: expected a JSON object.' };
  }

  if (raw.version !== SCHEMA_VERSION) {
    return {
      ok: false,
      error: `Unsupported schema version (${String(raw.version)}). Expected version ${SCHEMA_VERSION}.`,
    };
  }

  if (!Array.isArray(raw.habits)) {
    return { ok: false, error: 'Invalid data format: "habits" must be an array.' };
  }

  const theme: Theme = raw.theme === 'dark' || raw.theme === 'light' ? raw.theme : getSystemTheme();
  const seenIds = new Set<string>();
  const habits: Habit[] = [];

  for (let i = 0; i < raw.habits.length; i += 1) {
    const item = raw.habits[i];
    if (!isPlainObject(item)) {
      return { ok: false, error: `Habit at index ${i} is not a valid object.` };
    }

    const name = typeof item.name === 'string' ? item.name.trim() : '';
    if (!name) {
      return { ok: false, error: `Habit at index ${i} is missing a valid name.` };
    }
    if (name.length > 80) {
      return { ok: false, error: `Habit "${name.slice(0, 20)}..." exceeds 80 characters.` };
    }

    const id =
      typeof item.id === 'string' && item.id.trim().length > 0 && !seenIds.has(item.id)
        ? item.id.trim()
        : createId();
    seenIds.add(id);

    if (item.frequency !== 'weekly' && item.frequency !== 'daily') {
      return {
        ok: false,
        error: `Habit "${name}" has an invalid frequency ("${String(item.frequency)}"). Expected "daily" or "weekly".`,
      };
    }
    const frequency: FrequencyType = item.frequency;

    let weeklyTarget = 7;
    if (frequency === 'weekly') {
      const numericTarget = Number(item.weeklyTarget);
      if (!Number.isFinite(numericTarget) || numericTarget < 1 || numericTarget > 7) {
        return {
          ok: false,
          error: `Habit "${name}" has an invalid weekly target (must be 1–7).`,
        };
      }
      weeklyTarget = Math.round(numericTarget);
    }

    const color: HabitColor = isHabitColor(item.color) ? item.color : 'emerald';
    const archived = Boolean(item.archived);
    const createdAt: DateKey = isValidDateKey(item.createdAt) ? item.createdAt : getTodayKey();
    const order = typeof item.order === 'number' && Number.isFinite(item.order) ? item.order : i;

    const completions: Record<DateKey, true> = {};
    if (item.completions !== undefined) {
      if (!isPlainObject(item.completions)) {
        return { ok: false, error: `Habit "${name}" has invalid completions map.` };
      }
      for (const [dateKey, value] of Object.entries(item.completions)) {
        if (!isValidDateKey(dateKey)) {
          return {
            ok: false,
            error: `Habit "${name}" contains an invalid date key ("${dateKey}"). Expected YYYY-MM-DD.`,
          };
        }
        if (value === true) {
          completions[dateKey] = true;
        }
      }
    }

    habits.push({
      id,
      name,
      frequency,
      weeklyTarget,
      color,
      archived,
      createdAt,
      order,
      completions,
    });
  }

  return {
    ok: true,
    data: {
      version: SCHEMA_VERSION,
      theme,
      habits: normalizeHabitOrder(habits),
    },
  };
}

export function serializeStoreData(data: HabitStoreData): string {
  return JSON.stringify(
    {
      version: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      theme: data.theme,
      habits: data.habits,
    },
    null,
    2
  );
}

export function parseImportJson(rawText: string): ValidationResult<HabitStoreData> {
  if (!rawText.trim()) {
    return { ok: false, error: 'The selected file is empty.' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'Could not parse JSON. Please choose a valid Habit Tracker export file.' };
  }
  return validateStoreData(parsed);
}

export function triggerJsonDownload(data: HabitStoreData): void {
  const json = serializeStoreData(data);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `habit-tracker-${getTodayKey()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function loadInitialState(): { data: HabitStoreData; warning: string | null } {
  const fallback: HabitStoreData = {
    version: SCHEMA_VERSION,
    theme: getSystemTheme(),
    habits: createStarterHabits(),
  };

  if (typeof window === 'undefined') {
    return { data: fallback, warning: null };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { data: fallback, warning: null };
    }
    const parsed: unknown = JSON.parse(raw);
    const result = validateStoreData(parsed);
    if (result.ok && result.data) {
      return { data: result.data, warning: null };
    }
    return {
      data: fallback,
      warning: `Saved data could not be loaded (${result.error ?? 'unknown error'}). Starter habits were loaded instead.`,
    };
  } catch {
    return {
      data: fallback,
      warning: 'Local storage data was unreadable. Starter habits were loaded instead.',
    };
  }
}

export function useHabits() {
  const [initial] = useState(loadInitialState);
  const [store, setStore] = useState<HabitStoreData>(initial.data);
  const [storageWarning, setStorageWarning] = useState<string | null>(initial.warning);

  useEffect(() => {
    const root = document.documentElement;
    if (store.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const themeMeta = document.getElementById('theme-color-meta');
    if (themeMeta) {
      themeMeta.setAttribute('content', store.theme === 'dark' ? '#020617' : '#f8fafc');
    }
  }, [store.theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      setStorageWarning('Unable to save changes to localStorage (storage may be full or blocked).');
    }
  }, [store]);

  const addHabit = useCallback((input: NewHabitInput) => {
    const trimmedName = input.name.trim();
    if (!trimmedName) return;
    const weeklyTarget =
      input.frequency === 'weekly' ? Math.max(1, Math.min(7, Math.round(input.weeklyTarget))) : 7;

    setStore((prev) => {
      const nextHabit: Habit = {
        id: createId(),
        name: trimmedName.slice(0, 80),
        frequency: input.frequency,
        weeklyTarget,
        color: input.color,
        archived: false,
        createdAt: getTodayKey(),
        order: prev.habits.length,
        completions: {},
      };
      return {
        ...prev,
        habits: normalizeHabitOrder([...prev.habits, nextHabit]),
      };
    });
  }, []);

  const updateHabit = useCallback(
    (
      id: string,
      patch: Partial<Pick<Habit, 'name' | 'frequency' | 'weeklyTarget' | 'color'>>
    ) => {
      setStore((prev) => ({
        ...prev,
        habits: prev.habits.map((habit) => {
          if (habit.id !== id) return habit;
          const frequency = patch.frequency ?? habit.frequency;
          const rawTarget = patch.weeklyTarget ?? habit.weeklyTarget;
          const weeklyTarget =
            frequency === 'weekly' ? Math.max(1, Math.min(7, Math.round(rawTarget))) : 7;
          const name =
            patch.name !== undefined ? patch.name.trim().slice(0, 80) || habit.name : habit.name;
          return {
            ...habit,
            name,
            frequency,
            weeklyTarget,
            color: patch.color ?? habit.color,
          };
        }),
      }));
    },
    []
  );

  const renameHabit = useCallback(
    (id: string, name: string) => {
      updateHabit(id, { name });
    },
    [updateHabit]
  );

  const toggleCompletion = useCallback((id: string, dateKey: DateKey) => {
    if (!isValidDateKey(dateKey)) return;
    setStore((prev) => ({
      ...prev,
      habits: prev.habits.map((habit) => {
        if (habit.id !== id) return habit;
        const nextCompletions = { ...habit.completions };
        if (nextCompletions[dateKey]) {
          delete nextCompletions[dateKey];
        } else {
          nextCompletions[dateKey] = true;
        }
        return { ...habit, completions: nextCompletions };
      }),
    }));
  }, []);

  const setArchived = useCallback((id: string, archived: boolean) => {
    setStore((prev) => ({
      ...prev,
      habits: prev.habits.map((habit) =>
        habit.id === id ? { ...habit, archived } : habit
      ),
    }));
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setStore((prev) => ({
      ...prev,
      habits: normalizeHabitOrder(prev.habits.filter((habit) => habit.id !== id)),
    }));
  }, []);

  const reorderHabit = useCallback((id: string, direction: 'up' | 'down', scopeArchived: boolean) => {
    setStore((prev) => {
      const scoped = prev.habits
        .filter((h) => h.archived === scopeArchived)
        .sort((a, b) => a.order - b.order);
      const index = scoped.findIndex((h) => h.id === id);
      if (index === -1) return prev;
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= scoped.length) return prev;

      const updatedScoped = [...scoped];
      const [moved] = updatedScoped.splice(index, 1);
      updatedScoped.splice(targetIndex, 0, moved);

      const others = prev.habits
        .filter((h) => h.archived !== scopeArchived)
        .sort((a, b) => a.order - b.order);

      const combined = scopeArchived
        ? [...others, ...updatedScoped]
        : [...updatedScoped, ...others];

      return {
        ...prev,
        habits: combined.map((habit, i) => ({ ...habit, order: i })),
      };
    });
  }, []);

  const moveHabit = useCallback((sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;
    setStore((prev) => {
      const ordered = [...prev.habits].sort((a, b) => a.order - b.order);
      const sourceIndex = ordered.findIndex((h) => h.id === sourceId);
      const targetIndex = ordered.findIndex((h) => h.id === targetId);
      if (sourceIndex === -1 || targetIndex === -1) return prev;
      if (ordered[sourceIndex].archived !== ordered[targetIndex].archived) return prev;

      const [moved] = ordered.splice(sourceIndex, 1);
      ordered.splice(targetIndex, 0, moved);
      return {
        ...prev,
        habits: ordered.map((habit, i) => ({ ...habit, order: i })),
      };
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setStore((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const exportJson = useCallback(() => {
    triggerJsonDownload(store);
    return serializeStoreData(store);
  }, [store]);

  const importJson = useCallback((rawText: string): { ok: boolean; message: string } => {
    const result = parseImportJson(rawText);
    if (!result.ok || !result.data) {
      return { ok: false, message: result.error ?? 'Invalid JSON file.' };
    }
    setStore(result.data);
    setStorageWarning(null);
    return {
      ok: true,
      message: `Imported ${result.data.habits.length} habit${result.data.habits.length === 1 ? '' : 's'}.`,
    };
  }, []);

  const resetDemoData = useCallback(() => {
    setStore((prev) => ({
      version: SCHEMA_VERSION,
      theme: prev.theme,
      habits: createStarterHabits(),
    }));
    setStorageWarning(null);
  }, []);

  const dismissWarning = useCallback(() => {
    setStorageWarning(null);
  }, []);

  const activeHabits = store.habits
    .filter((h) => !h.archived)
    .sort((a, b) => a.order - b.order);

  const archivedHabits = store.habits
    .filter((h) => h.archived)
    .sort((a, b) => a.order - b.order);

  return {
    theme: store.theme,
    habits: store.habits,
    activeHabits,
    archivedHabits,
    storageWarning,
    dismissWarning,
    addHabit,
    updateHabit,
    renameHabit,
    toggleCompletion,
    setArchived,
    deleteHabit,
    reorderHabit,
    moveHabit,
    toggleTheme,
    exportJson,
    importJson,
    resetDemoData,
  };
}
