import { LEVELS, levelIndex } from '@/components/skills/typing/levelLadder';

/**
 * The community page's rules, with no database and no network, so they can be tested alone
 * (`npm run test:community-rules`). There is no admin: these rules, enforced by the server, are
 * what keeps the page clean. See docs/superpowers/specs/2026-12-02-community-design.md.
 */

export const POST_MAX = 500;
export const REPLY_MAX = 300;
const BODY_MIN = 2;

/**
 * Every stored topic. `help` is shown as "Questions"; `ideas` and `gear` came with the 2026-12-09 redesign; `runs` is
 * from before it: still accepted, never offered (the My runs tab is a filter on posts with a run attached).
 */
export const TOPICS = ['tips', 'runs', 'help', 'offtopic', 'ideas', 'gear'] as const;
export type Topic = (typeof TOPICS)[number];
/** What the composer offers, in its order. */
export const COMPOSER_TOPICS = ['help', 'tips', 'ideas', 'gear', 'offtopic'] as const satisfies readonly Topic[];
/** Visible posts per tab, sent with the first page of the feed. `runs` is the My runs filter; `runsTopic` is old posts stored as runs. */
export type TopicCounts = { all: number; help: number; tips: number; ideas: number; gear: number; offtopic: number; runs: number; runsTopic: number };
export const REPLY_PAGE_SIZE = 50;
export const REASONS = ['Spam or links', 'Rude or abusive', 'Off-topic', 'Something else'] as const;
export type Reason = (typeof REASONS)[number];

/** Reports from this many different eligible members hide a post or reply for everyone, at once. */
export const HIDE_THRESHOLD = 3;
export const MIN_REPORTER_AGE_MS = 24 * 3_600_000;
export const MAX_REPORTS_PER_DAY = 5;
export const LINK_FREE_AGE_MS = 7 * 86_400_000;
export const POST_COOLDOWN_MS = 60_000;
export const MAX_POSTS_PER_DAY = 10;
export const REPLY_COOLDOWN_MS = 15_000;
export const MAX_REPLIES_PER_DAY = 40;
export const DUPLICATE_WINDOW_MS = 86_400_000;
/** This many hidden posts or replies inside the window pause posting. */
export const STRIKE_WINDOW_MS = 30 * 86_400_000;
export const STRIKES_FOR_PAUSE = 3;
export const PAUSE_MS = 7 * 86_400_000;
export const PAGE_SIZE = 20;

export const isTopic = (x: unknown): x is Topic => typeof x === 'string' && (TOPICS as readonly string[]).includes(x);
export const isReason = (x: unknown): x is Reason => typeof x === 'string' && (REASONS as readonly string[]).includes(x);

export type BodyResult = { ok: true; value: string } | { ok: false; reason: 'bad_input' | 'empty' | 'too_long' };

/**
 * Plain text only: control characters, zero-width spaces and the invisible direction overrides (used to
 * make text read backwards) are dropped, line breaks are kept (never more than one blank line), and the
 * length counts characters, so an emoji is one.
 */
export function cleanBody(raw: unknown, max: number): BodyResult {
  if (typeof raw !== 'string') return { ok: false, reason: 'bad_input' };
  const value = raw
    .replace(/\r\n?/g, '\n')
    .replace(/\t/g, ' ')
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F​‪-‮⁦-⁩﻿]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  const length = [...value].length;
  if (length < BODY_MIN) return { ok: false, reason: 'empty' };
  if (length > max) return { ok: false, reason: 'too_long' };
  return { ok: true, value };
}

// Name endings that make "word.ending" a link. Short and explicit so "e.g." and "5 p.m." are never caught.
const DOMAIN_ENDINGS = 'com|net|org|io|co|info|biz|xyz|app|dev|me|ly|gg|tv|ru|cn|example|link|site|online|shop|top|click';
const LINK_RE = new RegExp(`https?://|\\bwww\\.|\\b[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\\.[a-z0-9-]+)*\\.(?:${DOMAIN_ENDINGS})\\b`, 'i');

export function containsLink(text: string): boolean {
  return LINK_RE.test(text);
}

export function linkAllowed(accountCreatedAt: Date, now: Date): boolean {
  return now.getTime() - accountCreatedAt.getTime() >= LINK_FREE_AGE_MS;
}

export type ReportCheck = { ok: true } | { ok: false; reason: 'not_eligible_to_report' | 'rate_limited' };

/** Only members who are 24 hours old, active and have finished a counted speed test can report; 5 a day. */
export function canReport(a: { accountCreatedAt: Date; countedScores: number; status: string; reportsLast24h: number; now: Date }): ReportCheck {
  if (a.status !== 'active' || a.countedScores < 1 || a.now.getTime() - a.accountCreatedAt.getTime() < MIN_REPORTER_AGE_MS) {
    return { ok: false, reason: 'not_eligible_to_report' };
  }
  if (a.reportsLast24h >= MAX_REPORTS_PER_DAY) return { ok: false, reason: 'rate_limited' };
  return { ok: true };
}

export type PostCheck = { ok: true } | { ok: false; reason: 'rate_limited' };

export function canPost(a: { kind: 'post' | 'reply'; lastAt: Date | null; countLast24h: number; now: Date }): PostCheck {
  const cooldown = a.kind === 'post' ? POST_COOLDOWN_MS : REPLY_COOLDOWN_MS;
  const perDay = a.kind === 'post' ? MAX_POSTS_PER_DAY : MAX_REPLIES_PER_DAY;
  if (a.lastAt && a.now.getTime() - a.lastAt.getTime() < cooldown) return { ok: false, reason: 'rate_limited' };
  if (a.countLast24h >= perDay) return { ok: false, reason: 'rate_limited' };
  return { ok: true };
}

/**
 * The end of an active posting pause, or null. A member with three or more posts or replies hidden in the
 * last 30 days cannot post until 7 days after the most recent hide. Each later hide pauses again.
 */
export function postingPausedUntil(hiddenAt: Date[], now: Date): Date | null {
  const recent = hiddenAt.filter((d) => now.getTime() - d.getTime() < STRIKE_WINDOW_MS).sort((a, b) => b.getTime() - a.getTime());
  if (recent.length < STRIKES_FOR_PAUSE) return null;
  const until = new Date(recent[0].getTime() + PAUSE_MS);
  return now.getTime() < until.getTime() ? until : null;
}

/** The site's own speed level for a best speed; null when the member has no counted score ("New typist"). */
export function levelFor(bestWpm: number | null): { name: string; index: number } | null {
  if (bestWpm === null) return null;
  const index = levelIndex(bestWpm);
  return { name: LEVELS[index].name, index };
}
