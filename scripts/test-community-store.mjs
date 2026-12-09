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

// ---------------------------------------------------------------- reports and the automatic hide (Task 4)
const voter = (id) => member(id, { ageDays: 2, scores: 1 }); // an eligible reporter
const report = (m, target, reason = 'Spam or links', now = NOW) => C.reportTarget(db, m.u, { ...target, reason }, now);
const postRow = async (id) => (await db.select().from(schema.communityPost).where(eq(schema.communityPost.id, id)))[0];
const reportCount = async (postId) => (await db.select().from(schema.communityReport).where(eq(schema.communityReport.postId, postId))).length;
const newPost = async (authorId) => { const a = await member(authorId); return { a, id: (await post(a)).id }; };

await t('the third report from three eligible members hides the post at once', async () => {
  const { id } = await newPost('victim1');
  const [v1, v2, v3] = [await voter('v1a'), await voter('v1b'), await voter('v1c')];
  assert.deepEqual(await report(v1, { postId: id }), { ok: true, hidden: false });
  assert.deepEqual(await report(v2, { postId: id }), { ok: true, hidden: false });
  assert.equal((await postRow(id)).status, 'visible');
  assert.deepEqual(await report(v3, { postId: id }, 'Spam or links', at(5_000)), { ok: true, hidden: true });
  const row = await postRow(id);
  assert.equal(row.status, 'hidden');
  assert.equal(row.hiddenAt.getTime(), at(5_000).getTime());
});
await t('members who are too new, have no counted test, or are deleted cannot report, and their try is not recorded', async () => {
  const { id } = await newPost('victim2');
  const young = await member('young2', { ageDays: 0.5, scores: 1 });
  const noScore = await member('noscore2', { ageDays: 2, scores: 0 });
  const gone = await voter('gone2');
  await db.update(schema.typist).set({ status: 'deleted' }).where(eq(schema.typist.id, gone.ty.id));
  for (const m of [young, noScore, gone]) assert.equal((await report(m, { postId: id })).reason, 'not_eligible_to_report');
  assert.equal(await reportCount(id), 0);
});
await t('you cannot report your own post, and you cannot report twice', async () => {
  const { a, id } = await newPost('victim3');
  assert.equal((await report(a, { postId: id })).reason, 'own_post');
  const v = await voter('v3a');
  assert.equal((await report(v, { postId: id })).ok, true);
  assert.equal((await report(v, { postId: id })).reason, 'already_reported');
  assert.equal(await reportCount(id), 1);
});
await t('a hidden, deleted or unknown post cannot be reported', async () => {
  const { id } = await newPost('victim4');
  const v = await voter('v4a');
  await db.update(schema.communityPost).set({ status: 'hidden', hiddenAt: NOW }).where(eq(schema.communityPost.id, id));
  assert.equal((await report(v, { postId: id })).reason, 'not_found');
  await db.update(schema.communityPost).set({ status: 'deleted' }).where(eq(schema.communityPost.id, id));
  assert.equal((await report(v, { postId: id })).reason, 'not_found');
  assert.equal((await report(v, { postId: 'no-such-post' })).reason, 'not_found');
});
await t('five reports a day at most: the sixth is rate limited', async () => {
  const v = await voter('busyreporter');
  const ids = [];
  for (let i = 0; i < 6; i++) ids.push((await newPost('target6' + i)).id);
  for (let i = 0; i < 5; i++) assert.equal((await report(v, { postId: ids[i] })).ok, true, 'report ' + i);
  assert.equal((await report(v, { postId: ids[5] })).reason, 'rate_limited');
  assert.equal((await report(v, { postId: ids[5] }, 'Spam or links', at(DAY + 1000))).ok, true);
});
await t('a bad reason, no target, or two targets is bad input', async () => {
  const { id } = await newPost('victim7');
  const v = await voter('v7a');
  assert.equal((await report(v, { postId: id }, 'because')).reason, 'bad_input');
  assert.equal((await report(v, {})).reason, 'bad_input');
  assert.equal((await report(v, { postId: id, replyId: 'r' })).reason, 'bad_input');
  assert.equal((await report(v, { postId: 42 })).reason, 'bad_input');
});
await t('a reply is hidden by three reports the same way, and its post stays visible', async () => {
  const { id } = await newPost('victim8');
  const replier = await member('replier8');
  const r = await C.createReply(db, replier.u, id, 'a rude reply', NOW);
  const [a, b, c] = [await voter('v8a'), await voter('v8b'), await voter('v8c')];
  assert.equal((await report(a, { replyId: r.id })).hidden, false);
  assert.equal((await report(b, { replyId: r.id })).hidden, false);
  assert.equal((await report(c, { replyId: r.id }, 'Rude or abusive', at(1000))).hidden, true);
  const [reply] = await db.select().from(schema.communityReply).where(eq(schema.communityReply.id, r.id));
  assert.equal(reply.status, 'hidden');
  assert.equal(reply.hiddenAt.getTime(), at(1000).getTime());
  assert.equal((await postRow(id)).status, 'visible');
});
await t('two members sending the third and fourth report together hide the post exactly once', async () => {
  const { id } = await newPost('victim9');
  const [a, b, c, d] = [await voter('v9a'), await voter('v9b'), await voter('v9c'), await voter('v9d')];
  await report(a, { postId: id }); await report(b, { postId: id });
  const results = await Promise.all([report(c, { postId: id }, 'Spam or links', at(1000)), report(d, { postId: id }, 'Spam or links', at(2000))]);
  assert.equal(results.filter((r) => r.ok && r.hidden).length, 1, 'exactly one request does the hiding');
  const row = await postRow(id);
  assert.equal(row.status, 'hidden');
  assert.ok([at(1000).getTime(), at(2000).getTime()].includes(row.hiddenAt.getTime()), 'hidden_at was set once, by the request that hid it');
  assert.equal(await reportCount(id), 3, 'the late report on an already hidden post is not recorded');
});

