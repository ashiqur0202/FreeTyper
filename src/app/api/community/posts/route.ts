import { authConfigured } from '@/lib/auth';
import { dbReady, getDb } from '@/lib/db';
import { json } from '@/lib/leaderboard/http';
import { answer, etagFor } from '@/lib/community/http';
import { guardedBody, optionalUser } from '@/lib/community/session';
import { createPost, listPosts } from '@/lib/community/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * The community feed: ?topic=tips|runs|help|offtopic &sort=new|top &before=<cursor>. Open to everyone, no login;
 * a logged-in reader also gets their own helpful and reported flags. Hidden posts come without their text (except
 * to their author). Sends an ETag so the page can poll cheaply: an unchanged feed answers 304.
 */
export async function GET(request: Request) {
  if (!authConfigured()) return json({ error: 'accounts_unavailable' }, 503);
  await dbReady();
  const who = await optionalUser(request);
  const q = new URL(request.url).searchParams;
  try {
    const feed = await listPosts(getDb(), who?.id ?? null, { topic: q.get('topic'), sort: q.get('sort'), before: q.get('before') });
    const etag = etagFor(feed);
    const headers = { ETag: etag, 'Cache-Control': 'no-store' };
    if (request.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers });
    return Response.json(feed, { headers });
  } catch {
    return json({ error: 'server_error' }, 500);
  }
}

/** A new post: { body, topic, scoreId? }. Every rule is checked by the store. */
export async function POST(request: Request) {
  const g = await guardedBody(request);
  if (g instanceof Response) return g;
  try {
    return answer(await createPost(getDb(), g.who, { body: g.body.body, topic: g.body.topic, scoreId: g.body.scoreId }));
  } catch {
    return json({ error: 'server_error' }, 500);
  }
}
