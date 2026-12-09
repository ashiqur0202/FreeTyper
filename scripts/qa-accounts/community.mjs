// QA suite for the community page (see README.md in this folder): the real built server, the real /api/community
// routes, real signed login cookies, a real Postgres wire connection. Expects the rig running and the site started
// on http://localhost:3120 with the rig's settings. Run from the repo root: node scripts/qa-accounts/community.mjs
//
// sam writes; alex, carol and dave are the three members who report. Their accounts are made eligible the way real
// time would (the rig's database is edited directly: older account, one counted score each).
import { readFileSync } from 'node:fs';
import pg from 'pg';

const rig = JSON.parse(readFileSync(process.env.RIG_OUT || '.qa-rig.json', 'utf8'));
const SITE = 'http://localhost:3120';
const U = rig.users;
let pass = 0, fail = 0;
const fails = [];
const check = (name, cond, extra = '') => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; fails.push(name); console.log('FAIL ' + name + (extra ? '  -- ' + extra : '')); } };

const db = new pg.Client({ connectionString: rig.dbUrl });
await db.connect();
const q = async (sql, args = []) => (await db.query(sql, args)).rows;

const everything = []; // every response body, to prove nothing private is ever sent
const call = async (method, path, { user, origin = SITE, body, raw, headers: extra = {} } = {}) => {
  const headers = { ...extra };
  if (user) headers.Cookie = U[user].cookie;
  if (origin) headers.Origin = origin;
  if (body !== undefined || raw !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(SITE + path, { method, headers, body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined), redirect: 'manual' });
  const text = await res.text();
  everything.push(text);
  let json = null; try { json = JSON.parse(text); } catch {}
  return { status: res.status, json, text, headers: res.headers };
};
const feed = (user, qs = '') => call('GET', '/api/community/posts' + qs, { user });

console.log('--- reading is open to everyone');
let r = await feed(null);
check('guest can read the feed (empty to start)', r.status === 200 && Array.isArray(r.json?.posts) && r.json.posts.length === 0 && r.json.nextCursor === null);
check('the feed is never cached and has an ETag', /no-store/.test(r.headers.get('cache-control') ?? '') && /^W\/"[0-9a-f]{40}"$/.test(r.headers.get('etag') ?? ''));
const etag0 = r.headers.get('etag');
r = await call('GET', '/api/community/posts', { headers: { 'If-None-Match': etag0 } });
check('an unchanged feed answers 304 to If-None-Match', r.status === 304);
r = await call('GET', '/api/community/posts?topic=news&sort=sideways&before=junk');
check('a bad topic, sort and cursor fall back to defaults (no 500)', r.status === 200);
r = await call('GET', '/api/community/me');
check('GET /me as a guest: 401 signed_out', r.status === 401 && r.json?.error === 'signed_out');

console.log('--- writing needs a login, from our own pages');
r = await call('POST', '/api/community/posts', { body: { body: 'Hello from a guest', topic: 'tips' } });
check('a guest cannot post: 401 signed_out', r.status === 401 && r.json?.error === 'signed_out');
r = await call('POST', '/api/community/posts', { user: 'sam', body: { body: 'Hello from Sam', topic: 'tips' }, origin: 'https://evil.example' });
check('a post from another website: 403 bad_origin', r.status === 403 && r.json?.error === 'bad_origin');
r = await call('POST', '/api/community/posts', { user: 'sam', body: { body: 'Hello from Sam', topic: 'tips' }, origin: null });
check('a post with no Origin header: 403', r.status === 403);
r = await call('POST', '/api/community/posts/x/like', { origin: 'https://evil.example' });
check('helpful from a guest: 401', r.status === 401);
r = await call('POST', '/api/community/report', { body: { postId: 'x', reason: 'Spam or links' } });
check('a guest cannot report: 401', r.status === 401);
r = await call('DELETE', '/api/community/posts/x', { user: 'sam', origin: 'https://evil.example' });
check('delete from another website: 403', r.status === 403);

