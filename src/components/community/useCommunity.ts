'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { applyPoll, reportBody } from '@/lib/community/feed';
import { FALLBACK_MESSAGE, messageFor } from '@/lib/community/messages';
import type { Topic, TopicCounts } from '@/lib/community/rules';
import type { PostView, ReplyView } from '@/lib/community/store';
import { useAccount } from '@/lib/sync/useAccount';

/**
 * The community page's data: loads the feed, keeps it live by polling the first page every 15 seconds while the
 * tab is visible (an ETag makes an unchanged feed a tiny 304), and wraps every action. The server decides every
 * rule; this only asks and shows the answer. Nothing typed ever sits in this hook, so a poll cannot lose it.
 */

export interface LastRun { id: string; wpm: number; accuracy: number; seconds: number; textMode: string }
export type ActionResult = { ok: true } | { ok: false; message: string };
export type Target = { postId: string } | { postId: string; replyId: string };
type Sort = 'new' | 'top';
type Data = { key: string; posts: PostView[]; nextCursor: string | null; unavailable: boolean };
type Page = { posts: PostView[]; nextCursor: string | null; counts?: TopicCounts };
type RepliesState = { list: ReplyView[]; nextCursor: string | null };

const POLL_MS = [15_000, 30_000, 60_000];
const atTop = () => typeof window !== 'undefined' && window.scrollY < 240;

const errorOf = async (res: Response): Promise<string> => {
  try { return messageFor(((await res.json()) as { error?: string }).error ?? ''); } catch { return FALLBACK_MESSAGE; }
};

