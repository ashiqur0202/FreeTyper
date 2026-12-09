import { authConfigured } from '@/lib/auth';
import { dbReady, getDb } from '@/lib/db';
import { json } from '@/lib/leaderboard/http';
import { answer } from '@/lib/community/http';
import { afterWrite } from '@/lib/community/limits';
import { guardedBody, optionalUser } from '@/lib/community/session';
import { createReply, listReplies } from '@/lib/community/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** The replies of one post, oldest first. Open to everyone; a hidden reply has no text (except for its author). */
export async function GET(request: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!authConfigured()) return json({ error: 'accounts_unavailable' }, 503);
  await dbReady();
  const { id } = await ctx.params;
  const who = await optionalUser(request);
  try {
    const replies = await listReplies(getDb(), who?.id ?? null, id);
    return replies ? json({ replies }) : json({ error: 'not_found' }, 404);
  } catch {
    return json({ error: 'server_error' }, 500);
  }
}

/** A new reply: { body }. */
export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const g = await guardedBody(request);
  if (g instanceof Response) return g;
  const { id } = await ctx.params;
  try {
    return afterWrite(answer(await createReply(getDb(), g.who, id, g.body.body)));
  } catch {
    return json({ error: 'server_error' }, 500);
  }
}