// ---------------------------------------------------------------- reading: feed, replies, last run (Task 5)
// These tests read the 'help' topic (and 'offtopic' for paging) so the posts made above do not get in the way.
const helpPost = (m, body, ms, over = {}) => post(m, { body, topic: 'help', ...over }, at(ms));
const feed = (viewer, q = {}) => C.listPosts(db, viewer ? viewer.u.id : null, { topic: 'help', ...q }, NOW);
const find = (res, id) => res.posts.find((p) => p.id === id);

const ra = await member('rauthor', { scores: 1 }); // one counted score of 60 WPM: Skilled
const rb = await member('rnoscore');
const rv = await member('rviewer');
const rp1 = await helpPost(ra, 'a visible question about home row', 1000);
const rp2 = await helpPost(rb, 'another visible question', 2000);

await t('a guest and another member see the same visible posts; the guest has no personal flags', async () => {
  const guest = await feed(null);
  const other = await feed(rv);
  assert.deepEqual(guest.posts.map((p) => p.id), other.posts.map((p) => p.id));
  assert.deepEqual(guest.posts.map((p) => p.id), [rp2.id, rp1.id], 'newest first');
  const g = find(guest, rp1.id);
  assert.deepEqual([g.iHelped, g.iReported, g.author.isMine], [false, false, false]);
  assert.equal(g.status, 'visible');
  assert.equal(g.body, 'a visible question about home row');
});
await t('the author level comes from the best counted speed, and no score means no level', async () => {
  const res = await feed(null);
  assert.deepEqual([find(res, rp1.id).author.username, find(res, rp1.id).author.level, find(res, rp1.id).author.levelIndex], ['rauthor', 'Skilled', 2]);
  assert.deepEqual([find(res, rp2.id).author.level, find(res, rp2.id).author.levelIndex], [null, null]);
});
await t('likes, replies, own post and own report show up for the member who made them', async () => {
  await db.insert(schema.communityLike).values({ postId: rp1.id, typistId: rv.ty.id });
  await db.insert(schema.communityLike).values({ postId: rp1.id, typistId: rb.ty.id });
  await C.createReply(db, rv.u, rp1.id, 'I would start slow', at(3000));
  const voterA = await voter('rvoter');
  assert.equal((await report(voterA, { postId: rp2.id })).ok, true);
  const mine = find(await feed(rv), rp1.id);
  assert.deepEqual([mine.helpful, mine.replies, mine.iHelped, mine.iReported, mine.author.isMine], [2, 1, true, false, false]);
  const asAuthor = find(await feed(ra), rp1.id);
  assert.deepEqual([asAuthor.author.isMine, asAuthor.iHelped], [true, false]);
  assert.equal(find(await feed(voterA), rp2.id).iReported, true);
  assert.equal(find(await feed(null), rp2.id).iReported, false);
});
await t('a hidden post shows no text to a guest or another member, and its own text to its author', async () => {
  const hid = await helpPost(ra, 'secret words only the author may read', 70_000);
  await db.update(schema.communityPost).set({ status: 'hidden', hiddenAt: at(5000) }).where(eq(schema.communityPost.id, hid.id));
  const guest = await feed(null);
  const other = await feed(rv);
  const author = await feed(ra);
  for (const res of [guest, other]) {
    const p = find(res, hid.id);
    assert.equal(p.status, 'hidden');
    assert.equal(p.body, null);
    assert.equal(p.run, null);
    assert.equal(p.helpful, 0);
    assert.equal(p.replies, 0);
    assert.ok(!JSON.stringify(res).includes('secret words'), 'the text is nowhere in the response');
  }
  assert.equal(find(author, hid.id).body, 'secret words only the author may read');
  assert.equal(await C.listReplies(db, rv.u.id, hid.id), null, 'replies under a hidden post are not shown');
});
await t('deleted posts are left out, and a deleted account shows as deleted user with no name or level', async () => {
  const gone = await member('rgone', { scores: 2 });
  const p = await helpPost(gone, 'a post from someone who will leave', 6000);
  const del = await helpPost(gone, 'a post that is deleted', 6000 + 61_000);
  await db.update(schema.communityPost).set({ status: 'deleted', body: '' }).where(eq(schema.communityPost.id, del.id));
  await db.update(schema.typist).set({ status: 'deleted', deletedAt: NOW, userId: null }).where(eq(schema.typist.id, gone.ty.id));
  const res = await feed(null);
  assert.equal(find(res, del.id), undefined);
  const shown = find(res, p.id);
  assert.deepEqual(shown.author, { username: null, level: null, levelIndex: null, deleted: true, isMine: false });
  assert.equal(shown.body, 'a post from someone who will leave');
});
await t('an attached run shows the stored numbers', async () => {
  const runner = await member('rrunner', { scores: 1 });
  const p = await helpPost(runner, 'my best run so far', 7000, { scoreId: 'sc-rrunner-0' });
  assert.deepEqual(find(await feed(null), p.id).run, { wpm: 60, accuracy: 97, seconds: 60, textMode: 'standard' });
});
await t('sorting by most helpful puts the most marked post first', async () => {
  const res = await feed(null, { sort: 'top' });
  assert.equal(res.posts[0].id, rp1.id);
  assert.ok(res.posts[0].helpful >= res.posts[1].helpful);
});
await t('an unknown topic, sort or cursor falls back to defaults instead of failing', async () => {
  const res = await C.listPosts(db, null, { topic: 'news', sort: 'sideways', before: 'not~a~cursor~at all' }, NOW);
  assert.ok(res.posts.length > 0);
  assert.equal(res.posts[0].createdAt >= res.posts[res.posts.length - 1].createdAt, true);
});
await t('paging: 25 posts come as 20 and then 5, with no overlap and no gap', async () => {
  const authors = [await member('pg1'), await member('pg2'), await member('pg3')];
  const ids = [];
  for (let i = 0; i < 25; i++) ids.push((await post(authors[i % 3], { body: 'paging post number ' + i, topic: 'offtopic' }, at(10_000 + i * 61_000))).id);
  const page1 = await C.listPosts(db, null, { topic: 'offtopic' }, NOW);
  assert.equal(page1.posts.length, 20);
  assert.ok(page1.nextCursor);
  const page2 = await C.listPosts(db, null, { topic: 'offtopic', before: page1.nextCursor }, NOW);
  assert.equal(page2.posts.length, 5);
  assert.equal(page2.nextCursor, null);
  assert.deepEqual([...page1.posts, ...page2.posts].map((p) => p.id), [...ids].reverse());
  const top1 = await C.listPosts(db, null, { topic: 'offtopic', sort: 'top' }, NOW);
  const top2 = await C.listPosts(db, null, { topic: 'offtopic', sort: 'top', before: top1.nextCursor }, NOW);
  assert.equal(new Set([...top1.posts, ...top2.posts].map((p) => p.id)).size, 25, 'the most-helpful paging also has no overlap');
});
await t('replies come oldest first, hidden ones lose their text, and an unknown post gives null', async () => {
  const p = await helpPost(rb, 'a question with several answers', 9000_000);
  const r1 = await C.createReply(db, rv.u, p.id, 'first answer', at(9000_000));
  const r2 = await C.createReply(db, ra.u, p.id, 'second answer rude', at(9000_000 + 20_000));
  await db.update(schema.communityReply).set({ status: 'hidden', hiddenAt: at(9000_000 + 30_000) }).where(eq(schema.communityReply.id, r2.id));
  const guest = await C.listReplies(db, null, p.id);
  assert.deepEqual(guest.map((r) => r.id), [r1.id, r2.id]);
  assert.equal(guest[0].body, 'first answer');
  assert.equal(guest[1].body, null);
  assert.equal(guest[1].status, 'hidden');
  assert.equal((await C.listReplies(db, ra.u.id, p.id))[1].body, 'second answer rude', 'the author of a hidden reply can read it');
  assert.equal(await C.listReplies(db, null, 'no-such-post'), null);
});
await t('nothing private is ever in a feed or reply response', async () => {
  const text = JSON.stringify([await feed(rv), await C.listReplies(db, rv.u.id, rp1.id)]);
  for (const word of ['email', 'example.com', 'userId', 'user_id', 'typistId', 'typist_id', 'reporter', 'reports', 'u-rauthor']) assert.ok(!text.includes(word), word);
});
await t('lastRun is the newest counted score of that member, or nothing', async () => {
  const two = await member('rtwo', { scores: 2 });
  assert.deepEqual(await C.lastRun(db, two.u.id), { id: 'sc-rtwo-0', wpm: 60, accuracy: 97, seconds: 60, textMode: 'standard' });
  assert.equal(await C.lastRun(db, rb.u.id), null);
  assert.equal(await C.lastRun(db, 'u-nobody'), null);
});