export function useCommunity(opts: { topic: Topic | 'all'; sort: Sort; enabled: boolean }) {
  const { topic, sort, enabled } = opts;
  const loggedIn = !!useAccount();
  const key = `${topic}|${sort}`;
  const [data, setData] = useState<Data>({ key: '', posts: [], nextCursor: null, unavailable: false });
  const [pendingNew, setPendingNew] = useState(0);
  const [paused, setPaused] = useState(false);
  const [lastRunState, setLastRun] = useState<LastRun | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [counts, setCounts] = useState<TopicCounts | null>(null);
  const [replies, setReplies] = useState<Record<string, RepliesState>>({});
  const ready = data.key === key;
  const posts = ready ? data.posts : [];
  const postsRef = useRef<PostView[]>([]);
  const repliesRef = useRef<Record<string, RepliesState>>({});
  const etag = useRef<string | null>(null);
  useEffect(() => { postsRef.current = posts; repliesRef.current = replies; });

  const url = useCallback((before?: string) => {
    const q = new URLSearchParams();
    if (topic !== 'all') q.set('topic', topic);
    q.set('sort', sort);
    if (before) q.set('before', before);
    return `/api/community/posts?${q}`;
  }, [topic, sort]);

  const mapPosts = useCallback((fn: (p: PostView[]) => PostView[]) => setData((d) => ({ ...d, posts: fn(d.posts) })), []);

  /** One request for the first page. 'same' = unchanged (304), null = failed. */
  const fetchFirst = useCallback(async (useEtag: boolean): Promise<Page | 'same' | 'unavailable' | null> => {
    try {
      const res = await fetch(url(), { headers: useEtag && etag.current ? { 'If-None-Match': etag.current } : {}, cache: 'no-store' });
      if (res.status === 304) return 'same';
      if (res.status === 503) return 'unavailable';
      if (!res.ok) return null;
      etag.current = res.headers.get('ETag');
      return (await res.json()) as Page;
    } catch {
      return null;
    }
  }, [url]);

  // Load when the topic or sort changes.
  useEffect(() => {
    if (!enabled) return;
    let stale = false;
    etag.current = null;
    void (async () => {
      const r = await fetchFirst(false);
      if (stale) return;
      if (r === 'unavailable' || r === null || r === 'same') return setData({ key, posts: [], nextCursor: null, unavailable: true });
      setPendingNew(0);
      if (r.counts) setCounts(r.counts);
      setData({ key, posts: r.posts, nextCursor: r.nextCursor, unavailable: false });
    })();
    return () => { stale = true; };
  }, [enabled, key, fetchFirst]);

  /** Merge the first page into what is on screen. New posts join the top only when asked (or when the reader is at the top). */
  const refreshFirst = useCallback(async (toTop: boolean, useEtag = false): Promise<boolean> => {
    const r = await fetchFirst(useEtag);
    if (r === 'same') return true;
    if (r === null || r === 'unavailable') return false;
    if (r.counts) setCounts(r.counts);
    // A successful poll means the community is reachable again: clear a "not available" left by an earlier failed load.
    setData((d) => (d.unavailable ? { ...d, unavailable: false, nextCursor: d.posts.length === 0 ? r.nextCursor : d.nextCursor } : d));
    if (sort === 'top') {
      const byId = new Map(r.posts.map((p) => [p.id, p]));
      mapPosts((cur) => cur.map((p) => byId.get(p.id) ?? p));
      return true;
    }
    const merged = applyPoll(postsRef.current, r.posts, toTop || atTop());
    mapPosts(() => merged.posts);
    setPendingNew(merged.pendingNew);
    return true;
  }, [fetchFirst, sort, mapPosts]);

  // Poll while the tab is visible, slower after errors.
  useEffect(() => {
    if (!enabled || paused || !ready) return;
    let stop = false;
    let fails = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = async () => {
      if (stop) return;
      if (document.visibilityState === 'visible') fails = (await refreshFirst(false, true)) ? 0 : fails + 1;
      if (!stop) timer = setTimeout(tick, POLL_MS[Math.min(fails, POLL_MS.length - 1)]);
    };
    timer = setTimeout(tick, POLL_MS[0]);
    const onVisible = () => { if (document.visibilityState === 'visible') { clearTimeout(timer); void tick(); } };
    document.addEventListener('visibilitychange', onVisible);
    return () => { stop = true; clearTimeout(timer); document.removeEventListener('visibilitychange', onVisible); };
  }, [enabled, paused, ready, refreshFirst]);

  // The member's newest counted run, for "Attach my last run".
  useEffect(() => {
    if (!enabled || !loggedIn) return;
    let stale = false;
    void fetch('/api/community/me', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { lastRun?: LastRun | null; username?: string | null } | null) => { if (!stale) { setLastRun(j?.lastRun ?? null); setUsername(j?.username ?? null); } })
      .catch(() => {});
    return () => { stale = true; };
  }, [enabled, loggedIn]);

  const send = useCallback(async (method: 'POST' | 'DELETE', path: string, body?: unknown): Promise<{ ok: true; json: Record<string, unknown> } | { ok: false; message: string }> => {
    try {
      const res = await fetch(path, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' });
      if (!res.ok) return { ok: false, message: await errorOf(res) };
      return { ok: true, json: (await res.json()) as Record<string, unknown> };
    } catch {
      return { ok: false, message: FALLBACK_MESSAGE };
    }
  }, []);

  /** Loads a post's replies again from the first page, keeping as many as were on screen (so a reply sent after "Show more" stays visible). */
  const loadReplies = useCallback(async (postId: string) => {
    try {
      const shown = Math.max(1, repliesRef.current[postId]?.list.length ?? 0);
      const list: ReplyView[] = [];
      let after: string | null = null;
      do {
        const q = after ? `?after=${encodeURIComponent(after)}` : '';
        const res = await fetch(`/api/community/posts/${encodeURIComponent(postId)}/replies${q}`, { cache: 'no-store' });
        if (res.status === 404) { mapPosts((cur) => cur.filter((p) => p.id !== postId || p.status === 'hidden')); return; }
        if (!res.ok) return;
        const j = (await res.json()) as { replies: ReplyView[]; nextCursor: string | null };
        list.push(...j.replies);
        after = j.nextCursor;
      } while (after && list.length < shown);
      setReplies((r) => ({ ...r, [postId]: { list, nextCursor: after } }));
    } catch { /* the next open tries again */ }
  }, [mapPosts]);

  const moreReplies = useCallback(async (postId: string) => {
    const cur = repliesRef.current[postId];
    if (!cur?.nextCursor) return;
    try {
      const res = await fetch(`/api/community/posts/${encodeURIComponent(postId)}/replies?after=${encodeURIComponent(cur.nextCursor)}`, { cache: 'no-store' });
      if (!res.ok) return;
      const j = (await res.json()) as { replies: ReplyView[]; nextCursor: string | null };
      setReplies((r) => {
        const had = r[postId]?.list ?? [];
        return { ...r, [postId]: { list: [...had, ...j.replies.filter((x) => !had.some((h) => h.id === x.id))], nextCursor: j.nextCursor } };
      });
    } catch { /* the button stays; try again */ }
  }, []);

  const post = useCallback(async (input: { body: string; topic: Topic; scoreId?: string }): Promise<ActionResult> => {
    const r = await send('POST', '/api/community/posts', input);
    if (!r.ok) return r;
    await refreshFirst(true);
    return { ok: true };
  }, [send, refreshFirst]);

  const reply = useCallback(async (postId: string, body: string): Promise<ActionResult> => {
    const r = await send('POST', `/api/community/posts/${encodeURIComponent(postId)}/replies`, { body });
    if (!r.ok) return r;
    mapPosts((cur) => cur.map((p) => (p.id === postId ? { ...p, replies: p.replies + 1 } : p)));
    await loadReplies(postId);
    return { ok: true };
  }, [send, mapPosts, loadReplies]);

  const toggleHelpful = useCallback(async (postId: string): Promise<ActionResult> => {
    const r = await send('POST', `/api/community/posts/${encodeURIComponent(postId)}/like`);
    if (!r.ok) return r;
    mapPosts((cur) => cur.map((p) => (p.id === postId ? { ...p, helpful: r.json.count as number, iHelped: r.json.helpful as boolean } : p)));
    return { ok: true };
  }, [send, mapPosts]);

  const report = useCallback(async (target: Target & { reason: string }): Promise<ActionResult> => {
    const r = await send('POST', '/api/community/report', reportBody(target, target.reason));
    if (!r.ok) return r;
    if (r.json.hidden) {
      await refreshFirst(false);
      if ('replyId' in target) await loadReplies(target.postId);
    } else if ('replyId' in target) {
      setReplies((all) => {
        const cur = all[target.postId];
        return cur ? { ...all, [target.postId]: { ...cur, list: cur.list.map((x) => (x.id === target.replyId ? { ...x, iReported: true } : x)) } } : all;
      });
    } else {
      mapPosts((cur) => cur.map((p) => (p.id === target.postId ? { ...p, iReported: true } : p)));
    }
    return { ok: true };
  }, [send, refreshFirst, loadReplies, mapPosts]);

  const remove = useCallback(async (target: Target): Promise<ActionResult> => {
    const r = await send('DELETE', 'replyId' in target ? `/api/community/replies/${encodeURIComponent(target.replyId)}` : `/api/community/posts/${encodeURIComponent(target.postId)}`);
    if (!r.ok) return r;
    if ('replyId' in target) {
      mapPosts((cur) => cur.map((p) => (p.id === target.postId ? { ...p, replies: Math.max(0, p.replies - 1) } : p)));
      await loadReplies(target.postId);
    } else {
      mapPosts((cur) => cur.filter((p) => p.id !== target.postId));
    }
    return { ok: true };
  }, [send, mapPosts, loadReplies]);

  const loadMore = useCallback(async () => {
    if (!data.nextCursor) return;
    try {
      const res = await fetch(url(data.nextCursor), { cache: 'no-store' });
      if (!res.ok) return;
      const page = (await res.json()) as Page;
      setData((d) => ({ ...d, posts: [...d.posts, ...page.posts.filter((p) => !d.posts.some((x) => x.id === p.id))], nextCursor: page.nextCursor }));
    } catch { /* the button stays; try again */ }
  }, [data.nextCursor, url]);

  const showPending = useCallback(() => refreshFirst(true), [refreshFirst]);

  return {
    posts,
    status: (!ready ? 'loading' : data.unavailable ? 'unavailable' : 'ready') as 'loading' | 'ready' | 'unavailable',
    hasMore: ready && data.nextCursor !== null,
    pendingNew,
    paused,
    setPaused,
    lastRun: loggedIn ? lastRunState : null,
    username: loggedIn ? username : null,
    counts,
    loggedIn,
    replies,
    showPending,
    loadMore,
    post,
    reply,
    toggleHelpful,
    report,
    remove,
    loadReplies,
    moreReplies,
  };
}
