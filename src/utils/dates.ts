import type { CompletionStats, DateKey, FrequencyType, Habit, StreakStats } from '../types';

const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const FULL_WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];
const FULL_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

/**
 * Formats a Date object as a local YYYY-MM-DD key without UTC conversion.
 */
export function formatLocalDate(date: Date): DateKey {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/**
 * Returns today's local YYYY-MM-DD key.
 */
export function getTodayKey(): DateKey {
  return formatLocalDate(new Date());
}

/**
 * Validates that a string is a real calendar date formatted as YYYY-MM-DD.
 */
export function isValidDateKey(value: unknown): value is DateKey {
  if (typeof value !== 'string') return false;
  const match = DATE_KEY_PATTERN.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const probe = new Date(year, month - 1, day, 12, 0, 0, 0);
  return (
    probe.getFullYear() === year &&
    probe.getMonth() === month - 1 &&
    probe.getDate() === day
  );
}

/**
 * Parses a local YYYY-MM-DD key at local noon (12:00) to avoid DST midnight shifts.
 */
export function parseLocalDate(key: DateKey): Date {
  const match = DATE_KEY_PATTERN.exec(key);
  if (!match) {
    throw new Error(`Invalid date key: ${key}`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

/**
 * Shifts a local YYYY-MM-DD key by the specified number of calendar days.
 */
export function addDays(key: DateKey, delta: number): DateKey {
  const date = parseLocalDate(key);
  date.setDate(date.getDate() + delta);
  return formatLocalDate(date);
}

/**
 * Returns the whole-day difference (toKey - fromKey) in local calendar days.
 */
export function diffDays(fromKey: DateKey, toKey: DateKey): number {
  const from = parseLocalDate(fromKey);
  const to = parseLocalDate(toKey);
  const fromUtcDay = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const toUtcDay = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((toUtcDay - fromUtcDay) / 86_400_000);
}

/**
 * Returns an ascending array of `days` local YYYY-MM-DD keys ending on `endKey` (defaults to today).
 */
export function getDateWindow(days: number, endKey: DateKey = getTodayKey()): DateKey[] {
  const count = Math.max(1, Math.floor(days));
  const result: DateKey[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    result.push(addDays(endKey, -i));
  }
  return result;
}

export function get7DayWindow(endKey: DateKey = getTodayKey()): DateKey[] {
  return getDateWindow(7, endKey);
}

export function get30DayWindow(endKey: DateKey = getTodayKey()): DateKey[] {
  return getDateWindow(30, endKey);
}

/**
 * Returns the Monday local YYYY-MM-DD key for the week containing `key`.
 */
export function getWeekStartKey(key: DateKey): DateKey {
  const date = parseLocalDate(key);
  const day = date.getDay(); // 0 = Sun, 1 = Mon, ...
  const offset = day === 0 ? -6 : 1 - day;
  return addDays(key, offset);
}

export function getShortWeekday(key: DateKey): string {
  return SHORT_WEEKDAYS[parseLocalDate(key).getDay()];
}

export function getWeekdayInitial(key: DateKey): string {
  return SHORT_WEEKDAYS[parseLocalDate(key).getDay()].charAt(0);
}

export function getDayOfMonth(key: DateKey): number {
  return parseLocalDate(key).getDate();
}

export function getShortMonthDay(key: DateKey): string {
  const date = parseLocalDate(key);
  return `${SHORT_MONTHS[date.getMonth()]} ${date.getDate()}`;
}

export function formatDisplayDate(key: DateKey): string {
  const date = parseLocalDate(key);
  return `${SHORT_WEEKDAYS[date.getDay()]}, ${SHORT_MONTHS[date.getMonth()]} ${date.getDate()}`;
}

export function formatFullDate(key: DateKey): string {
  const date = parseLocalDate(key);
  return `${FULL_WEEKDAYS[date.getDay()]}, ${FULL_MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

export function isWeekend(key: DateKey): boolean {
  const day = parseLocalDate(key).getDay();
  return day === 0 || day === 6;
}

/**
 * Computes current and best consecutive day streaks for a completion map.
 * If today is not yet completed, the current streak counts backwards from yesterday
 * so an unlogged-yet-today habit does not prematurely drop to zero.
 */
export function computeDailyStreak(
  completions: Record<DateKey, true>,
  todayKey: DateKey = getTodayKey()
): { current: number; best: number } {
  const keys = Object.keys(completions)
    .filter((key) => completions[key] && isValidDateKey(key) && key <= todayKey)
    .sort();

  if (keys.length === 0) {
    return { current: 0, best: 0 };
  }

  let best = 1;
  let running = 1;
  for (let i = 1; i < keys.length; i += 1) {
    if (diffDays(keys[i - 1], keys[i]) === 1) {
      running += 1;
      if (running > best) best = running;
    } else if (diffDays(keys[i - 1], keys[i]) > 1) {
      running = 1;
    }
  }

  let current = 0;
  let cursor = completions[todayKey] ? todayKey : addDays(todayKey, -1);
  while (completions[cursor]) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  return { current, best };
}

/**
 * Computes current and best consecutive week streaks (Mon–Sun weeks) for a weekly-target habit.
 * If the current week has not yet reached `weeklyTarget`, the streak counts backwards
 * from the previous week so an in-progress week does not break an active streak.
 */
export function computeWeeklyStreak(
  completions: Record<DateKey, true>,
  weeklyTarget: number,
  todayKey: DateKey = getTodayKey()
): { current: number; best: number } {
  const target = Math.max(1, Math.min(7, Math.round(weeklyTarget)));
  const weekCounts = new Map<DateKey, number>();

  for (const key of Object.keys(completions)) {
    if (!completions[key] || !isValidDateKey(key) || key > todayKey) continue;
    const weekStart = getWeekStartKey(key);
    weekCounts.set(weekStart, (weekCounts.get(weekStart) ?? 0) + 1);
  }

  const metWeeks = Array.from(weekCounts.entries())
    .filter(([, count]) => count >= target)
    .map(([weekStart]) => weekStart)
    .sort();

  if (metWeeks.length === 0) {
    return { current: 0, best: 0 };
  }

  let best = 1;
  let running = 1;
  for (let i = 1; i < metWeeks.length; i += 1) {
    if (diffDays(metWeeks[i - 1], metWeeks[i]) === 7) {
      running += 1;
      if (running > best) best = running;
    } else if (diffDays(metWeeks[i - 1], metWeeks[i]) > 7) {
      running = 1;
    }
  }

  const metSet = new Set(metWeeks);
  const currentWeekStart = getWeekStartKey(todayKey);
  let current = 0;
  let cursor = metSet.has(currentWeekStart)
    ? currentWeekStart
    : addDays(currentWeekStart, -7);

  while (metSet.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -7);
  }

  return { current, best };
}

/**
 * Returns streak metrics in the habit's natural unit ('day' for daily, 'week' for weekly).
 */
export function getHabitStreak(
  completions: Record<DateKey, true>,
  frequency: FrequencyType,
  weeklyTarget: number,
  todayKey: DateKey = getTodayKey()
): StreakStats {
  if (frequency === 'weekly' && weeklyTarget < 7) {
    const { current, best } = computeWeeklyStreak(completions, weeklyTarget, todayKey);
    return { current, best, unit: 'week' };
  }
  const { current, best } = computeDailyStreak(completions, todayKey);
  return { current, best, unit: 'day' };
}

/**
 * Computes completion stats for a single habit over a given window of dates.
 */
export function getHabitCompletionStats(
  habit: Pick<Habit, 'completions' | 'frequency' | 'weeklyTarget'>,
  windowKeys: DateKey[]
): CompletionStats {
  if (windowKeys.length === 0) {
    return { completed: 0, target: 0, percent: 0 };
  }

  let completed = 0;
  for (const key of windowKeys) {
    if (habit.completions[key]) completed += 1;
  }

  const rawTarget =
    habit.frequency === 'weekly' && habit.weeklyTarget < 7
      ? (windowKeys.length / 7) * habit.weeklyTarget
      : windowKeys.length;
  const target = Math.max(1, Math.round(rawTarget));
  const percent = Math.min(100, Math.round((completed / target) * 100));

  return { completed, target, percent };
}

/**
 * Computes the average completion % across active habits over the given window.
 */
export function getOverallCompletionPercent(
  habits: Habit[],
  windowKeys: DateKey[]
): number {
  if (habits.length === 0 || windowKeys.length === 0) return 0;
  const totalPercent = habits.reduce(
    (sum, habit) => sum + getHabitCompletionStats(habit, windowKeys).percent,
    0
  );
  return Math.round(totalPercent / habits.length);
}

/**
 * Returns completions completed during the current Mon–Sun week containing `todayKey`.
 */
export function getCurrentWeekProgress(
  habit: Pick<Habit, 'completions' | 'frequency' | 'weeklyTarget'>,
  todayKey: DateKey = getTodayKey()
): { done: number; target: number } {
  const weekStart = getWeekStartKey(todayKey);
  let done = 0;
  for (let i = 0; i < 7; i += 1) {
    const key = addDays(weekStart, i);
    if (habit.completions[key]) done += 1;
  }
  const target = habit.frequency === 'daily' ? 7 : Math.max(1, Math.min(7, habit.weeklyTarget));
  return { done, target };
}

export function formatStreakShort(value: number, unit: 'day' | 'week'): string {
  return `${value}${unit === 'day' ? 'd' : 'w'}`;
}

export function formatStreakLong(value: number, unit: 'day' | 'week'): string {
  const label = value === 1 ? unit : `${unit}s`;
  return `${value} ${label}`;
}