// ---------------------------------------------------------------- helpful, delete, owner removal (Task 6)
await t('helpful turns on and off for one member, and the count follows', async () => {
  const { id } = await newPost('t6author');
  const a = await member('t6a'); const b = await member('t6b');
  assert.deepEqual(await C.toggleHelpful(db, a.u, id), { ok: true, helpful: true, count: 1 });
  assert.deepEqual(await C.toggleHelpful(db, b.u, id), { ok: true, helpful: true, count: 2 });
  assert.deepEqual(await C.toggleHelpful(db, a.u, id), { ok: true, helpful: false, count: 1 });
});
await t('helpful on a hidden, deleted or unknown post is not found, and a non-text id is bad input', async () => {
  const { id } = await newPost('t6author2');
  const a = await member('t6c');
  await db.update(schema.communityPost).set({ status: 'hidden', hiddenAt: NOW }).where(eq(schema.communityPost.id, id));
  assert.equal((await C.toggleHelpful(db, a.u, id)).reason, 'not_found');
  await db.update(schema.communityPost).set({ status: 'deleted' }).where(eq(schema.communityPost.id, id));
  assert.equal((await C.toggleHelpful(db, a.u, id)).reason, 'not_found');
  assert.equal((await C.toggleHelpful(db, a.u, 'no-such-post')).reason, 'not_found');
  assert.equal((await C.toggleHelpful(db, a.u, 42)).reason, 'bad_input');
});
await t('only the author can delete a post; deleting clears the text and removes it from the feed', async () => {
  const { a, id } = await newPost('t6author3');
  const other = await member('t6d');
  assert.equal((await C.deleteOwn(db, other.u, { postId: id })).reason, 'not_found');
  assert.equal((await C.deleteOwn(db, a.u, { postId: id })).ok, true);
  const row = await postRow(id);
  assert.deepEqual([row.status, row.body], ['deleted', '']);
  assert.equal((await C.listPosts(db, null, { topic: 'tips' }, NOW)).posts.find((p) => p.id === id), undefined);
  assert.equal((await C.deleteOwn(db, a.u, { postId: id })).reason, 'not_found', 'a second delete finds nothing');
  assert.equal((await C.deleteOwn(db, a.u, {})).reason, 'bad_input');
});
await t('an author can delete their own reply', async () => {
  const { id } = await newPost('t6author4');
  const r = await member('t6e');
  const reply = await C.createReply(db, r.u, id, 'a reply to delete', NOW);
  assert.equal((await C.deleteOwn(db, r.u, { replyId: reply.id })).ok, true);
  const [row] = await db.select().from(schema.communityReply).where(eq(schema.communityReply.id, reply.id));
  assert.deepEqual([row.status, row.body], ['deleted', '']);
  assert.deepEqual(await C.listReplies(db, null, id), []);
});
await t('deleting a hidden post keeps its hide time, so the strike still counts', async () => {
  const m = await member('t6striker');
  await db.insert(schema.communityPost).values([
    { id: 's1', typistId: m.ty.id, topic: 'tips', body: 'one', status: 'hidden', hiddenAt: at(-1 * DAY), createdAt: at(-2 * DAY) },
    { id: 's2', typistId: m.ty.id, topic: 'tips', body: 'two', status: 'hidden', hiddenAt: at(-2 * DAY), createdAt: at(-3 * DAY) },
    { id: 's3', typistId: m.ty.id, topic: 'tips', body: 'three', status: 'hidden', hiddenAt: at(-3 * DAY), createdAt: at(-4 * DAY) },
  ]);
  assert.equal((await post(m, { body: 'try one' })).reason, 'posting_paused');
  assert.equal((await C.deleteOwn(db, m.u, { postId: 's1' })).ok, true);
  const [row] = await db.select().from(schema.communityPost).where(eq(schema.communityPost.id, 's1'));
  assert.equal(row.status, 'deleted');
  assert.equal(row.hiddenAt.getTime(), at(-1 * DAY).getTime());
  assert.equal((await post(m, { body: 'try two' })).reason, 'posting_paused', 'still paused after deleting a hidden post');
});
await t('ownerRemove hides a visible post without touching its reports, and says false for an unknown id', async () => {
  const { id } = await newPost('t6author5');
  const v = await voter('t6voter');
  await report(v, { postId: id });
  assert.equal(await C.ownerRemove(db, id), true);
  const row = await postRow(id);
  assert.equal(row.status, 'hidden');
  assert.notEqual(row.hiddenAt, null);
  assert.equal(await reportCount(id), 1);
  assert.equal(await C.ownerRemove(db, id), true, 'already hidden stays hidden');
  assert.equal(await C.ownerRemove(db, 'no-such-post'), false);
});

