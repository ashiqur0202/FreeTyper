import { randomUUID } from 'node:crypto';
import { and, desc, eq, gte, inArray, isNotNull, max, sql } from 'drizzle-orm';
import { communityLike, communityPost, communityReply, communityReport, score } from '@/lib/db/schema';
import { ensureTypist, getTypist, type LbDb } from '@/lib/leaderboard/store';
import {
  canPost, canReport, cleanBody, containsLink, DUPLICATE_WINDOW_MS, HIDE_THRESHOLD, isReason, isTopic, levelFor, linkAllowed, PAGE_SIZE, POST_MAX, postingPausedUntil, REPLY_MAX, REPLY_PAGE_SIZE, STRIKE_WINDOW_MS, type Topic, type TopicCounts,
} from './rules';

/**
 * The community page's database side (docs/superpowers/specs/2026-12-02-community-design.md). Every rule is
 * decided here, on the server; the browser only asks. There is no admin: see rules.ts and reportTarget.
 */

export type CreateError =
  | 'bad_input' | 'empty' | 'too_long' | 'bad_topic' | 'link_not_allowed'
  | 'rate_limited' | 'posting_paused' | 'duplicate' | 'not_your_score' | 'not_found';
export type CreateResult = { ok: true; id: string } | { ok: false; reason: CreateError; until?: string };
type SessionUser = { id: string; name: string };

const DAY_MS = 86_400_000;
/** Every id we make is a UUID or a short slug of letters, digits, _ and -. Anything else cannot exist, and must never reach the database (a NUL character makes Postgres fail). */
const ID_RE = /^[\w-]{1,64}$/;

/** The end of this typist's posting pause, from hidden posts and replies in the last 30 days (null when none). */
async function pausedUntil(db: LbDb, typistId: string, now: Date): Promise<Date | null> {
  const since = new Date(now.getTime() - STRIKE_WINDOW_MS);
  const posts = await db.select({ at: communityPost.hiddenAt }).from(communityPost)
    .where(and(eq(communityPost.typistId, typistId), isNotNull(communityPost.hiddenAt), gte(communityPost.hiddenAt, since)));
  const replies = await db.select({ at: communityReply.hiddenAt }).from(communityReply)
    .where(and(eq(communityReply.typistId, typistId), isNotNull(communityReply.hiddenAt), gte(communityReply.hiddenAt, since)));
  return postingPausedUntil([...posts, ...replies].map((r) => r.at as Date), now);
}

/** The time of this typist's newest post (or reply) and how many they made in the last 24 hours; deleted ones still count. */
async function recent(db: LbDb, kind: 'post' | 'reply', typistId: string, now: Date): Promise<{ lastAt: Date | null; count: number }> {
  const since = new Date(now.getTime() - DAY_MS);
  const table = kind === 'post' ? communityPost : communityReply;
  const [row] = await db.select({ last: max(table.createdAt), n: sql<number>`count(*)::int` }).from(table)
    .where(and(eq(table.typistId, typistId), gte(table.createdAt, since)));
  return { lastAt: row.last ?? null, count: row.n };
}

async function sameTextRecently(db: LbDb, kind: 'post' | 'reply', typistId: string, body: string, now: Date): Promise<boolean> {
  const since = new Date(now.getTime() - DUPLICATE_WINDOW_MS);
  const table = kind === 'post' ? communityPost : communityReply;
  const rows = await db.select({ id: table.id }).from(table)
    .where(and(eq(table.typistId, typistId), eq(table.body, body), gte(table.createdAt, since))).limit(1);
  return rows.length > 0;
}

/** The checks posts and replies share, after the text is clean: link rule, pause, speed, duplicate. */
async function allowed(
  db: LbDb, kind: 'post' | 'reply', me: { id: string; createdAt: Date }, body: string, now: Date,
): Promise<{ ok: true } | { ok: false; reason: CreateError; until?: string }> {
  if (containsLink(body) && !linkAllowed(me.createdAt, now)) return { ok: false, reason: 'link_not_allowed' };
  const until = await pausedUntil(db, me.id, now);
  if (until) return { ok: false, reason: 'posting_paused', until: until.toISOString() };
  const { lastAt, count } = await recent(db, kind, me.id, now);
  if (!canPost({ kind, lastAt, countLast24h: count, now }).ok) return { ok: false, reason: 'rate_limited' };
  if (await sameTextRecently(db, kind, me.id, body, now)) return { ok: false, reason: 'duplicate' };
  return { ok: true };
}