console.log('--- posting rules');
r = await call('POST', '/api/community/posts', { user: 'sam', body: { body: 'x'.repeat(501), topic: 'tips' } });
check('501 characters: 400 too_long', r.status === 400 && r.json?.error === 'too_long');
r = await call('POST', '/api/community/posts', { user: 'sam', body: { body: 'a fine post', topic: 'news' } });
check('an unknown topic: 400 bad_topic', r.status === 400 && r.json?.error === 'bad_topic');
r = await call('POST', '/api/community/posts', { user: 'sam', raw: '{not json' });
check('a body that is not JSON: 400 bad_json', r.status === 400 && r.json?.error === 'bad_json');
r = await call('POST', '/api/community/posts', { user: 'sam', raw: JSON.stringify({ body: 'x'.repeat(6000), topic: 'tips' }) });
check('a huge body: 413 too_large', r.status === 413 && r.json?.error === 'too_large');
r = await call('POST', '/api/community/posts', { user: 'sam', body: { body: 'visit fast-money.example today', topic: 'tips' } });
check('a new account cannot post a link: 400 link_not_allowed', r.status === 400 && r.json?.error === 'link_not_allowed');
r = await call('POST', '/api/community/posts', { user: 'sam', body: { body: 'Hello from Sam about typing practice', topic: 'tips' } });
check('a member can post: 200 with an id', r.status === 200 && r.json?.ok === true && typeof r.json.id === 'string');
const postId = r.json?.id;
r = await call('POST', '/api/community/posts', { user: 'sam', body: { body: 'A second post right away', topic: 'tips' } });
check('a second post at once: 429 rate_limited', r.status === 429 && r.json?.error === 'rate_limited');

console.log('--- what everyone can see');
r = await feed(null);
const mine = r.json?.posts?.find((p) => p.id === postId);
check('the post is in the guest feed with its text and username', !!mine && mine.body === 'Hello from Sam about typing practice' && mine.author.username === 'sam');
check('the author is marked as yours only for the author', mine?.author.isMine === false && (await feed('sam')).json.posts.find((p) => p.id === postId).author.isMine === true);

console.log('--- helpful and replies');
const aged = async (key, wpm) => {
  const [t] = await q('select id from typist where user_id = $1', [U[key].id]);
  await q("update typist set created_at = now() - interval '2 days' where id = $1", [t.id]);
  await q('insert into score (id, typist_id, run_id, wpm, accuracy, seconds, text_mode, text_level) values ($1,$2,$3,$4,97,60,$5,3)', ['qa-sc-' + key, t.id, 'qa-run-' + key, wpm, 'standard']);
  return t.id;
};
r = await call('POST', `/api/community/posts/${postId}/like`, { user: 'alex' });
check('helpful: on, count 1', r.status === 200 && r.json?.helpful === true && r.json?.count === 1);
r = await call('POST', `/api/community/posts/${postId}/like`, { user: 'alex' });
check('helpful again: off, count 0', r.status === 200 && r.json?.helpful === false && r.json?.count === 0);
await call('POST', `/api/community/posts/${postId}/like`, { user: 'carol' });
await call('POST', `/api/community/posts/${postId}/like`, { user: 'dave' });
r = await call('POST', `/api/community/posts/${postId}/replies`, { user: 'alex', body: { body: 'Good question, start slow' } });
check('a member can reply', r.status === 200 && r.json?.ok === true);
r = await call('GET', `/api/community/posts/${postId}/replies`);
check('a guest can read the replies', r.status === 200 && r.json?.replies?.length === 1 && r.json.replies[0].body === 'Good question, start slow');
r = await call('GET', '/api/community/posts/no-such-post/replies');
check('replies of an unknown post: 404', r.status === 404);

console.log('--- attaching a run');
const alexT = await aged('alex', 72);
const carolT = await aged('carol', 55);
const daveT = await aged('dave', 90);
r = await call('GET', '/api/community/me', { user: 'alex' });
check('GET /me gives the member their own newest run', r.status === 200 && r.json?.lastRun?.id === 'qa-sc-alex' && r.json.lastRun.wpm === 72);
r = await call('GET', '/api/community/me', { user: 'sam' });
check('a member with no counted test has no last run', r.status === 200 && r.json?.lastRun === null);
r = await call('POST', '/api/community/posts', { user: 'alex', body: { body: 'My run, using someone else\'s score', topic: 'runs', scoreId: 'qa-sc-dave' } });
check("attaching another member's score: 403 not_your_score", r.status === 403 && r.json?.error === 'not_your_score');
r = await call('POST', '/api/community/posts', { user: 'alex', body: { body: 'My own best run so far', topic: 'runs', scoreId: 'qa-sc-alex' } });
check('attaching your own score works', r.status === 200);
r = await feed(null, '?topic=runs');
check('the attached run shows the stored numbers and the level', r.json.posts[0]?.run?.wpm === 72 && r.json.posts[0].author.level === 'Skilled');

