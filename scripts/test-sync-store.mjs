// Run: npm run test:sync-store (in-memory Postgres, no server, no Docker)
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { eq } from 'drizzle-orm';

const schema = await import('../src/lib/db/schema.ts');
const { loadProgress, saveMerged, deleteProgress } = await import('../src/lib/sync/store.ts');
const { emptySyncData, LIMITS } = await import('../src/lib/sync/merge.ts');

let n = 0;
const t = async (name, fn) => { await fn(); n++; console.log('ok -', name); };

const client = new PGlite();
for (const f of readdirSync('drizzle').filter((x) => x.endsWith('.sql')).sort()) {
  for (const stmt of readFileSync('drizzle/' + f, 'utf8').split('--> statement-breakpoint')) if (stmt.trim()) await client.exec(stmt);
}
const db = drizzle(client, { schema });
const addUser = async (id) => db.insert(schema.user).values({ id, name: id, email: id + '@example.com', emailVerified: true });
await addUser('u1');
await addUser('u2');

const session = (id, date, wpm) => ({ id, date, wpm, accuracy: 95, correctChars: 250, incorrectChars: 5, totalChars: 255, duration: 60, mode: 'speed-test' });
const device = (id, date, wpm, over = {}) => ({
  ...emptySyncData(),
  progress: { sessions: [session(id, date, wpm)], achievements: [], keyStats: {}, streak: { current: 1, best: 1, lastPracticeDate: '2026-11-2' + (date % 8) }, totalTypingTime: 60, wordsTyped: 50, bestWpm: wpm, bestAccuracy: 95, ...over },
});
const row = async (id) => (await db.select().from(schema.userProgress).where(eq(schema.userProgress.userId, id)))[0];

await t('a new account has no progress yet: empty data, version 0', async () => {
  const r = await loadProgress(db, 'u1');
  assert.equal(r.version, 0);
  assert.deepEqual(r.data, emptySyncData());
});
await t('first save from a device: stored, version 1, summary columns filled', async () => {
  const r = await saveMerged(db, 'u1', device('p1', 1000, 62));
  assert.equal(r.version, 1);
  assert.equal(r.data.progress.sessions.length, 1);
  const x = await row('u1');
  assert.equal(x.version, 1);
  assert.equal(x.bestWpm, 62);
  assert.equal(x.totalTests, 1);
  assert.equal(x.schemaVersion, 1);
});
await t('saving the same thing again changes nothing: the version stays', async () => {
  const r = await saveMerged(db, 'u1', device('p1', 1000, 62));
  assert.equal(r.version, 1);
  assert.equal((await row('u1')).version, 1);
});
await t('a second device adds to the account instead of replacing it', async () => {
  const r = await saveMerged(db, 'u1', device('l1', 2000, 71));
  assert.equal(r.version, 2);
  assert.deepEqual(r.data.progress.sessions.map((s) => s.id), ['p1', 'l1']);
  const x = await row('u1');
  assert.equal(x.bestWpm, 71);
  assert.equal(x.totalTests, 2);
});
await t('the account answers a load with the combined progress', async () => {
  const r = await loadProgress(db, 'u1');
  assert.equal(r.version, 2);
  assert.equal(r.data.progress.bestWpm, 71);
});
await t('six devices saving at the same moment all keep their changes', async () => {
  await Promise.all(Array.from({ length: 6 }, (_, i) => saveMerged(db, 'u1', device('d' + i, 3000 + i, 40 + i))));
  const r = await loadProgress(db, 'u1');
  const ids = r.data.progress.sessions.map((s) => s.id).sort();
  assert.deepEqual(ids, ['d0', 'd1', 'd2', 'd3', 'd4', 'd5', 'l1', 'p1']);
  assert.equal((await row('u1')).totalTests, 8);
});
await t('accounts are separate: another user sees none of it', async () => {
  const r = await loadProgress(db, 'u2');
  assert.deepEqual(r.data, emptySyncData());
  await saveMerged(db, 'u2', device('z1', 9000, 30));
  assert.equal((await loadProgress(db, 'u1')).data.progress.sessions.some((s) => s.id === 'z1'), false);
});
await t('unreadable stored data is treated as empty and the next save repairs it', async () => {
  await db.update(schema.userProgress).set({ data: { schemaVersion: 99, junk: true } }).where(eq(schema.userProgress.userId, 'u2'));
  assert.deepEqual((await loadProgress(db, 'u2')).data, emptySyncData());
  const r = await saveMerged(db, 'u2', device('z2', 9500, 33));
  assert.equal(r.data.progress.sessions.length, 1);
});
await t('reset: removes only this account\'s saved progress, the account stays, and a later save starts clean', async () => {
  await deleteProgress(db, 'u2');
  assert.equal((await db.select().from(schema.userProgress).where(eq(schema.userProgress.userId, 'u2'))).length, 0);
  assert.equal((await db.select().from(schema.user).where(eq(schema.user.id, 'u2'))).length, 1);
  assert.equal((await db.select().from(schema.userProgress).where(eq(schema.userProgress.userId, 'u1'))).length, 1, 'another account is untouched');
  assert.deepEqual((await loadProgress(db, 'u2')).data, emptySyncData());
  const r = await saveMerged(db, 'u2', device('z3', 9800, 36));
  assert.deepEqual(r.data.progress.sessions.map((s) => s.id), ['z3']);
  await deleteProgress(db, 'nobody'); // a missing row is not an error
});
await t('deleting the account removes its progress', async () => {
  await db.delete(schema.user).where(eq(schema.user.id, 'u1'));
  assert.equal((await db.select().from(schema.userProgress).where(eq(schema.userProgress.userId, 'u1'))).length, 0);
  assert.equal((await db.select().from(schema.userProgress)).length, 1);
});

