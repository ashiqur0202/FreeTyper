import { createHash } from 'node:crypto';

/**
 * Small helpers for the community routes. Pure (no login library, no database), so they can be tested alone:
 * `npm run test:community-http`. Nothing here logs a request, a username or a post.
 */

const STATUS: Record<string, number> = {
  bad_input: 400, empty: 400, too_long: 400, bad_topic: 400, link_not_allowed: 400, bad_json: 400,
  signed_out: 401,
  not_your_score: 403, own_post: 403, not_eligible_to_report: 403, bad_origin: 403,
  not_found: 404,
  duplicate: 409, already_reported: 409,
  too_large: 413,
  rate_limited: 429, posting_paused: 429,
  accounts_unavailable: 503, community_unavailable: 503,
};

/** The HTTP status for an error code from the store or the helpers (an unknown code is a 500). */
export const statusFor = (reason: string): number => STATUS[reason] ?? 500;

/** Every code the routes can send, so the page can be tested to have a sentence for each. */
export const ERROR_CODES: readonly string[] = Object.keys(STATUS);

/** A weak ETag from the exact body a reader would get, so an unchanged feed costs one tiny 304. */
export const etagFor = (body: unknown): string => `W/"${createHash('sha1').update(JSON.stringify(body)).digest('hex')}"`;

const NO_STORE = { 'Cache-Control': 'no-store' };

export type StoreAnswer = ({ ok: true } & Record<string, unknown>) | { ok: false; reason: string; until?: string };

/** A store result as the response the routes send: `{ ok: true, … }`, or `{ error: <code> }` with the right status. */
export function answer(result: StoreAnswer): Response {
  if (result.ok) return Response.json(result, { headers: NO_STORE });
  const body = result.until ? { error: result.reason, until: result.until } : { error: result.reason };
  return Response.json(body, { status: statusFor(result.reason), headers: NO_STORE });
}