console.log('--- reports and the automatic hide');
r = await call('POST', '/api/community/report', { user: 'sam', body: { postId, reason: 'Spam or links' } });
check('reporting your own post: 403 own_post', r.status === 403 && r.json?.error === 'own_post');
r = await call('POST', '/api/community/report', { user: 'alex', body: { postId, reason: 'because' } });
check('a reason that is not on the list: 400', r.status === 400);
r = await call('POST', '/api/community/report', { user: 'alex', body: { postId, reason: 'Spam or links' } });
check('first report: ok, not hidden', r.status === 200 && r.json?.ok === true && r.json?.hidden === false);
r = await call('POST', '/api/community/report', { user: 'alex', body: { postId, reason: 'Spam or links' } });
check('the same member twice: 409 already_reported', r.status === 409 && r.json?.error === 'already_reported');
r = await call('POST', '/api/community/report', { user: 'carol', body: { postId, reason: 'Off-topic' } });
check('second report: ok, not hidden', r.status === 200 && r.json?.hidden === false);
const etagBefore = (await feed(null)).headers.get('etag');
r = await call('POST', '/api/community/report', { user: 'dave', body: { postId, reason: 'Rude or abusive' } });
check('third report from a third member: hidden at once', r.status === 200 && r.json?.hidden === true);
r = await feed(null);
const hid = r.json.posts.find((p) => p.id === postId);
check('the guest feed shows the post as hidden with no text', hid?.status === 'hidden' && hid.body === null && !r.text.includes('Hello from Sam about typing practice'));
check('another member sees no text either', (await feed('alex')).json.posts.find((p) => p.id === postId)?.body === null);
check('the author still reads their own text', (await feed('sam')).json.posts.find((p) => p.id === postId)?.body === 'Hello from Sam about typing practice');
check('the ETag changed when the post was hidden', r.headers.get('etag') !== etagBefore);
r = await call('GET', `/api/community/posts/${postId}/replies`);
check('replies under a hidden post are not served: 404', r.status === 404);
r = await call('POST', '/api/community/report', { user: 'dave', body: { postId, reason: 'Spam or links' } });
check('reporting a post that is already hidden: 404', r.status === 404);
const reportRows = await q('select count(*)::int n from community_report where post_id = $1', [postId]);
const hidRow = (await q('select status, hidden_at from community_post where id = $1', [postId]))[0];
check('three private report rows exist and hidden_at is set', reportRows[0].n === 3 && hidRow.status === 'hidden' && hidRow.hidden_at !== null);

console.log('--- reporting a reply');
const alexPost = (await feed(null, '?topic=runs')).json.posts.find((p) => p.author.username === 'alex');
const dReply = await call('POST', `/api/community/posts/${alexPost.id}/replies`, { user: 'dave', body: { body: 'A reply that will be reported' } });
check('a member replies to a visible post', dReply.status === 200 && dReply.json?.ok === true);
r = await call('POST', '/api/community/report', { user: 'carol', body: { replyId: dReply.json.id, reason: 'Off-topic' } });
check('a reply is reported by its own id: 200', r.status === 200 && r.json?.ok === true && r.json?.hidden === false);
r = await call('POST', '/api/community/report', { user: 'alex', body: { postId: alexPost.id, replyId: dReply.json.id, reason: 'Off-topic' } });
check('a report naming both a post and a reply is refused: 400 bad_input', r.status === 400 && r.json?.error === 'bad_input');
r = await call('GET', `/api/community/posts/${alexPost.id}/replies`, { user: 'carol' });
check('the reported reply shows as reported for the reporter only', r.json?.replies?.find((x) => x.id === dReply.json.id)?.iReported === true && (await call('GET', `/api/community/posts/${alexPost.id}/replies`)).json.replies.find((x) => x.id === dReply.json.id).iReported === false);

console.log('--- three reports arriving at the same moment');
// This goes through the store with three real connections (not through HTTP): the rig is ONE in-memory Postgres
// session shared by every connection, so over HTTP another request's login lookup can land inside an open
// transaction and fail (a rig limit; plain simultaneous reads are fine). Real Postgres locks the row (`for update`)
// per connection; this proves the logic and answers with the real driver, not the lock itself.
const [samT] = await q('select id from typist where user_id = $1', [U.sam.id]);
await q("insert into community_post (id, typist_id, topic, body) values ('qa-race', $1, 'tips', 'a post three members report together')", [samT.id]);
const { drizzle } = await import('drizzle-orm/node-postgres');
const schema = await import('../../src/lib/db/schema.ts');
const { reportTarget, createPost } = await import('../../src/lib/community/store.ts');
const racePool = new pg.Pool({ connectionString: rig.dbUrl, max: 3 });
const raceDb = drizzle(racePool, { schema });
const settled = await Promise.allSettled(['alex', 'carol', 'dave'].map((u) => reportTarget(raceDb, { id: U[u].id, name: u }, { postId: 'qa-race', reason: 'Spam or links' })));
const parallel = await Promise.allSettled([0, 1, 2, 3, 4].map((i) => createPost(raceDb, { id: U.dave.id, name: 'dave' }, { body: 'parallel post number ' + i, topic: 'tips' })));
await racePool.end();
check('five posts at the same moment from one member: exactly one is accepted (real driver)', parallel.filter((x) => x.status === 'fulfilled' && x.value.ok).length === 1, parallel.map((x) => (x.status === 'fulfilled' ? (x.value.ok ? 'ok' : x.value.reason) : String(x.reason?.message))).join(','));
check('no report failed', settled.every((x) => x.status === 'fulfilled' && x.value.ok), settled.map((x) => (x.status === 'fulfilled' ? JSON.stringify(x.value) : String(x.reason?.message))).join(' | '));
check('exactly one report did the hiding', settled.filter((x) => x.status === 'fulfilled' && x.value.hidden === true).length === 1);
const raced = (await q("select status, hidden_at from community_post where id = 'qa-race'"))[0];
const racedReports = (await q("select count(*)::int n from community_report where post_id = 'qa-race'"))[0].n;
check('the post is hidden once with three reports', raced.status === 'hidden' && raced.hidden_at !== null && racedReports === 3);

