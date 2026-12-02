import { randomUUID } from 'node:crypto';
import { and, eq, gte, isNotNull, max, sql } from 'drizzle-orm';
import { communityPost, communityReply, communityReport, score } from '@/lib/db/schema';
import { ensureTypist, type LbDb } from '@/lib/leaderboard/store';
import {
  canPost, canReport, cleanBody, containsLink, DUPLICATE_WINDOW_MS, HIDE_THRESHOLD, isReason, isTopic, linkAllowed, POST_MAX, postingPausedUntil, REPLY_MAX, STRIKE_WINDOW_MS,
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

export async function createPost(
  db: LbDb, user: SessionUser, input: { body: unknown; topic: unknown; scoreId?: unknown }, now = new Date(),
): Promise<CreateResult> {
  const text = cleanBody(input.body, POST_MAX);
  if (!text.ok) return text;
  if (!isTopic(input.topic)) return { ok: false, reason: 'bad_topic' };
  const wantsRun = input.scoreId !== undefined && input.scoreId !== null;
  if (wantsRun && (typeof input.scoreId !== 'string' || input.scoreId.length > 64)) return { ok: false, reason: 'bad_input' };
  const me = await ensureTypist(db, user);
  const check = await allowed(db, 'post', me, text.value, now);
  if (!check.ok) return check;
  let scoreId: string | null = null;
  if (wantsRun) {
    const [mine] = await db.select({ id: score.id }).from(score).where(and(eq(score.id, input.scoreId as string), eq(score.typistId, me.id)));
    if (!mine) return { ok: false, reason: 'not_your_score' };
    scoreId = mine.id;
  }
  const id = randomUUID();
  await db.insert(communityPost).values({ id, typistId: me.id, topic: input.topic, body: text.value, scoreId, createdAt: now, updatedAt: now });
  return { ok: true, id };
}

export async function createReply(db: LbDb, user: SessionUser, postId: unknown, body: unknown, now = new Date()): Promise<CreateResult> {
  const text = cleanBody(body, REPLY_MAX);
  if (!text.ok) return text;
  if (typeof postId !== 'string' || postId.length > 64) return { ok: false, reason: 'not_found' };
  const [target] = await db.select({ id: communityPost.id }).from(communityPost)
    .where(and(eq(communityPost.id, postId), eq(communityPost.status, 'visible')));
  if (!target) return { ok: false, reason: 'not_found' };
  const me = await ensureTypist(db, user);
  const check = await allowed(db, 'reply', me, text.value, now);
  if (!check.ok) return check;
  const id = randomUUID();
  await db.insert(communityReply).values({ id, postId: target.id, typistId: me.id, body: text.value, createdAt: now });
  return { ok: true, id };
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
  if (typeof id !== 'string' || id.length > 64) return { ok: false, reason: 'bad_input' };
  const reason = target.reason;
  const me = await ensureTypist(db, user);

  return db.transaction(async (tx): Promise<ReportResult> => {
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
