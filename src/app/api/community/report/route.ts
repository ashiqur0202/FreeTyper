import { getDb } from '@/lib/db';
import { json } from '@/lib/leaderboard/http';
import { answer } from '@/lib/community/http';
import { afterWrite } from '@/lib/community/limits';
import { guardedBody } from '@/lib/community/session';
import { reportTarget } from '@/lib/community/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * A private report on a post or reply: { postId | replyId, reason }. Answers { ok, hidden } and never says who
 * else reported or how many. The third report from three different eligible members hides the target at once.
 */
export async function POST(request: Request) {
  const g = await guardedBody(request);
  if (g instanceof Response) return g;
  try {
    return afterWrite(answer(await reportTarget(getDb(), g.who, { postId: g.body.postId, replyId: g.body.replyId, reason: g.body.reason })));
  } catch {
    return json({ error: 'server_error' }, 500);
  }
}