console.log('--- deleting');
r = await call('DELETE', `/api/community/posts/${postId}`, { user: 'alex' });
check("someone else's post cannot be deleted: 404", r.status === 404);
r = await call('DELETE', `/api/community/posts/${postId}`, { user: 'sam' });
const gone = (await q('select status, body, hidden_at from community_post where id = $1', [postId]))[0];
check('an author can delete their own hidden post; the text is cleared and the hide time kept', r.status === 200 && gone.status === 'deleted' && gone.body === '' && gone.hidden_at !== null);

console.log('--- action limit and the guest feed cache');
const guestFeed = async () => (await call('GET', '/api/community/posts')).json?.posts ?? [];
await guestFeed(); // fills the guest cache
r = await call('POST', '/api/community/posts', { user: 'carol', body: { body: 'cache check post from carol', topic: 'tips' } });
const cachePostId = r.json?.id;
check('a guest sees a new post at once (a write clears the guest feed cache)', r.status === 200 && (await guestFeed()).some((p) => p.id === cachePostId));
const taps = [];
for (let i = 0; i < 31; i++) taps.push((await call('POST', `/api/community/posts/${cachePostId}/like`, { user: 'dave' })).status);
// dave tapped Helpful once earlier in this run, so his first refusal may come one tap sooner.
const firstRefused = taps.indexOf(429);
check('at most 30 Helpful taps a minute are answered, then each one is "too fast" (429)',
  firstRefused >= 29 && taps.slice(0, firstRefused).every((s) => s === 200) && taps.slice(firstRefused).every((s) => s === 429), taps.join(','));
r = await call('DELETE', `/api/community/posts/${cachePostId}`, { user: 'dave' });
check('deletes share the same limit: 429 for that member', r.status === 429 && r.json?.error === 'rate_limited');
r = await call('POST', `/api/community/posts/${cachePostId}/like`, { user: 'alex' });
check('another member is not limited', r.status === 200);

console.log('--- redesign: topics, counts, My runs filter, reply paging');
// Every member posted seconds ago; move alex's posts back past the 60 s cooldown, as real time would.
await q("update community_post set created_at = created_at - interval '2 minutes' where typist_id = (select id from typist where username = 'alex')");
r = await call('POST', '/api/community/posts', { user: 'alex', body: { body: 'An idea: a weekly weak-key summary', topic: 'ideas' } });
check('a post in the new Ideas topic is accepted', r.status === 200 && r.json?.ok === true);
const firstPage = (await call('GET', '/api/community/posts')).json;
check('the first page carries counts per tab, and All matches the visible posts', firstPage?.counts && firstPage.counts.all === (await q("select count(*)::int n from community_post where status = 'visible'"))[0].n && firstPage.counts.ideas >= 1);
const runsTab = (await call('GET', '/api/community/posts?topic=runs')).json?.posts ?? [];
check('the My runs tab lists only posts with a run or the old runs topic', runsTab.every((p) => p.run !== null || p.topic === 'runs'));
r = await call('GET', `/api/community/posts/${alexPost.id}/replies`);
check('replies answer with a list and a next-page cursor', r.status === 200 && Array.isArray(r.json?.replies) && 'nextCursor' in r.json);

console.log('--- nothing private is ever sent');
const all = everything.join('\n');
check('no email address and no user id in any response', !/@example\.com/.test(all) && !Object.values(U).some((u) => all.includes(u.id)));
check('no report details in any response', !/reporter|"reports"|report_count/i.test(all));
check('no database error text in any response', !/syntax error|violates|pg_|stack/i.test(all));

console.log(`\n${pass} passed, ${fail} failed${fail ? ': ' + fails.join('; ') : ''}`);
await db.end();
process.exit(fail ? 1 : 0);