/**
 * Runs `fn` as ONE step per member: a transaction that first takes a lock named after the member, so two requests
 * from the same person (a script sending 50 at once) are handled one after the other. Without it every request
 * would read "you have posted 0 times" before any of them saved, and the speed and daily limits could be bypassed.
 */
async function serialized<T>(db: LbDb, typistId: string, fn: (tx: LbDb) => Promise<T>): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${'community:' + typistId}))`);
    return fn(tx as unknown as LbDb);
  });
}

export async function createPost(
  db: LbDb, user: SessionUser, input: { body: unknown; topic: unknown; scoreId?: unknown }, now = new Date(),
): Promise<CreateResult> {
  const text = cleanBody(input.body, POST_MAX);
  if (!text.ok) return text;
  if (!isTopic(input.topic)) return { ok: false, reason: 'bad_topic' };
  const wantsRun = input.scoreId !== undefined && input.scoreId !== null;
  if (wantsRun && typeof input.scoreId !== 'string') return { ok: false, reason: 'bad_input' };
  const me = await ensureTypist(db, user);
  return serialized(db, me.id, async (tx): Promise<CreateResult> => {
    const check = await allowed(tx, 'post', me, text.value, now);
    if (!check.ok) return check;
    let scoreId: string | null = null;
    if (wantsRun) {
      if (!ID_RE.test(input.scoreId as string)) return { ok: false, reason: 'not_your_score' };
      const [mine] = await tx.select({ id: score.id }).from(score).where(and(eq(score.id, input.scoreId as string), eq(score.typistId, me.id)));
      if (!mine) return { ok: false, reason: 'not_your_score' };
      scoreId = mine.id;
    }
    const id = randomUUID();
    await tx.insert(communityPost).values({ id, typistId: me.id, topic: input.topic as Topic, body: text.value, scoreId, createdAt: now, updatedAt: now });
    return { ok: true, id };
  });
}

export async function createReply(db: LbDb, user: SessionUser, postId: unknown, body: unknown, now = new Date()): Promise<CreateResult> {
  const text = cleanBody(body, REPLY_MAX);
  if (!text.ok) return text;
  if (typeof postId !== 'string' || !ID_RE.test(postId)) return { ok: false, reason: 'not_found' };
  const [target] = await db.select({ id: communityPost.id }).from(communityPost)
    .where(and(eq(communityPost.id, postId), eq(communityPost.status, 'visible')));
  if (!target) return { ok: false, reason: 'not_found' };
  const me = await ensureTypist(db, user);
  return serialized(db, me.id, async (tx): Promise<CreateResult> => {
    const check = await allowed(tx, 'reply', me, text.value, now);
    if (!check.ok) return check;
    const id = randomUUID();
    await tx.insert(communityReply).values({ id, postId: target.id, typistId: me.id, body: text.value, createdAt: now });
    return { ok: true, id };
  });
}

// ---------------------------------------------------------------- reports and the automatic hide

export type ReportError = 'bad_input' | 'not_found' | 'own_post' | 'already_reported' | 'not_eligible_to_report' | 'rate_limited';
export type ReportResult = { ok: true; hidden: boolean } | { ok: false; reason: ReportError };

/**
 * A member reports a post or a reply (exactly one of the two). Everything happens in ONE transaction that
 * starts by locking the target row (`for update`), so two members reporting at the same moment are handled one
 * after the other: the request that brings the count to HIDE_THRESHOLD hides the target and the next one finds
 * it already hidden. There is no review: a hidden target stays hidden. Reports are never returned by any route.
 */
export async function reportTarget(
  db: LbDb, user: SessionUser, target: { postId?: unknown; replyId?: unknown; reason: unknown }, now = new Date(),
): Promise<ReportResult> {
  const { postId, replyId } = target;
  const hasPost = postId !== undefined && postId !== null;
  const hasReply = replyId !== undefined && replyId !== null;
  if (hasPost === hasReply || !isReason(target.reason)) return { ok: false, reason: 'bad_input' };
  const id = hasPost ? postId : replyId;
  if (typeof id !== 'string') return { ok: false, reason: 'bad_input' };
  if (!ID_RE.test(id)) return { ok: false, reason: 'not_found' };
  const reason = target.reason;
  const me = await ensureTypist(db, user);

  return db.transaction(async (tx): Promise<ReportResult> => {
    // The reporter's own lock first (so the 5-a-day limit holds when one member reports six posts at once), then the target's row.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${'community:' + me.id}))`);
    const table = hasPost ? communityPost : communityReply;
    const [row] = await tx.select({ id: table.id, typistId: table.typistId, status: table.status }).from(table).where(eq(table.id, id)).for('update');
    if (!row || row.status !== 'visible') return { ok: false, reason: 'not_found' };
    if (row.typistId === me.id) return { ok: false, reason: 'own_post' };
    const mine = hasPost ? eq(communityReport.postId, id) : eq(communityReport.replyId, id);
    const [already] = await tx.select({ id: communityReport.id }).from(communityReport).where(and(eq(communityReport.reporterTypistId, me.id), mine));
    if (already) return { ok: false, reason: 'already_reported' };
    const [{ scores }] = await tx.select({ scores: sql<number>`count(*)::int` }).from(score).where(eq(score.typistId, me.id));
    const [{ today }] = await tx.select({ today: sql<number>`count(*)::int` }).from(communityReport)
      .where(and(eq(communityReport.reporterTypistId, me.id), gte(communityReport.createdAt, new Date(now.getTime() - DAY_MS))));
    const eligible = canReport({ accountCreatedAt: me.createdAt, countedScores: scores, status: me.status, reportsLast24h: today, now });
    if (!eligible.ok) return eligible;
    await tx.insert(communityReport).values({ id: randomUUID(), postId: hasPost ? id : null, replyId: hasReply ? id : null, reporterTypistId: me.id, reason, createdAt: now });
    const [{ total }] = await tx.select({ total: sql<number>`count(*)::int` }).from(communityReport).where(mine);
    if (total < HIDE_THRESHOLD) return { ok: true, hidden: false };
    if (hasPost) await tx.update(communityPost).set({ status: 'hidden', hiddenAt: now, updatedAt: now }).where(eq(communityPost.id, id));
    else await tx.update(communityReply).set({ status: 'hidden', hiddenAt: now }).where(eq(communityReply.id, id));
    return { ok: true, hidden: true };
  });
}

