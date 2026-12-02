import type { PostView } from './store';

/**
 * Merges the first page of the feed, fetched by a poll, into what the reader already has on screen (newest
 * first). Pure, so it can be tested alone (`npm run test:community-feed`). Rules:
 *  - a post already on screen is replaced in place by its new version (counts, hidden state), never moved;
 *  - posts newer than anything on screen go to the top when the reader is at the top, otherwise they are only
 *    counted (`pendingNew`) so the page does not jump under their eyes;
 *  - posts the reader loaded further down (older pages) stay;
 *  - a post that should be on the first page but is no longer there (its author deleted it) is removed.
 */
export function applyPoll(current: PostView[], incoming: PostView[], atTop: boolean): { posts: PostView[]; pendingNew: number } {
  if (current.length === 0) return { posts: incoming, pendingNew: 0 };
  const byId = new Map(incoming.map((p) => [p.id, p]));
  const onScreen = new Set(current.map((p) => p.id));
  const newest = current.reduce((m, p) => (p.createdAt > m ? p.createdAt : m), current[0].createdAt);
  const oldestIncoming = incoming.reduce<string | null>((m, p) => (m === null || p.createdAt < m ? p.createdAt : m), null);

  const kept = current
    .filter((p) => byId.has(p.id) || oldestIncoming === null || p.createdAt < oldestIncoming)
    .map((p) => byId.get(p.id) ?? p);
  const fresh = incoming.filter((p) => !onScreen.has(p.id) && p.createdAt > newest);
  return atTop ? { posts: [...fresh, ...kept], pendingNew: 0 } : { posts: kept, pendingNew: fresh.length };
}

/** The body of a report request: a reply is reported by its own id only (sending the post id too is refused by the server). */
export function reportBody(target: { postId: string; replyId?: string }, reason: string): { postId?: string; replyId?: string; reason: string } {
  return target.replyId ? { replyId: target.replyId, reason } : { postId: target.postId, reason };
}