// ---------------------------------------------------------------- found in the final review: limits hold under parallel requests
await t('five posts sent at the same moment by one member: exactly one is accepted', async () => {
  const m = await member('parallelposter');
  const results = await Promise.all([0, 1, 2, 3, 4].map((i) => post(m, { body: 'parallel post number ' + i, topic: 'tips' }, NOW)));
  assert.equal(results.filter((r) => r.ok).length, 1, results.map((r) => r.ok ? 'ok' : r.reason).join(','));
  assert.equal(results.filter((r) => !r.ok && r.reason === 'rate_limited').length, 4);
  assert.equal((await db.select().from(schema.communityPost).where(eq(schema.communityPost.typistId, m.ty.id))).length, 1);
});
await t('five replies sent at the same moment by one member: exactly one is accepted', async () => {
  const { id } = await newPost('parallelhost');
  const m = await member('parallelreplier');
  const results = await Promise.all([0, 1, 2, 3, 4].map((i) => C.createReply(db, m.u, id, 'parallel reply number ' + i, NOW)));
  assert.equal(results.filter((r) => r.ok).length, 1, results.map((r) => r.ok ? 'ok' : r.reason).join(','));
});
await t('six reports sent at the same moment by one member on six posts: at most five are accepted', async () => {
  const v = await voter('parallelreporter');
  const ids = [];
  for (let i = 0; i < 6; i++) ids.push((await newPost('pr' + i)).id);
  const results = await Promise.all(ids.map((id) => report(v, { postId: id })));
  assert.equal(results.filter((r) => r.ok).length, 5, results.map((r) => r.ok ? 'ok' : r.reason).join(','));
  assert.equal(results.filter((r) => !r.ok && r.reason === 'rate_limited').length, 1);
});