// ---------------------------------------------------------------- reading: feed, replies, last run

export interface Author { username: string | null; level: string | null; levelIndex: number | null; deleted: boolean; isMine: boolean }
export interface PostView {
  id: string;
  topic: Topic;
  createdAt: string;
  status: 'visible' | 'hidden';
  author: Author;
  /** null for a hidden post, except to its own author */
  body: string | null;
  run: { wpm: number; accuracy: number; seconds: number; textMode: string } | null;
  helpful: number;
  replies: number;
  iHelped: boolean;
  iReported: boolean;
}
export interface ReplyView { id: string; createdAt: string; status: 'visible' | 'hidden'; author: Author; body: string | null; iReported: boolean }

const rowsOf = <T>(res: unknown): T[] => ((res as { rows?: T[] }).rows ?? (res as T[]));
const iso = (d: Date | string): string => new Date(d).toISOString();

type AuthorRow = { typist_id: string; username: string; t_status: string; t_user_id: string | null; best_wpm: number | null };

function authorOf(r: AuthorRow, viewer: string | null): Author {
  if (r.t_status === 'deleted' || r.t_user_id === null) return { username: null, level: null, levelIndex: null, deleted: true, isMine: false };
  const lvl = levelFor(r.best_wpm ?? null);
  return { username: r.username, level: lvl?.name ?? null, levelIndex: lvl?.index ?? null, deleted: false, isMine: viewer === r.typist_id };
}

async function viewerTypistId(db: LbDb, userId: string | null): Promise<string | null> {
  return userId ? ((await getTypist(db, userId))?.id ?? null) : null;
}

