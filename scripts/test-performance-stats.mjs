// Run: npm run test:performance-stats
import assert from 'node:assert/strict';

const S = await import('../src/components/skills/typing/performanceStats.ts');

let n = 0;
const t = (name, fn) => { fn(); n++; console.log('ok -', name); };

// "Now" is Tuesday 2026-12-01, noon, on whatever calendar the machine uses; every date below is built the same way.
const at = (y, m, d, h = 10) => new Date(y, m - 1, d, h).getTime();
const NOW = at(2026, 12, 1, 12);
let id = 0;
const test = (date, wpm, over = {}) => ({ id: 's' + ++id, date, wpm, accuracy: 96.4, correctChars: 300, incorrectChars: 10, totalChars: 310, duration: 60, mode: 'speed-test', ...over });

t('speed tests: only the speed-test mode counts, in date order; lessons, practice and games are left out', () => {
  const list = [test(at(2026, 11, 3), 50), test(at(2026, 11, 1), 40), test(at(2026, 11, 2), 120, { mode: 'lesson' }), test(at(2026, 11, 2), 99, { mode: 'game' }), test(at(2026, 11, 2), 80, { mode: 'practice' }), test(at(2026, 11, 4), 0)];
  assert.deepEqual(S.speedTests(list).map((s) => s.wpm), [40, 50]);
});

t('lifetime best: the fastest speed test (not a lesson), rounded, the earliest wins a tie, null with none', () => {
  assert.equal(S.lifetimeBest([]), null);
  assert.equal(S.lifetimeBest([test(1000, 130, { mode: 'lesson' })]), null);
  const b = S.lifetimeBest([test(at(2026, 11, 5), 88.4, { duration: 180, accuracy: 97.6 }), test(at(2026, 11, 9), 88.4), test(at(2026, 11, 7), 70), test(at(2026, 11, 6), 150, { mode: 'practice' })]);
  assert.deepEqual(b, { wpm: 88, seconds: 180, date: at(2026, 11, 5), accuracy: 98 });
});

t('best by length: the best of each standard length, shortest first; a custom length is ignored', () => {
  const r = S.bestByLength([test(1, 70, { duration: 60 }), test(2, 82.6, { duration: 60 }), test(3, 90, { duration: 15 }), test(4, 99, { duration: 45 }), test(5, 75, { duration: 299.6 }), test(6, 20, { duration: 60, mode: 'lesson' })]);
  assert.deepEqual(r, [{ seconds: 15, wpm: 90 }, { seconds: 60, wpm: 83 }, { seconds: 300, wpm: 75 }]);
  assert.equal(S.lengthLabel(15), '15s');
  assert.equal(S.lengthLabel(180), '3 min');
});

t('trend, 10 tests: the last ten, one point each, the first and last labelled by date', () => {
  const list = Array.from({ length: 14 }, (_, i) => test(at(2026, 11, 10 + i), 50 + i));
  const s = S.trend(list, '10', NOW);
  assert.equal(s.buckets.length, 10);
  assert.deepEqual(s.buckets.map((b) => b.avg), [54, 55, 56, 57, 58, 59, 60, 61, 62, 63]);
  assert.equal(s.buckets[0].tick, 'Nov 14');
  assert.equal(s.buckets[9].tick, 'Nov 23');
  assert.equal(s.buckets[4].tick, '');
  assert.equal(s.tests.length, 10);
});

t('trend, 30 days: 30 daily points ending today, days without a test are gaps, a day holds the average and best of its tests, older tests are outside', () => {
  const list = [test(at(2026, 12, 1, 9), 80), test(at(2026, 12, 1, 11), 90), test(at(2026, 11, 30), 70), test(at(2026, 11, 2), 60), test(at(2026, 11, 1), 55), test(at(2026, 10, 1), 20)];
  const s = S.trend(list, '30', NOW);
  assert.equal(s.buckets.length, 30);
  const last = s.buckets[29];
  assert.deepEqual([last.label, last.avg, last.best, last.n], ['Dec 1', 85, 90, 2]);
  assert.equal(s.buckets[28].avg, 70);
  assert.equal(s.buckets[27].avg, null);
  assert.equal(s.buckets[0].label, 'Nov 2');
  assert.equal(s.buckets[0].avg, 60);
  assert.equal(s.tests.length, 4, 'Nov 1 and Oct 1 are outside the 30 days');
  assert.equal(s.buckets[29].tick, 'Dec 1');
  assert.equal(s.buckets[22].tick, 'Nov 24');
});