// ---------------------------------------------------------------- found in the post-release audit: odd ids are "not found", never a database error
await t('ids with a NUL character, spaces, path pieces or 65 characters are not found instead of failing', async () => {
  const m = await member('oddids', { ageDays: 2, scores: 1 });
  const odd = ['\u0000', 'a\u0000b', 'a b', '../x', '%00', 'x'.repeat(65), 'x;drop'];
  for (const id of odd) {
    const label = JSON.stringify(id).slice(0, 20);
    assert.equal((await C.toggleHelpful(db, m.u, id)).reason, 'not_found', 'helpful ' + label);
    assert.equal((await C.createReply(db, m.u, id, 'a reply here', NOW)).reason, 'not_found', 'reply ' + label);
    assert.equal((await C.deleteOwn(db, m.u, { postId: id })).reason, 'not_found', 'delete post ' + label);
    assert.equal((await C.deleteOwn(db, m.u, { replyId: id })).reason, 'not_found', 'delete reply ' + label);
    assert.equal((await C.reportTarget(db, m.u, { postId: id, reason: 'Spam or links' }, NOW)).reason, 'not_found', 'report post ' + label);
    assert.equal((await C.reportTarget(db, m.u, { replyId: id, reason: 'Spam or links' }, NOW)).reason, 'not_found', 'report reply ' + label);
    assert.equal(await C.listReplies(db, null, id), null, 'replies ' + label);
  }
  assert.equal((await C.createPost(db, m.u, { body: 'a post with a strange score id', topic: 'runs', scoreId: '\u0000' }, NOW)).reason, 'not_your_score');
  assert.equal(await C.ownerRemove(db, '\u0000'), false);
});