/** A cursor is "<created at>~<id>" for newest first and "<helpful>~<created at>~<id>" for most helpful; a bad one is ignored. */
const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
function parseCursor(raw: unknown, sort: 'new' | 'top'): { helpful: number; at: string; id: string } | null {
  if (typeof raw !== 'string' || raw.length > 120) return null;
  const parts = raw.split('~');
  if (parts.length !== (sort === 'top' ? 3 : 2)) return null;
  const helpful = sort === 'top' ? Number(parts[0]) : 0;
  const [at, id] = sort === 'top' ? [parts[1], parts[2]] : [parts[0], parts[1]];
  if (!Number.isInteger(helpful) || helpful < 0 || !ISO_RE.test(at) || !ID_RE.test(id)) return null;
  // Date-shaped is not enough ("2026-02-31", "9999-99-99"): it must be a real moment, or the database rejects it.
  const moment = new Date(at);
  if (Number.isNaN(moment.getTime()) || moment.toISOString() !== at) return null;
  return { helpful, at, id };
}

type FeedRow = AuthorRow & {
  id: string; topic: string; body: string; status: string; created_at: Date | string; helpful: number; replies: number;
  i_helped: boolean; i_reported: boolean; run_wpm: number | null; run_acc: number | null; run_seconds: number | null; run_mode: string | null;
};

export async function listPosts(
  db: LbDb, viewerUserId: string | null, q: { topic?: unknown; sort?: unknown; before?: unknown }, now = new Date(),
): Promise<{ posts: PostView[]; nextCursor: string | null; counts?: TopicCounts }> {
  void now;
  const viewer = await viewerTypistId(db, viewerUserId);
  const topic = isTopic(q.topic) ? q.topic : null;
  const sort = q.sort === 'top' ? 'top' : 'new';
  const cursor = parseCursor(q.before, sort);
  const feed = sql`
    select p.id, p.topic, p.body, p.status, p.created_at, p.typist_id,
      t.username, t.status as t_status, t.user_id as t_user_id,
      (select max(s.wpm) from score s where s.typist_id = p.typist_id and s.hidden = false) as best_wpm,
      (select count(*)::int from community_like l where l.post_id = p.id) as helpful,
      (select count(*)::int from community_reply r where r.post_id = p.id and r.status = 'visible') as replies,
      ${viewer ? sql`exists (select 1 from community_like l where l.post_id = p.id and l.typist_id = ${viewer}::text)` : sql`false`} as i_helped,
      ${viewer ? sql`exists (select 1 from community_report x where x.post_id = p.id and x.reporter_typist_id = ${viewer}::text)` : sql`false`} as i_reported,
      sc.wpm as run_wpm, sc.accuracy as run_acc, sc.seconds as run_seconds, sc.text_mode as run_mode
    from community_post p
    join typist t on t.id = p.typist_id
    left join score sc on sc.id = p.score_id
    where p.status in ('visible', 'hidden') ${topic === 'runs' ? sql`and (p.topic = 'runs' or p.score_id is not null)` : topic ? sql`and p.topic = ${topic}::text` : sql``}`;
  const after = !cursor ? sql`` : sort === 'top'
    ? sql`where (helpful, created_at, id) < (${cursor.helpful}::int, ${cursor.at}::timestamptz, ${cursor.id}::text)`
    : sql`where (created_at, id) < (${cursor.at}::timestamptz, ${cursor.id}::text)`;
  const order = sort === 'top' ? sql`order by helpful desc, created_at desc, id desc` : sql`order by created_at desc, id desc`;
  const rows = rowsOf<FeedRow>(await db.execute(sql`with feed as (${feed}) select * from feed ${after} ${order} limit ${PAGE_SIZE + 1}`));
  const page = rows.slice(0, PAGE_SIZE);
  const posts = page.map((r): PostView => {
    const hidden = r.status === 'hidden';
    const mineAuthor = viewer !== null && r.typist_id === viewer;
    return {
      id: r.id,
      topic: r.topic as Topic,
      createdAt: iso(r.created_at),
      status: hidden ? 'hidden' : 'visible',
      author: authorOf(r, viewer),
      body: hidden && !mineAuthor ? null : r.body,
      run: hidden || r.run_wpm === null ? null : { wpm: r.run_wpm, accuracy: r.run_acc as number, seconds: r.run_seconds as number, textMode: r.run_mode as string },
      helpful: hidden ? 0 : r.helpful,
      replies: hidden ? 0 : r.replies,
      iHelped: hidden ? false : r.i_helped,
      iReported: hidden ? false : r.i_reported,
    };
  });
  const last = page[page.length - 1];
  const nextCursor = rows.length > PAGE_SIZE && last ? (sort === 'top' ? `${last.helpful}~${iso(last.created_at)}~${last.id}` : `${iso(last.created_at)}~${last.id}`) : null;
  return cursor ? { posts, nextCursor } : { posts, nextCursor, counts: await topicCounts(db) };
}

