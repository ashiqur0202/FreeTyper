import { authConfigured, getAuth } from '@/lib/auth';
import { json, ownOrigin, sessionUser, smallJson, type SessionUser } from '@/lib/leaderboard/http';

/** Who is asking, for the community routes. Kept apart from http.ts so that file stays free of the login library. */

/** The logged-in person, or null for a guest. Never an error: guests may read. */
export async function optionalUser(request: Request): Promise<SessionUser | null> {
  if (!authConfigured()) return null;
  try {
    const session = await getAuth().api.getSession({ headers: request.headers });
    return session ? { id: session.user.id, name: session.user.name } : null;
  } catch {
    return null;
  }
}

/** A write with no body (helpful, delete): a logged-in person, from our own pages. */
export async function guardedWho(request: Request): Promise<SessionUser | Response> {
  const who = await sessionUser(request);
  if (who instanceof Response) return who;
  if (!ownOrigin(request)) return json({ error: 'bad_origin' }, 403);
  return who;
}

/** A write with a small JSON body (post, reply, report): a logged-in person, from our own pages. */
export async function guardedBody(request: Request): Promise<{ who: SessionUser; body: Record<string, unknown> } | Response> {
  const who = await guardedWho(request);
  if (who instanceof Response) return who;
  const body = await smallJson(request);
  if (body instanceof Response) return body;
  return { who, body: (typeof body === 'object' && body !== null && !Array.isArray(body) ? body : {}) as Record<string, unknown> };
}