// ---------------------------------------------------------------- the full history (typing_session)
const rowsOf = async (id) => db.select().from(schema.typingSession).where(eq(schema.typingSession.userId, id));
const curve = { speed: [1, 2], raw: [1, 2], errors: [0, 0], seconds: 2, consistency: 90, spots: [] };
const many = (from, count, over = {}) => Array.from({ length: count }, (_, i) => ({ ...session('h' + (from + i), 100000 + (from + i), 50 + ((from + i) % 40)), ...over }));
const bulk = (sessions) => ({ ...emptySyncData(), progress: { sessions, achievements: [], keyStats: {}, streak: { current: 1, best: 1, lastPracticeDate: '2026-11-28' }, totalTypingTime: 60, wordsTyped: 50, bestWpm: 90, bestAccuracy: 95 } });
await addUser('h1');

await t('history: every run is stored in its own table, one row each, with its numbers', async () => {
  await saveMerged(db, 'h1', device('r1', 5000, 70));
  const rows = await rowsOf('h1');
  assert.equal(rows.length, 1);
  assert.equal(rows[0].id, 'r1');
  assert.equal(rows[0].date, 5000);
  assert.equal(rows[0].wpm, 70);
  assert.equal(rows[0].mode, 'speed-test');
  assert.equal(rows[0].run, null);
});
await t('history: saving the same runs again changes nothing (no duplicates)', async () => {
  await saveMerged(db, 'h1', device('r1', 5000, 70));
  await saveMerged(db, 'h1', device('r1', 5000, 70));
  assert.equal((await rowsOf('h1')).length, 1);
});
await t('history: nothing is dropped at 1,000: 1,500 runs are all kept, the device window is still 1,000, and the speed test count is the real total', async () => {
  const r = await saveMerged(db, 'h1', bulk(many(0, 1500)));
  const rows = await rowsOf('h1');
  assert.equal(rows.length, 1501); // 1,500 plus r1
  assert.equal(r.data.progress.sessions.length, LIMITS.sessions);
  assert.equal((await row('h1')).totalTests, 1501);
});
await t('history: an old run that arrives later from another device is added, not lost', async () => {
  const before = (await rowsOf('h1')).length;
  await saveMerged(db, 'h1', bulk([session('old-phone', 1, 33)]));
  assert.equal((await rowsOf('h1')).length, before + 1);
  assert.ok((await rowsOf('h1')).some((x) => x.id === 'old-phone' && x.wpm === 33));
});
await t('history: games and lessons are kept too, with their mode; only speed tests count in the total', async () => {
  const before = (await row('h1')).totalTests;
  await saveMerged(db, 'h1', bulk([{ ...session('g1', 200000, 20), mode: 'game', modeDetail: 'falling-words' }, { ...session('l1', 200001, 40), mode: 'lesson', modeDetail: 'Lesson 3' }]));
  const g = (await rowsOf('h1')).find((x) => x.id === 'g1');
  assert.equal(g.mode, 'game');
  assert.equal(g.modeDetail, 'falling-words');
  assert.equal((await row('h1')).totalTests, before);
});
await t('history: only the newest 50 runs keep their curves; a later copy without a curve never erases one', async () => {
  await addUser('h2');
  await saveMerged(db, 'h2', bulk(many(0, 60, { run: curve })));
  const withCurve = (await rowsOf('h2')).filter((x) => x.run !== null);
  assert.equal(withCurve.length, LIMITS.storedCurves);
  assert.ok(withCurve.every((x) => x.date >= 100010), 'the 50 newest');
  await saveMerged(db, 'h2', bulk(many(10, 50))); // the same newest runs, now without curves
  assert.equal((await rowsOf('h2')).filter((x) => x.run !== null).length, LIMITS.storedCurves);
});
await t('history: a run first saved without its curve gets it when the copy with the curve arrives', async () => {
  await addUser('h3');
  await saveMerged(db, 'h3', bulk([session('c1', 7000, 66)]));
  assert.equal((await rowsOf('h3'))[0].run, null);
  await saveMerged(db, 'h3', bulk([{ ...session('c1', 7000, 66), run: curve }]));
  assert.deepEqual((await rowsOf('h3'))[0].run, curve);
});
await t('history: accounts are separate, and a reset removes this account\'s history too', async () => {
  const other = (await rowsOf('h2')).length;
  await deleteProgress(db, 'h1');
  assert.equal((await rowsOf('h1')).length, 0);
  assert.equal((await rowsOf('h2')).length, other, 'another account keeps its history');
});
await t('history: deleting the account removes its history', async () => {
  await db.delete(schema.user).where(eq(schema.user.id, 'h3'));
  assert.equal((await rowsOf('h3')).length, 0);
});