/** Visible posts per tab (hidden and deleted posts are not counted). */
export async function topicCounts(db: LbDb): Promise<TopicCounts> {
  const [r] = rowsOf<Record<string, number>>(await db.execute(sql`
    select count(*)::int as all,
      count(*) filter (where topic = 'help')::int as help,
      count(*) filter (where topic = 'tips')::int as tips,
      count(*) filter (where topic = 'ideas')::int as ideas,
      count(*) filter (where topic = 'gear')::int as gear,
      count(*) filter (where topic = 'offtopic')::int as offtopic,
      count(*) filter (where topic = 'runs' or score_id is not null)::int as runs,
      count(*) filter (where topic = 'runs')::int as runs_topic
    from community_post where status = 'visible'`));
  return { all: r.all, help: r.help, tips: r.tips, ideas: r.ideas, gear: r.gear, offtopic: r.offtopic, runs: r.runs, runsTopic: r.runs_topic };
}

type ReplyRow = AuthorRow & { id: string; body: string; status: string; created_at: Date | string; i_reported: boolean };

/** The first page of a visible post's replies, oldest first; null for an unknown, hidden or deleted post. */
export async function listReplies(db: LbDb, viewerUserId: string | null, postId: unknown): Promise<ReplyView[] | null> {
  return (await listRepliesPage(db, viewerUserId, postId))?.replies ?? null;
}

/**
 * One page of a visible post's replies (REPLY_PAGE_SIZE, oldest first) and the cursor for the next page, or null for
 * an unknown, hidden or deleted post. The cursor is "<created at>~<id>" of the last reply; a bad one is ignored.
 */
export async function listRepliesPage(
  db: LbDb, viewerUserId: string | null, postId: unknown, after?: unknown,
): Promise<{ replies: ReplyView[]; nextCursor: string | null } | null> {
  if (typeof postId !== 'string' || !ID_RE.test(postId)) return null;
  const cursor = parseCursor(after, 'new');
  const [target] = await db.select({ status: communityPost.status }).from(communityPost).where(eq(communityPost.id, postId));
  if (!target || target.status !== 'visible') return null;
  const viewer = await viewerTypistId(db, viewerUserId);
  const rows = rowsOf<ReplyRow>(await db.execute(sql`
    select r.id, r.body, r.status, r.created_at, r.typist_id, t.username, t.status as t_status, t.user_id as t_user_id,
      (select max(s.wpm) from score s where s.typist_id = r.typist_id and s.hidden = false) as best_wpm,
      ${viewer ? sql`exists (select 1 from community_report x where x.reply_id = r.id and x.reporter_typist_id = ${viewer}::text)` : sql`false`} as i_reported
    from community_reply r
    join typist t on t.id = r.typist_id
    where r.post_id = ${postId}::text and r.status in ('visible', 'hidden')
      ${cursor ? sql`and (r.created_at, r.id) > (${cursor.at}::timestamptz, ${cursor.id}::text)` : sql``}
    order by r.created_at asc, r.id asc
    limit ${REPLY_PAGE_SIZE + 1}`));
  const page = rows.slice(0, REPLY_PAGE_SIZE);
  const last = page[page.length - 1];
  const nextCursor = rows.length > REPLY_PAGE_SIZE && last ? `${iso(last.created_at)}~${last.id}` : null;
  const replies = page.map((r): ReplyView => {
    const hidden = r.status === 'hidden';
    return {
      id: r.id,
      createdAt: iso(r.created_at),
      status: hidden ? 'hidden' : 'visible',
      author: authorOf(r, viewer),
      body: hidden && !(viewer !== null && r.typist_id === viewer) ? null : r.body,
      iReported: hidden ? false : r.i_reported,
    };
  });
  return { replies, nextCursor };
}