await t('a cursor that looks like a date but is not one is ignored, never an error', async () => {
  for (const before of ['9999-99-99T99:99:99.999Z~abc', '2026-02-31T10:00:00.000Z~abc', '2026-13-01T00:00:00.000Z~x', '2026-12-02T25:61:61.000Z~x']) {
    const r = await C.listPosts(db, null, { before }, NOW);
    assert.ok(Array.isArray(r.posts), before);
    const top = await C.listPosts(db, null, { before: '3~' + before, sort: 'top' }, NOW);
    assert.ok(Array.isArray(top.posts), 'top ' + before);
  }
});

// ---------------------------------------------------------------- 2026-12-09 redesign: topics, My runs filter, counts, reply paging

await t('the new topics ideas and gear are accepted; old runs is still accepted; an unknown one is not', async () => {
  const m = await member('topics1');
  assert.equal((await post(m, { topic: 'ideas', body: 'an idea for the site' }, at(20_000_000))).ok, true);
  assert.equal((await post(m, { topic: 'gear', body: 'which keyboard do you use' }, at(20_061_000))).ok, true);
  assert.equal((await post(m, { topic: 'runs', body: 'an old style runs post' }, at(20_122_000))).ok, true);
  assert.equal((await post(m, { topic: 'questions', body: 'not a stored topic name' }, at(20_183_000))).reason, 'bad_topic');
});
await t('the My runs filter shows posts with a run attached and old runs posts, and nothing else', async () => {
  const runner = await member('runsfilter', { scores: 1 });
  const withRun = await post(runner, { topic: 'help', body: 'a question with my run attached', scoreId: 'sc-runsfilter-0' }, at(21_000_000));
  const plain = await post(runner, { topic: 'help', body: 'a question without a run' }, at(21_061_000));
  const ids = [];
  let cursor;
  do {
    const page = await C.listPosts(db, null, { topic: 'runs', before: cursor }, NOW);
    ids.push(...page.posts.map((p) => p.id));
    for (const p of page.posts) assert.ok(p.run !== null || p.topic === 'runs', `post ${p.id} has a run or the runs topic`);
    cursor = page.nextCursor;
  } while (cursor);
  assert.ok(ids.includes(withRun.id), 'the post with a run is listed');
  assert.ok(!ids.includes(plain.id), 'the plain question is not');
});
await t('the first page carries visible-post counts per tab; a later page does not', async () => {
  const first = await C.listPosts(db, null, {}, NOW);
  const c = first.counts;
  assert.ok(c, 'counts on the first page');
  const [{ n: visible }] = (await client.query(`select count(*)::int n from community_post where status = 'visible'`)).rows;
  assert.equal(c.all, visible);
  assert.equal(c.help + c.tips + c.ideas + c.gear + c.offtopic + c.runsTopic, visible, 'the stored topics add up to all');
  const [{ n: runs }] = (await client.query(`select count(*)::int n from community_post where status = 'visible' and (topic = 'runs' or score_id is not null)`)).rows;
  assert.equal(c.runs, runs);
  assert.equal(first.nextCursor ? (await C.listPosts(db, null, { before: first.nextCursor }, NOW)).counts : undefined, undefined);
});
await t('replies come in pages of 50, oldest first, with no overlap and no gap', async () => {
  const author = await member('replypager');
  const p = await post(author, { topic: 'help', body: 'a post with many replies' }, at(22_000_000));
  const repliers = [];
  for (let i = 0; i < 3; i++) repliers.push(await member('rpl' + i));
  const made = [];
  for (let i = 0; i < 60; i++) made.push((await C.createReply(db, repliers[i % 3].u, p.id, 'reply number ' + i, at(22_000_000 + 20_000 * (i + 1)))).id);
  const page1 = await C.listRepliesPage(db, null, p.id);
  assert.equal(page1.replies.length, 50);
  assert.ok(page1.nextCursor);
  const page2 = await C.listRepliesPage(db, null, p.id, page1.nextCursor);
  assert.equal(page2.replies.length, 10);
  assert.equal(page2.nextCursor, null);
  assert.deepEqual([...page1.replies, ...page2.replies].map((r) => r.id), made);
  assert.equal((await C.listRepliesPage(db, null, p.id, 'not a cursor')).replies.length, 50, 'a bad cursor is ignored');
});

console.log(`\n${n} passed`);
