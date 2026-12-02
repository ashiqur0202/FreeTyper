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

console.log(`\n${n} passed`);
