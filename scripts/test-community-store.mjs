// Run: npm run test:community-store (in-memory Postgres, no server, no Docker)
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { eq } from 'drizzle-orm';

const schema = await import('../src/lib/db/schema.ts');

let n = 0;
const t = async (name, fn) => { await fn(); n++; console.log('ok -', name); };

const client = new PGlite();
for (const f of readdirSync('drizzle').filter((x) => x.endsWith('.sql')).sort()) {
  for (const stmt of readFileSync('drizzle/' + f, 'utf8').split('--> statement-breakpoint')) if (stmt.trim()) await client.exec(stmt);
}
const db = drizzle(client, { schema });

const NOW = new Date(Date.UTC(2026, 11, 2, 12, 0)); // Wednesday 2 Dec 2026, 12:00 UTC
const rejects = async (fn, code) => {
  try { await fn(); } catch (e) {
    const got = e?.code ?? e?.cause?.code;
    if (code) assert.equal(got, code, `expected ${code}, got ${got}: ${e?.message}`);
    return;
  }
  assert.fail('expected the statement to be rejected');
};

// A user and a typist (the public side of a member), created straight in the tables.
const makeTypist = async (id) => {
  await db.insert(schema.user).values({ id: 'u-' + id, name: id, email: id + '@example.com', emailVerified: true });
  const [row] = await db.insert(schema.typist).values({ id: 't-' + id, userId: 'u-' + id, username: id }).returning();
  return row;
};
const makePost = async (typistId, id, over = {}) => {
  const [row] = await db.insert(schema.communityPost).values({ id, typistId, topic: 'tips', body: 'hello there', ...over }).returning();
  return row;
};

await t('a report must point at exactly one of a post or a reply', async () => {
  const a = await makeTypist('ann'); const b = await makeTypist('bob');
  const post = await makePost(a.id, 'p1');
  const [reply] = await db.insert(schema.communityReply).values({ id: 'r1', postId: post.id, typistId: a.id, body: 'a reply' }).returning();
  await rejects(() => db.insert(schema.communityReport).values({ id: 'x1', reporterTypistId: b.id, reason: 'Spam or links' }), '23514');
  await rejects(() => db.insert(schema.communityReport).values({ id: 'x2', postId: post.id, replyId: reply.id, reporterTypistId: b.id, reason: 'Spam or links' }), '23514');
  await db.insert(schema.communityReport).values({ id: 'x3', postId: post.id, reporterTypistId: b.id, reason: 'Spam or links' });
  await db.insert(schema.communityReport).values({ id: 'x4', replyId: reply.id, reporterTypistId: b.id, reason: 'Off-topic' });
});

await t('one report per reporter per post, and per reply', async () => {
  const b = (await db.select().from(schema.typist).where(eq(schema.typist.username, 'bob')))[0];
  await rejects(() => db.insert(schema.communityReport).values({ id: 'x5', postId: 'p1', reporterTypistId: b.id, reason: 'Off-topic' }), '23505');
  await rejects(() => db.insert(schema.communityReport).values({ id: 'x6', replyId: 'r1', reporterTypistId: b.id, reason: 'Off-topic' }), '23505');
});

await t('deleting a post deletes its replies, likes and reports', async () => {
  const a = (await db.select().from(schema.typist).where(eq(schema.typist.username, 'ann')))[0];
  await db.insert(schema.communityLike).values({ postId: 'p1', typistId: a.id });
  await rejects(() => db.insert(schema.communityLike).values({ postId: 'p1', typistId: a.id }), '23505');
  await db.delete(schema.communityPost).where(eq(schema.communityPost.id, 'p1'));
  assert.equal((await db.select().from(schema.communityReply)).length, 0);
  assert.equal((await db.select().from(schema.communityLike)).length, 0);
  assert.equal((await db.select().from(schema.communityReport)).length, 0);
});