/** The member's newest counted score: what "Attach my last run" attaches. The numbers come from the score, never from the browser. */
export async function lastRun(
  db: LbDb, viewerUserId: string,
): Promise<{ id: string; wpm: number; accuracy: number; seconds: number; textMode: string } | null> {
  const me = await getTypist(db, viewerUserId);
  if (!me) return null;
  const [row] = await db.select({ id: score.id, wpm: score.wpm, accuracy: score.accuracy, seconds: score.seconds, textMode: score.textMode })
    .from(score).where(and(eq(score.typistId, me.id), eq(score.hidden, false))).orderBy(desc(score.createdAt)).limit(1);
  return row ?? null;
}

// ---------------------------------------------------------------- helpful, delete, owner removal

/** Marks a visible post "helpful", or takes the mark back. */
export async function toggleHelpful(
  db: LbDb, user: SessionUser, postId: unknown,
): Promise<{ ok: true; helpful: boolean; count: number } | { ok: false; reason: 'bad_input' | 'not_found' }> {
  if (typeof postId !== 'string') return { ok: false, reason: 'bad_input' };
  if (!ID_RE.test(postId)) return { ok: false, reason: 'not_found' };
  const [target] = await db.select({ id: communityPost.id }).from(communityPost).where(and(eq(communityPost.id, postId), eq(communityPost.status, 'visible')));
  if (!target) return { ok: false, reason: 'not_found' };
  const me = await ensureTypist(db, user);
  const added = await db.insert(communityLike).values({ postId, typistId: me.id }).onConflictDoNothing().returning({ postId: communityLike.postId });
  const helpful = added.length > 0;
  if (!helpful) await db.delete(communityLike).where(and(eq(communityLike.postId, postId), eq(communityLike.typistId, me.id)));
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(communityLike).where(eq(communityLike.postId, postId));
  return { ok: true, helpful, count: n };
}

/**
 * An author deletes their own post or reply (visible or hidden). The text is cleared and the status becomes
 * 'deleted', but hidden_at is left alone, so deleting a hidden post does not erase the strike.
 */
export async function deleteOwn(
  db: LbDb, user: SessionUser, target: { postId?: unknown; replyId?: unknown },
): Promise<{ ok: true } | { ok: false; reason: 'bad_input' | 'not_found' }> {
  const hasPost = target.postId !== undefined && target.postId !== null;
  const hasReply = target.replyId !== undefined && target.replyId !== null;
  if (hasPost === hasReply) return { ok: false, reason: 'bad_input' };
  const id = hasPost ? target.postId : target.replyId;
  if (typeof id !== 'string') return { ok: false, reason: 'bad_input' };
  if (!ID_RE.test(id)) return { ok: false, reason: 'not_found' };
  const me = await getTypist(db, user.id);
  if (!me) return { ok: false, reason: 'not_found' };
  const done = hasPost
    ? await db.update(communityPost).set({ status: 'deleted', body: '', updatedAt: new Date() })
      .where(and(eq(communityPost.id, id), eq(communityPost.typistId, me.id), inArray(communityPost.status, ['visible', 'hidden']))).returning({ id: communityPost.id })
    : await db.update(communityReply).set({ status: 'deleted', body: '' })
      .where(and(eq(communityReply.id, id), eq(communityReply.typistId, me.id), inArray(communityReply.status, ['visible', 'hidden']))).returning({ id: communityReply.id });
  return done.length ? { ok: true } : { ok: false, reason: 'not_found' };
}

/**
 * The owner's private way to take one post down (a legal or copyright request cannot wait for three reports).
 * Used only by scripts/community-remove.mjs, never by a route. Reports are left as they are.
 */
export async function ownerRemove(db: LbDb, postId: string): Promise<boolean> {
  if (!ID_RE.test(postId)) return false;
  const done = await db.update(communityPost)
    .set({ status: 'hidden', hiddenAt: sql`coalesce(${communityPost.hiddenAt}, now())`, updatedAt: sql`now()` })
    .where(and(eq(communityPost.id, postId), inArray(communityPost.status, ['visible', 'hidden']))).returning({ id: communityPost.id });
  return done.length > 0;
}
