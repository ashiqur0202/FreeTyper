import { getDb } from '@/lib/db';
import { json, sessionUser } from '@/lib/leaderboard/http';
import { lastRun } from '@/lib/community/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** What the composer needs about the logged-in member: their newest counted run, for "Attach my last run". */
export async function GET(request: Request) {
  const who = await sessionUser(request);
  if (who instanceof Response) return who;
  try {
    return json({ lastRun: await lastRun(getDb(), who.id) });
  } catch {
    return json({ error: 'server_error' }, 500);
  }
}
