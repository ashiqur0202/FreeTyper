// Run: npm run test:community-http (the pure helpers the community routes use; in-memory Postgres for the ETag check)
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { eq } from 'drizzle-orm';
import { answer, etagFor, statusFor } from '../src/lib/community/http.ts';

const schema = await import('../src/lib/db/schema.ts');
const S = await import('../src/lib/leaderboard/store.ts');
const C = await import('../src/lib/community/store.ts');

let n = 0;
const t = async (name, fn) => { await fn(); n++; console.log('ok -', name); };

await t('every error code maps to its status, and an unknown code is a 500', () => {
  const table = {
    bad_input: 400, empty: 400, too_long: 400, bad_topic: 400, link_not_allowed: 400, bad_json: 400,
    signed_out: 401,
    not_your_score: 403, own_post: 403, not_eligible_to_report: 403, bad_origin: 403,
    not_found: 404,
    duplicate: 409, already_reported: 409,
    too_large: 413,
    rate_limited: 429, posting_paused: 429,
    accounts_unavailable: 503, community_unavailable: 503,
  };
  for (const [code, status] of Object.entries(table)) assert.equal(statusFor(code), status, code);
  assert.equal(statusFor('something_new'), 500);
});

await t('etagFor is stable for equal bodies and different for different bodies', () => {
  const a = { posts: [{ id: 'p1', helpful: 1 }], nextCursor: null };
  assert.equal(etagFor(a), etagFor({ posts: [{ id: 'p1', helpful: 1 }], nextCursor: null }));
  assert.notEqual(etagFor(a), etagFor({ posts: [{ id: 'p1', helpful: 2 }], nextCursor: null }));
  assert.match(etagFor(a), /^W\/"[0-9a-f]{40}"$/);
});

await t('answer turns a store result into the response the routes send', async () => {
  const ok = answer({ ok: true, id: 'abc' });
  assert.equal(ok.status, 200);
  assert.deepEqual(await ok.json(), { ok: true, id: 'abc' });
  const bad = answer({ ok: false, reason: 'rate_limited' });
  assert.equal(bad.status, 429);
  assert.deepEqual(await bad.json(), { error: 'rate_limited' });
  const paused = answer({ ok: false, reason: 'posting_paused', until: '2026-12-09T12:00:00.000Z' });
  assert.equal(paused.status, 429);
  assert.deepEqual(await paused.json(), { error: 'posting_paused', until: '2026-12-09T12:00:00.000Z' });
  assert.equal(answer({ ok: true, hidden: true }).headers.get('cache-control'), 'no-store');
});

await t('the ETag of a feed never depends on the text of a hidden post', async () => {
  const client = new PGlite();
  for (const f of readdirSync('drizzle').filter((x) => x.endsWith('.sql')).sort()) {
    for (const stmt of readFileSync('drizzle/' + f, 'utf8').split('--> statement-breakpoint')) if (stmt.trim()) await client.exec(stmt);
  }
  const db = drizzle(client, { schema });
  const now = new Date(Date.UTC(2026, 11, 2, 12, 0));
  await db.insert(schema.user).values({ id: 'u-a', name: 'author', email: 'a@example.com', emailVerified: true });
  await db.insert(schema.user).values({ id: 'u-v', name: 'viewer', email: 'v@example.com', emailVerified: true });
  const author = await S.ensureTypist(db, { id: 'u-a', name: 'author' });
  await S.ensureTypist(db, { id: 'u-v', name: 'viewer' });
  await db.insert(schema.communityPost).values({ id: 'hp', typistId: author.id, topic: 'help', body: 'first secret text', status: 'hidden', hiddenAt: now, createdAt: now });
  const asGuest = etagFor(await C.listPosts(db, null, { topic: 'help' }, now));
  const asMember = etagFor(await C.listPosts(db, 'u-v', { topic: 'help' }, now));
  assert.equal(asGuest, asMember, 'a guest and another member get the same feed');
  await db.update(schema.communityPost).set({ body: 'completely different secret text' }).where(eq(schema.communityPost.id, 'hp'));
  assert.equal(etagFor(await C.listPosts(db, null, { topic: 'help' }, now)), asGuest, 'changing the hidden text changes nothing a reader gets');
  const body = JSON.stringify(await C.listPosts(db, null, { topic: 'help' }, now));
  assert.ok(!body.includes('secret'));
});

console.log(`\n${n} passed`);