await t('a new post starts visible with no hide time, and a deleted account keeps its post', async () => {
  const c = await makeTypist('cat');
  const post = await makePost(c.id, 'p2');
  assert.equal(post.status, 'visible');
  assert.equal(post.hiddenAt, null);
  assert.equal(post.scoreId, null);
  await db.update(schema.typist).set({ status: 'deleted', deletedAt: NOW, userId: null }).where(eq(schema.typist.id, c.id));
  assert.equal((await db.select().from(schema.communityPost).where(eq(schema.communityPost.id, 'p2'))).length, 1);
});

// ---------------------------------------------------------------- creating posts and replies (Task 3)
const S = await import('../src/lib/leaderboard/store.ts');
const C = await import('../src/lib/community/store.ts');
const DAY = 86_400_000;
const at = (ms) => new Date(NOW.getTime() + ms);
// A logged-in member: a user, their typist (made the way the site makes it) with a chosen age, and some counted scores.
const member = async (id, { ageDays = 30, scores = 0 } = {}) => {
  const u = { id: 'u-' + id, name: id };
  await db.insert(schema.user).values({ id: u.id, name: id, email: id + '@example.com', emailVerified: true });
  const ty = await S.ensureTypist(db, u);
  await db.update(schema.typist).set({ createdAt: new Date(NOW.getTime() - ageDays * DAY) }).where(eq(schema.typist.id, ty.id));
  for (let i = 0; i < scores; i++) {
    await db.insert(schema.score).values({ id: `sc-${id}-${i}`, typistId: ty.id, runId: `run-${id}-${i}`, wpm: 60 + i, accuracy: 97, seconds: 60, textMode: 'standard', textLevel: 3, createdAt: new Date(NOW.getTime() - (i + 1) * 3_600_000) });
  }
  return { u, ty };
};
const post = (m, over = {}, now = NOW) => C.createPost(db, m.u, { body: 'Hello typists, how is practice going', topic: 'tips', ...over }, now);

