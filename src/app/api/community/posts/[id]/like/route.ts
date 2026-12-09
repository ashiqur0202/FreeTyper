import { getDb } from '@/lib/db';
import { json } from '@/lib/leaderboard/http';
import { answer } from '@/lib/community/http';
import { afterWrite, tooFast } from '@/lib/community/limits';
import { guardedWho } from '@/lib/community/session';
import { toggleHelpful } from '@/lib/community/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Marks a post helpful, or takes the mark back. Answers { ok, helpful, count }. */
export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const who = await guardedWho(request);
  if (who instanceof Response) return who;
  const slow = tooFast(who.id);
  if (slow) return slow;
  const { id } = await ctx.params;
  try {
    return afterWrite(answer(await toggleHelpful(getDb(), who, id)));
  } catch {
    return json({ error: 'server_error' }, 500);
  }
}