// ---------------------------------------------------------------- the one-time copy of existing accounts (migration 0003)
await t('migration: runs saved before the table existed are copied once, safely repeated, nothing else touched', async () => {
  const old = new PGlite();
  const files = readdirSync('drizzle').filter((x) => x.endsWith('.sql')).sort();
  const apply = async (f) => { for (const stmt of readFileSync('drizzle/' + f, 'utf8').split('--> statement-breakpoint')) if (stmt.trim()) await old.exec(stmt); };
  for (const f of files.filter((x) => x < '0003')) await apply(f);
  await old.exec(`insert into "user" (id, name, email, email_verified) values ('m1','m1','m1@example.com',true), ('m2','m2','m2@example.com',true)`);
  const data = JSON.stringify({
    schemaVersion: 1,
    progress: { sessions: [
      { id: 'a', date: 1700000000000, wpm: 55.5, accuracy: 97, correctChars: 270, incorrectChars: 8, totalChars: 278, duration: 60, mode: 'speed-test' },
      { id: 'b', date: 1700000100000, wpm: 30, accuracy: 90, correctChars: 100, incorrectChars: 10, totalChars: 110, duration: 30, mode: 'lesson', modeDetail: 'Lesson 2', run: { speed: [1], raw: [1], errors: [0], seconds: 1, consistency: 80, spots: [] } },
    ] },
  });
  await old.query(`insert into user_progress (user_id, data) values ('m1', $1::jsonb)`, [data]);
  await old.query(`insert into user_progress (user_id, data) values ('m2', '{}'::jsonb)`); // an account with nothing saved yet
  const rowsNow = async () => (await old.query('select * from typing_session order by user_id, id')).rows;
  for (const f of files.filter((x) => x >= '0003')) await apply(f);
  const r = await rowsNow();
  assert.equal(r.length, 2);
  assert.deepEqual(r.map((x) => [x.user_id, x.id, Number(x.date), x.wpm, x.mode, x.mode_detail]), [['m1', 'a', 1700000000000, 55.5, 'speed-test', null], ['m1', 'b', 1700000100000, 30, 'lesson', 'Lesson 2']]);
  assert.equal(r[0].run, null);
  assert.ok(r[1].run && r[1].run.speed.length === 1);
  // running the copy again (the INSERT part of the file) adds nothing
  const sql = readFileSync('drizzle/0003_typing_sessions.sql', 'utf8').split('--> statement-breakpoint').pop();
  await old.exec(sql);
  assert.equal((await rowsNow()).length, 2);
  assert.equal((await old.query(`select count(*)::int as n from user_progress`)).rows[0].n, 2, 'user_progress untouched');
  await old.close();
});

console.log(`\n${n} passed`);
await client.close();