await t('a member can post, and the post starts visible at the server time', async () => {
  const m = await member('poster');
  const r = await post(m);
  assert.equal(r.ok, true);
  const [row] = await db.select().from(schema.communityPost).where(eq(schema.communityPost.id, r.id));
  assert.equal(row.status, 'visible');
  assert.equal(row.typistId, m.ty.id);
  assert.equal(row.createdAt.getTime(), NOW.getTime());
});
await t('empty, too long, wrong topic and non-text input are refused', async () => {
  const m = await member('checker');
  assert.equal((await post(m, { body: ' a ' })).reason, 'empty');
  assert.equal((await post(m, { body: 'x'.repeat(501) })).reason, 'too_long');
  assert.equal((await post(m, { topic: 'news' })).reason, 'bad_topic');
  assert.equal((await post(m, { body: 42 })).reason, 'bad_input');
  assert.equal((await db.select().from(schema.communityPost).where(eq(schema.communityPost.typistId, m.ty.id))).length, 0);
});
await t('links are refused for an account under 7 days and allowed after that', async () => {
  const young = await member('young', { ageDays: 3 });
  const old = await member('elder', { ageDays: 8 });
  assert.equal((await post(young, { body: 'visit fast-money.example today' })).reason, 'link_not_allowed');
  assert.equal((await post(old, { body: 'visit fast-money.example today' })).ok, true);
});
await t('one post a minute: the second is refused at 59 seconds and accepted at 60', async () => {
  const m = await member('speedy');
  assert.equal((await post(m, { body: 'first post here' })).ok, true);
  assert.equal((await post(m, { body: 'second post here' }, at(59_000))).reason, 'rate_limited');
  assert.equal((await post(m, { body: 'second post here' }, at(60_000))).ok, true);
});
await t('ten posts in 24 hours at most', async () => {
  const m = await member('busy');
  for (let i = 0; i < 10; i++) assert.equal((await post(m, { body: 'busy post number ' + i }, at(i * 61_000))).ok, true, 'post ' + i);
  assert.equal((await post(m, { body: 'busy post number eleven' }, at(11 * 61_000))).reason, 'rate_limited');
  assert.equal((await post(m, { body: 'busy post next day' }, at(DAY + 11 * 61_000))).ok, true);
});
await t('the same text twice inside 24 hours is a duplicate, and fine a day later', async () => {
  const m = await member('echo');
  assert.equal((await post(m, { body: 'same words every time' })).ok, true);
  assert.equal((await post(m, { body: 'same words every time' }, at(120_000))).reason, 'duplicate');
  assert.equal((await post(m, { body: 'same words every time' }, at(25 * 3_600_000))).ok, true);
});
await t('an attached run must be the member\'s own score', async () => {
  const a = await member('runner', { scores: 1 });
  await member('other', { scores: 1 });
  assert.equal((await post(a, { scoreId: 'sc-other-0', topic: 'runs' })).reason, 'not_your_score');
  assert.equal((await post(a, { scoreId: 'no-such-score', topic: 'runs' }, at(61_000))).reason, 'not_your_score');
  const ok = await post(a, { scoreId: 'sc-runner-0', topic: 'runs' }, at(122_000));
  assert.equal(ok.ok, true);
  const [row] = await db.select().from(schema.communityPost).where(eq(schema.communityPost.id, ok.id));
  assert.equal(row.scoreId, 'sc-runner-0');
});
await t('a member can reply to a visible post only, with the same link and speed rules', async () => {
  const author = await member('author');
  const replier = await member('replier');
  const fresh = await member('freshman', { ageDays: 2 });
  const p = await post(author);
  await db.insert(schema.communityPost).values({ id: 'hid1', typistId: author.ty.id, topic: 'tips', body: 'hidden text', status: 'hidden', hiddenAt: NOW });
  assert.equal((await C.createReply(db, replier.u, 'hid1', 'nice try', NOW)).reason, 'not_found');
  assert.equal((await C.createReply(db, replier.u, 'no-such-post', 'nice try', NOW)).reason, 'not_found');
  assert.equal((await C.createReply(db, replier.u, p.id, 'x'.repeat(301), NOW)).reason, 'too_long');
  assert.equal((await C.createReply(db, fresh.u, p.id, 'see site.com', NOW)).reason, 'link_not_allowed');
  assert.equal((await C.createReply(db, replier.u, p.id, 'good question', NOW)).ok, true);
  assert.equal((await C.createReply(db, replier.u, p.id, 'another thought', at(14_000))).reason, 'rate_limited');
  assert.equal((await C.createReply(db, replier.u, p.id, 'another thought', at(15_000))).ok, true);
});
await t('three hidden items in 30 days pause posting and replying until 7 days after the newest', async () => {
  const m = await member('muted');
  const other = await member('bystander');
  const p = await post(other);
  await db.insert(schema.communityPost).values([
    { id: 'm1', typistId: m.ty.id, topic: 'tips', body: 'bad one', status: 'hidden', hiddenAt: at(-2 * DAY), createdAt: at(-3 * DAY) },
    { id: 'm2', typistId: m.ty.id, topic: 'tips', body: 'bad two', status: 'hidden', hiddenAt: at(-5 * DAY), createdAt: at(-6 * DAY) },
  ]);
  await db.insert(schema.communityReply).values({ id: 'mr1', postId: p.id, typistId: m.ty.id, body: 'bad reply', status: 'hidden', hiddenAt: at(-9 * DAY), createdAt: at(-10 * DAY) });
  const expectUntil = at(-2 * DAY + 7 * DAY).toISOString();
  const a = await post(m, { body: 'let me back in' });
  assert.equal(a.reason, 'posting_paused');
  assert.equal(a.until, expectUntil);
  const b = await C.createReply(db, m.u, p.id, 'let me reply', NOW);
  assert.equal(b.reason, 'posting_paused');
  assert.equal(b.until, expectUntil);
  assert.equal((await post(m, { body: 'let me back in later' }, at(6 * DAY))).ok, true, 'the pause is over 7 days after the newest hide');
});

console.log(`\n${n} passed`);
