import { LEVELS, levelIndex } from './levelLadder';
import type { KeyStats, ProgressData, TypingSession } from './types';

/**
 * The numbers behind the performance panel above the list of runs: lifetime best, best per test length,
 * the speed trend over a chosen range, totals, a calendar of active days and the weakest keys.
 * Everything is worked out from what the browser (or the account) already saves; nothing here reads typed text.
 * "Speed test" means mode 'speed-test' only: lessons, practice and games are other things and are not mixed into the
 * headline numbers. Days and weeks follow the device's own calendar.
 */

const DAY = 86_400_000;

export type Range = '10' | '30' | '26' | 'all';
export const RANGES: { key: Range; label: string; /** The label on narrow screens. */ short: string }[] = [
  { key: '10', label: '10 tests', short: '10' },
  { key: '30', label: '30 days', short: '30 d' },
  { key: '26', label: '6 months', short: '6 mo' },
  { key: 'all', label: 'All time', short: 'All' },
];

export interface Bucket {
  /** What the readout says when this point is pointed at, for example "Week of Nov 10". */
  label: string;
  /** The text under the axis at this point, or ''. */
  tick: string;
  /** Average speed of the tests in this bucket; null when there were none (a gap in the line). */
  avg: number | null;
  best: number;
  /** Number of tests. */
  n: number;
}

export const speedTests = (sessions: TypingSession[]): TypingSession[] =>
  sessions.filter((s) => s.mode === 'speed-test' && s.wpm > 0).sort((a, b) => a.date - b.date || (a.id < b.id ? -1 : 1));

