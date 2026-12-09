import { getDb } from '@/lib/db';
import { json, sessionUser } from '@/lib/leaderboard/http';
import { getTypist } from '@/lib/leaderboard/store';
import { lastRun } from '@/lib/community/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** What the composer needs about the logged-in member: their public username (null before their first post or score) and newest counted run. */
export async function GET(request: Request) {
  const who = await sessionUser(request);
  if (who instanceof Response) return who;
  try {
    const db = getDb();
    return json({ username: (await getTypist(db, who.id))?.username ?? null, lastRun: await lastRun(db, who.id) });
  } catch {
    return json({ error: 'server_error' }, 500);
  }
}