t('trend, 6 months: 26 weeks starting on Monday, a test lands in the week that holds it', () => {
  const s = S.trend([test(at(2026, 11, 25), 77), test(at(2026, 11, 23, 0), 79), test(at(2026, 11, 22, 23), 60)], '26', NOW);
  assert.equal(s.buckets.length, 26);
  const w = s.buckets.find((b) => b.label === 'Week of Nov 23');
  assert.deepEqual([w.avg, w.n], [78, 2]);
  const before = s.buckets.find((b) => b.label === 'Week of Nov 16');
  assert.equal(before.avg, 60, 'Sunday night belongs to the week before');
  assert.equal(s.buckets[25].label, 'Week of Nov 30');
});

t('trend, all time: days for a new account, weeks for a few months, months for a long history', () => {
  const few = S.trend([test(at(2026, 11, 20), 50), test(at(2026, 12, 1), 60)], 'all', NOW);
  assert.equal(few.buckets.length, 12);
  assert.equal(few.buckets[0].label, 'Nov 20');
  const some = S.trend([test(at(2026, 8, 3), 40), test(at(2026, 12, 1), 70)], 'all', NOW);
  assert.ok(some.buckets[0].label.startsWith('Week of'));
  assert.ok(some.buckets.length > 15 && some.buckets.length < 25);
  const long = S.trend([test(at(2026, 1, 10), 40), test(at(2026, 6, 10), 55), test(at(2026, 12, 1), 70)], 'all', NOW);
  assert.equal(long.buckets.length, 12);
  assert.equal(long.buckets[0].label, 'Jan 2026');
  assert.equal(long.buckets[11].label, 'Dec 2026');
  assert.equal(long.buckets[11].avg, 70);
  assert.equal(long.tests.length, 3);
  const none = S.trend([], 'all', NOW);
  assert.ok(none.buckets.every((b) => b.avg === null));
});

t('average and change: weighted by tests, and the last third against the first third', () => {
  assert.equal(S.windowAverage([]), null);
  const list = [40, 40, 40, 60, 60, 60, 80, 80, 80].map((w, i) => test(at(2026, 11, 20 + Math.floor(i / 2)), w));
  assert.deepEqual(S.windowAverage(list), { avg: 60, n: 9, days: 5 });
  assert.equal(S.change(list), 40);
  assert.equal(S.change(list.slice(0, 2)), null);
});

t('totals: speed tests only, the streak is zero once the last practice day is before yesterday, since is the first session of any kind', () => {
  const progress = (last, current) => ({ sessions: [test(at(2026, 11, 5), 50), test(at(2026, 10, 1), 20, { mode: 'game' })], achievements: [], keyStats: {}, streak: { current, best: 12, lastPracticeDate: last }, totalTypingTime: 22320, wordsTyped: 1, bestWpm: 50, bestAccuracy: 90 });
  const a = S.totals(progress('2026-12-01', 5), NOW);
  assert.deepEqual([a.tests, a.words, a.seconds, a.streak, a.bestStreak, a.since], [1, 1, 22320, 5, 12, at(2026, 10, 1)]);
  assert.equal(S.totals(progress('2026-11-30', 4), NOW).streak, 4, 'yesterday still counts');
  assert.equal(S.totals(progress('2026-11-28', 4), NOW).streak, 0);
  assert.equal(S.totals(progress('', 0), NOW).streak, 0);
  assert.equal(S.totals({ ...progress('', 0), sessions: [] }, NOW).since, null);
});