const startOfDay = (t: number) => {
  const d = new Date(t);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
};
/** Monday of the week the time falls in. */
const startOfWeek = (t: number) => {
  const d = new Date(startOfDay(t));
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)).getTime();
};
const startOfMonth = (t: number) => {
  const d = new Date(t);
  return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
};
const addDays = (t: number, n: number) => {
  const d = new Date(t);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n).getTime();
};
const addMonths = (t: number, n: number) => {
  const d = new Date(t);
  return new Date(d.getFullYear(), d.getMonth() + n, 1).getTime();
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const shortDate = (t: number) => `${MONTHS[new Date(t).getMonth()]} ${new Date(t).getDate()}`;
const monthLabel = (t: number) => `${MONTHS[new Date(t).getMonth()]} ${new Date(t).getFullYear()}`;

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const round = (n: number) => Math.round(n);

// ---------------------------------------------------------------- lifetime best and best per length

export interface BestRun {
  wpm: number;
  seconds: number;
  date: number;
  accuracy: number;
}

/** The fastest speed test ever (the earliest one wins a tie). */
export function lifetimeBest(sessions: TypingSession[]): BestRun | null {
  let best: TypingSession | null = null;
  for (const s of speedTests(sessions)) if (!best || s.wpm > best.wpm) best = s;
  return best ? { wpm: round(best.wpm), seconds: round(best.duration), date: best.date, accuracy: round(best.accuracy) } : null;
}

/** The test lengths the speed test offers, in seconds. */
export const LENGTHS = [15, 30, 60, 120, 180, 300, 600, 900, 1800];
export const lengthLabel = (s: number) => (s < 60 ? `${s}s` : `${s / 60} min`);

/** Best speed for each standard test length that has been taken; custom lengths are left out. */
export function bestByLength(sessions: TypingSession[]): { seconds: number; wpm: number }[] {
  const best = new Map<number, number>();
  for (const s of speedTests(sessions)) {
    const len = round(s.duration);
    if (!LENGTHS.includes(len)) continue;
    if (s.wpm > (best.get(len) ?? 0)) best.set(len, s.wpm);
  }
  return [...best.entries()].sort((a, b) => a[0] - b[0]).map(([seconds, wpm]) => ({ seconds, wpm: round(wpm) }));
}

/** Average accuracy over all speed tests, as a whole percent (null with none). */
export function averageAccuracy(sessions: TypingSession[]): number | null {
  const tests = speedTests(sessions);
  return tests.length ? round(mean(tests.map((s) => s.accuracy))) : null;
}

// ---------------------------------------------------------------- the trend

export interface Series {
  buckets: Bucket[];
  /** The tests the headline average and change are worked out from (the same window the chart shows). */
  tests: TypingSession[];
}

function bucketize(tests: TypingSession[], starts: number[], next: (t: number) => number, label: (t: number) => string, tick: (i: number, t: number) => string): Bucket[] {
  return starts.map((t, i) => {
    const inside = tests.filter((s) => s.date >= t && s.date < next(t));
    return inside.length
      ? { label: label(t), tick: tick(i, t), avg: round(mean(inside.map((s) => s.wpm))), best: round(Math.max(...inside.map((s) => s.wpm))), n: inside.length }
      : { label: label(t), tick: tick(i, t), avg: null, best: 0, n: 0 };
  });
}

/** The speed over time for a range: per test, per day, per week or per month, with gaps where nothing was typed. */
export function trend(sessions: TypingSession[], range: Range, now = Date.now()): Series {
  const all = speedTests(sessions);
  if (range === '10') {
    const tests = all.slice(-10);
    const buckets = tests.map((s, i) => ({
      label: shortDate(s.date),
      tick: i === 0 || i === tests.length - 1 ? shortDate(s.date) : '',
      avg: round(s.wpm),
      best: round(s.wpm),
      n: 1,
    }));
    return { buckets, tests };
  }
  const today = startOfDay(now);
  const first = all.length ? startOfDay(all[0].date) : today;
  const spanDays = Math.round((today - first) / DAY);
  // 'all' picks the finest step that still gives a readable line: days for a new account, then weeks, then months.
  const step: 'day' | 'week' | 'month' = range === '30' ? 'day' : range === '26' ? 'week' : spanDays <= 45 ? 'day' : spanDays <= 270 ? 'week' : 'month';
  let starts: number[] = [];
  if (step === 'day') {
    const count = range === '30' ? 30 : Math.max(2, spanDays + 1);
    starts = Array.from({ length: count }, (_, i) => addDays(today, i - (count - 1)));
  } else if (step === 'week') {
    const lastWeek = startOfWeek(today);
    const count = range === '26' ? 26 : Math.max(2, Math.round((lastWeek - startOfWeek(first)) / (7 * DAY)) + 1);
    starts = Array.from({ length: count }, (_, i) => addDays(lastWeek, (i - (count - 1)) * 7));
  } else {
    const lastMonth = startOfMonth(today);
    const count = Math.max(2, (new Date(lastMonth).getFullYear() - new Date(first).getFullYear()) * 12 + new Date(lastMonth).getMonth() - new Date(first).getMonth() + 1);
    starts = Array.from({ length: count }, (_, i) => addMonths(lastMonth, i - (count - 1)));
  }
  const windowStart = starts[0];
  const tests = all.filter((s) => s.date >= windowStart);
  const every = step === 'day' ? 7 : step === 'week' ? 5 : Math.max(1, Math.ceil(starts.length / 6));
  const next = step === 'day' ? (t: number) => addDays(t, 1) : step === 'week' ? (t: number) => addDays(t, 7) : (t: number) => addMonths(t, 1);
  const label = step === 'day' ? shortDate : step === 'week' ? (t: number) => `Week of ${shortDate(t)}` : monthLabel;
  const tick = (i: number, t: number) => ((starts.length - 1 - i) % every === 0 ? (step === 'month' ? MONTHS[new Date(t).getMonth()] : shortDate(t)) : '');
  return { buckets: bucketize(tests, starts, next, label, tick), tests };
}

/** Average over the tests in the window, how many tests, and on how many different days. */
export function windowAverage(tests: TypingSession[]): { avg: number; n: number; days: number } | null {
  if (!tests.length) return null;
  return { avg: round(mean(tests.map((s) => s.wpm))), n: tests.length, days: new Set(tests.map((s) => startOfDay(s.date))).size };
}

/** Average of the last third of the tests minus the average of the first third (null under three tests). */
export function change(tests: TypingSession[]): number | null {
  if (tests.length < 3) return null;
  const third = Math.floor(tests.length / 3);
  return round(mean(tests.slice(-third).map((s) => s.wpm)) - mean(tests.slice(0, third).map((s) => s.wpm)));
}

// ---------------------------------------------------------------- totals, level, calendar, weak keys

const dateKey = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export interface Totals {
  tests: number;
  /** Words typed in every mode (five characters each). */
  words: number;
  /** Seconds typed in every mode, games included (the account's own counter). */
  seconds: number;
  /** The streak as it stands today: zero when the last practice day was before yesterday. */
  streak: number;
  bestStreak: number;
  /** When the first session of any kind was saved. */
  since: number | null;
}

export function totals(progress: ProgressData, now = Date.now()): Totals {
  const last = progress.streak.lastPracticeDate;
  const alive = last === dateKey(now) || last === dateKey(addDays(startOfDay(now), -1));
  const first = progress.sessions.reduce<number | null>((m, s) => (m === null || s.date < m ? s.date : m), null);
  return {
    tests: speedTests(progress.sessions).length,
    words: progress.wordsTyped,
    seconds: progress.totalTypingTime,
    streak: alive ? progress.streak.current : 0,
    bestStreak: progress.streak.best,
    since: first,
  };
}

/** "6 h 12 m", "42 m" or "under a minute". */
export function formatTime(seconds: number): { big: string; small: string }[] {
  const m = Math.floor(seconds / 60);
  if (m < 1) return [{ big: '<1', small: 'm' }];
  if (m < 60) return [{ big: String(m), small: 'm' }];
  const h = Math.floor(m / 60);
  if (h >= 100) return [{ big: String(h), small: 'h' }];
  return [{ big: String(h), small: 'h' }, { big: String(m % 60), small: 'm' }];
}

export interface LevelInfo {
  name: string;
  /** How far through the current level (0 to 100). */
  pct: number;
  nextName: string | null;
  /** Words per minute still needed for the next level (0 at the top). */
  toNext: number;
}

export function levelOf(bestWpm: number): LevelInfo {
  const i = levelIndex(bestWpm);
  const next = LEVELS[i + 1];
  if (!next) return { name: LEVELS[i].name, pct: 100, nextName: null, toNext: 0 };
  return { name: LEVELS[i].name, pct: Math.round(((bestWpm - LEVELS[i].min) / (next.min - LEVELS[i].min)) * 100), nextName: next.name, toNext: Math.ceil(next.min - bestWpm) };
}

export interface CalendarDay {
  /** Sessions of any kind that day, or -1 for a day that has not happened yet. */
  count: number;
  date: number;
  today: boolean;
}

/** Five weeks, Monday first, the last row holding today. */
export function calendar(sessions: TypingSession[], now = Date.now()): { days: CalendarDay[]; active: number } {
  const today = startOfDay(now);
  const start = addDays(startOfWeek(today), -28);
  const perDay = new Map<number, number>();
  for (const s of sessions) {
    const d = startOfDay(s.date);
    perDay.set(d, (perDay.get(d) ?? 0) + 1);
  }
  let active = 0;
  const days = Array.from({ length: 35 }, (_, i) => {
    const date = addDays(start, i);
    const count = date > today ? -1 : (perDay.get(date) ?? 0);
    if (count > 0 && date > addDays(today, -30)) active++;
    return { count, date, today: date === today };
  });
  return { days, active };
}

/** 0 for none, then 1 to 4 for few to many. */
export const heat = (count: number): number => (count <= 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : count <= 6 ? 3 : 4);

export interface WeakKey {
  key: string;
  errors: number;
  presses: number;
}

/** The keys with the most mistakes overall (at least 20 presses, so one slip on a rare key does not count). */
export function weakKeys(keyStats: Record<string, KeyStats>, count = 4): WeakKey[] {
  // Saved data can be damaged (an old version, a hand edit): skip entries that are not a key with counts instead of crashing the page.
  return Object.values(keyStats ?? {})
    .filter((k) => !!k && typeof k.key === 'string' && k.key.length === 1 && k.incorrectPresses > 0 && k.totalPresses >= 20)
    .sort((a, b) => b.incorrectPresses - a.incorrectPresses || b.incorrectPresses / b.totalPresses - a.incorrectPresses / a.totalPresses || (a.key < b.key ? -1 : 1))
    .slice(0, count)
    .map((k) => ({ key: k.key, errors: k.incorrectPresses, presses: k.totalPresses }));
}
