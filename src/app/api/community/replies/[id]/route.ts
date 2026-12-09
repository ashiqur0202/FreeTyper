import { getDb } from '@/lib/db';
import { json } from '@/lib/leaderboard/http';
import { answer } from '@/lib/community/http';
import { afterWrite, tooFast } from '@/lib/community/limits';
import { guardedWho } from '@/lib/community/session';
import { deleteOwn } from '@/lib/community/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** An author deletes their own reply. Someone else's reply (or an unknown id) is "not found". */
export async function DELETE(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const who = await guardedWho(request);
  if (who instanceof Response) return who;
  const slow = tooFast(who.id);
  if (slow) return slow;
  const { id } = await ctx.params;
  try {
    return afterWrite(answer(await deleteOwn(getDb(), who, { replyId: id })));
  } catch {
    return json({ error: 'server_error' }, 500);
  }
}