t('average accuracy: over speed tests only, whole percent, null with none', () => {
  assert.equal(S.averageAccuracy([]), null);
  assert.equal(S.averageAccuracy([test(1, 50, { accuracy: 97 }), test(2, 60, { accuracy: 94 }), test(3, 70, { accuracy: 20, mode: 'game' })]), 96);
});

t('time typed is written in its two biggest units', () => {
  assert.deepEqual(S.formatTime(20), [{ big: '<1', small: 'm' }]);
  assert.deepEqual(S.formatTime(42 * 60 + 30), [{ big: '42', small: 'm' }]);
  assert.deepEqual(S.formatTime(22320), [{ big: '6', small: 'h' }, { big: '12', small: 'm' }]);
  assert.deepEqual(S.formatTime(150 * 3600), [{ big: '150', small: 'h' }]);
});

t('level: the level of the lifetime best, how far through it, and how much is left to the next', () => {
  assert.deepEqual(S.levelOf(96), { name: 'Pro', pct: 80, nextName: 'Elite', toNext: 4 });
  assert.deepEqual(S.levelOf(20), { name: 'Beginner', pct: 50, nextName: 'Average', toNext: 20 });
  assert.deepEqual(S.levelOf(130), { name: 'Elite', pct: 100, nextName: null, toNext: 0 });
});

t('calendar: five weeks Monday first, the last row holds today, days to come are -1, any session counts as activity', () => {
  const sessions = [test(at(2026, 12, 1, 8), 50), test(at(2026, 12, 1, 9), 60, { mode: 'game' }), test(at(2026, 11, 30), 40, { mode: 'lesson' }), test(at(2026, 11, 3), 40), test(at(2026, 10, 20), 40)];
  const c = S.calendar(sessions, NOW);
  assert.equal(c.days.length, 35);
  assert.equal(new Date(c.days[0].date).getDay(), 1, 'starts on a Monday');
  assert.equal(new Date(c.days[0].date).getTime(), at(2026, 11, 2, 0));
  const todayCell = c.days.find((d) => d.today);
  assert.equal(c.days.indexOf(todayCell), 29);
  assert.equal(todayCell.count, 2);
  assert.equal(c.days[28].count, 1);
  assert.equal(c.days[30].count, -1);
  assert.equal(c.days[34].count, -1);
  assert.equal(c.active, 3, 'Dec 1, Nov 30 and Nov 3 are inside the last 30 days; Oct 20 is not');
  assert.deepEqual([0, 1, 2, 3, 4, 6, 7, 20].map(S.heat), [0, 1, 2, 2, 3, 3, 4, 4]);
});

t('weak keys: most mistakes first, rare keys with fewer than 20 presses are ignored, at most four', () => {
  const k = (key, total, wrong) => [key, { key, totalPresses: total, correctPresses: total - wrong, incorrectPresses: wrong, averageTime: 200, lastPracticed: 1 }];
  const stats = Object.fromEntries([k('q', 100, 14), k('z', 60, 9), k('p', 300, 9), k('b', 80, 6), k('x', 30, 2), k('j', 10, 5), k('a', 500, 0), k('Enter', 90, 20)]);
  assert.deepEqual(S.weakKeys(stats).map((w) => w.key), ['q', 'z', 'p', 'b']);
  assert.deepEqual(S.weakKeys(stats, 2).map((w) => [w.key, w.errors, w.presses]), [['q', 14, 100], ['z', 9, 60]]);
  assert.deepEqual(S.weakKeys({}), []);
});

// Found in the post-release audit: damaged saved data must not crash the panel on the main page.
t('weak keys: entries with a missing or non-text key, or missing numbers, are skipped instead of crashing', () => {
  const good = { key: 'q', totalPresses: 100, correctPresses: 86, incorrectPresses: 14, averageTime: 200, lastPracticed: 1 };
  const stats = { a: { totalPresses: 50, incorrectPresses: 9 }, b: { key: 7, totalPresses: 50, incorrectPresses: 9 }, c: null, d: {}, e: { key: 'z' }, q: good };
  assert.deepEqual(S.weakKeys(stats).map((w) => w.key), ['q']);
  assert.deepEqual(S.weakKeys(null), []);
});

console.log(`\n${n} passed`);
