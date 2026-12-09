import { answer } from './http';

/**
 * Two small in-memory guards for the community routes (tested alone: `npm run test:community-limits`):
 *  - an action limit for Helpful taps and deletes (posts, replies and reports have their own limits in rules.ts,
 *    checked against the database);
 *  - a short cache of the feed as guests see it, so every open tab polling the page does not run the full feed
 *    query. Any write clears it, so a new post shows on the next poll.
 * Both live in this server's memory: right for the one container the site runs as. With several containers each
 * would keep its own count and cache (the limit would be per container, guests could see a post up to
 * FEED_CACHE_MS late).
 */

export const ACTIONS_PER_MINUTE = 30;
export const FEED_CACHE_MS = 10_000;
const MAX_CACHE_KEYS = 200;

export function createActionLimiter(max: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  let lastSweep = 0;
  return {
    /** True (and counted) when `key` has had fewer than `max` allowed actions in the last `windowMs`. */
    allow(key: string, now = Date.now()): boolean {
      if (now - lastSweep >= windowMs) {
        for (const [k, times] of hits) if (times.every((at) => now - at >= windowMs)) hits.delete(k);
        lastSweep = now;
      }
      const recent = (hits.get(key) ?? []).filter((at) => now - at < windowMs);
      if (recent.length >= max) {
        hits.set(key, recent);
        return false;
      }
      recent.push(now);
      hits.set(key, recent);
      return true;
    },
    size: () => hits.size,
  };
}

export function createFeedCache(ttlMs: number) {
  const entries = new Map<string, { at: number; value: unknown }>();
  return {
    get(key: string, now = Date.now()): unknown {
      const hit = entries.get(key);
      if (!hit) return undefined;
      if (now - hit.at >= ttlMs) {
        entries.delete(key);
        return undefined;
      }
      return hit.value;
    },
    set(key: string, value: unknown, now = Date.now()): void {
      entries.delete(key);
      entries.set(key, { at: now, value });
      while (entries.size > MAX_CACHE_KEYS) entries.delete(entries.keys().next().value as string);
    },
    clear: () => entries.clear(),
    size: () => entries.size,
  };
}

export const feedCacheKey = (topic: string | null, sort: string | null, before: string | null): string =>
  `${topic ?? ''}|${sort ?? ''}|${before ?? ''}`;

type Memory = { actions: ReturnType<typeof createActionLimiter>; feed: ReturnType<typeof createFeedCache> };
const g = globalThis as typeof globalThis & { __freetyperCommunity?: Memory };

/** One limiter and one cache for the whole server; on globalThis because each route can be bundled on its own. */
export function communityMemory(): Memory {
  g.__freetyperCommunity ??= { actions: createActionLimiter(ACTIONS_PER_MINUTE, 60_000), feed: createFeedCache(FEED_CACHE_MS) };
  return g.__freetyperCommunity;
}

/** The "too fast" answer when this member has used up their actions for the minute, else null. */
export function tooFast(memberId: string): Response | null {
  return communityMemory().actions.allow(memberId) ? null : answer({ ok: false, reason: 'rate_limited' });
}

/** A write's response, passed through; a successful write clears the guest feed cache so the change shows at once. */
export function afterWrite(res: Response): Response {
  if (res.ok) communityMemory().feed.clear();
  return res;
}
