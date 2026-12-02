'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { HIDE_THRESHOLD, TOPICS, type Topic } from '@/lib/community/rules';
import Composer from './Composer';
import PostCard, { type CommunityActions } from './PostCard';
import RulesCard from './RulesCard';
import { TOPIC_LABELS } from './format';
import { useCommunity } from './useCommunity';

const chip = (on: boolean) =>
  `cursor-pointer rounded-full border px-3 py-1 text-sm transition-colors ${on ? 'border-accent bg-accent-bg text-accent' : 'border-transparent text-text-dim hover:bg-surface-raised hover:text-text-bright'}`;

/**
 * The community page. Anyone can read; members post, reply, mark helpful and report. The feed refreshes on its own
 * (see useCommunity). There is no admin: members' reports hide posts, and the rules card says exactly how.
 */
export default function CommunityView({ enabled }: { enabled: boolean }) {
  const [topic, setTopic] = useState<Topic | 'all'>('all');
  const [sort, setSort] = useState<'new' | 'top'>('new');
  const c = useCommunity({ topic, sort, enabled });
  const [notice, setNotice] = useState('');
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(''), 5000);
    return () => clearTimeout(id);
  }, [notice]);

  const actions: CommunityActions = {
    toggleHelpful: c.toggleHelpful, report: c.report, remove: c.remove, reply: c.reply, loadReplies: c.loadReplies,
  };

  return (
    <div className="mx-auto w-full max-w-[780px]">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-bright">Community</h1>
          <p className="mt-1 max-w-[52ch] text-sm text-text-dim">Ask a question, share a run, swap tips. Anyone can read. Log in with Google to post.</p>
        </div>
        {enabled && (
          <div className={`inline-flex items-center gap-2.5 rounded-full border border-surface-border bg-surface-raised py-1 pl-3.5 pr-1.5 font-mono text-xs text-text-dim`}>
            <span className={`h-2 w-2 rounded-full ${c.paused ? 'bg-text-dim' : 'animate-pulse bg-correct'}`} aria-hidden="true" />
            <span>{c.paused ? 'Live feed paused' : 'Live. New posts appear on their own'}</span>
            <button type="button" onClick={() => c.setPaused(!c.paused)} className="cursor-pointer rounded-full bg-surface px-2.5 py-0.5">{c.paused ? 'Resume' : 'Pause'}</button>
          </div>
        )}
      </div>

      {!enabled || c.status === 'unavailable' ? (
        <p className="rounded-xl border border-surface-border bg-surface-raised px-4 py-3 text-sm text-text-dim">
          The community is not available right now. Everything else on FreeTyper works as usual.
        </p>
      ) : (
        <div className="grid gap-4">
          <RulesCard />
          {notice && <p role="status" className="rounded-xl border border-accent bg-accent-bg px-4 py-2.5 text-sm text-text-bright">{notice}</p>}
          {c.loggedIn ? (
            <Composer lastRun={c.lastRun} onPost={c.post} />
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-surface-border bg-surface-raised px-[18px] py-4">
              <span className="max-w-[46ch] text-sm text-text">Join the conversation. Log in with Google to post, reply, mark helpful or report.</span>
              <Link href="/login" className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-surface hover:brightness-110">Log in with Google</Link>
            </div>
          )}

          <article className="grid gap-1.5 rounded-2xl border border-accent bg-accent-bg px-[18px] py-3.5">
            <span className="font-mono text-[11px] uppercase tracking-widest text-accent">Community guide</span>
            <p className="text-[15px] text-text-bright">
              Keep it about typing and be kind. There are no moderators: members keep the place clean. Report spam or abuse, and when {HIDE_THRESHOLD} different members report a post it hides for everyone at once.
            </p>
          </article>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1" role="group" aria-label="Topic">
              <button type="button" aria-pressed={topic === 'all'} className={chip(topic === 'all')} onClick={() => setTopic('all')}>All</button>
              {TOPICS.map((t) => <button key={t} type="button" aria-pressed={topic === t} className={chip(topic === t)} onClick={() => setTopic(t)}>{TOPIC_LABELS[t]}</button>)}
            </div>
            <div className="inline-flex rounded-full border border-surface-border bg-surface-raised p-0.5" role="group" aria-label="Sort">
              {(['new', 'top'] as const).map((s) => (
                <button key={s} type="button" aria-pressed={sort === s} onClick={() => setSort(s)} className={`cursor-pointer rounded-full px-3 py-1 text-[13px] ${sort === s ? 'bg-accent-bg text-accent' : 'text-text-dim'}`}>
                  {s === 'new' ? 'Newest' : 'Most helpful'}
                </button>
              ))}
            </div>
          </div>

          {c.pendingNew > 0 && (
            <button
              type="button"
              onClick={() => { void c.showPending(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="sticky top-2 z-10 cursor-pointer justify-self-center rounded-full bg-accent px-4 py-1.5 text-sm font-semibold text-surface shadow-lg"
            >
              {c.pendingNew} new {c.pendingNew === 1 ? 'post' : 'posts'}
            </button>
          )}

          <div className="grid gap-3.5" aria-live="polite" aria-busy={c.status === 'loading'}>
            {c.status === 'loading' && <p className="px-1 py-6 text-sm text-text-dim">Loading…</p>}
            {c.status === 'ready' && c.posts.length === 0 && (
              <p className="rounded-2xl border border-dashed border-surface-border px-4 py-9 text-center text-sm text-text-dim">No posts here yet. Be the first to write one.</p>
            )}
            {c.posts.map((p) => (
              <PostCard key={p.id} post={p} replies={c.replies[p.id]} loggedIn={c.loggedIn} now={now} actions={actions} notify={setNotice} />
            ))}
          </div>
          {c.hasMore && (
            <button type="button" onClick={() => void c.loadMore()} className="cursor-pointer justify-self-center rounded-lg border border-surface-border px-5 py-2 text-sm text-text hover:bg-surface-raised">Load more</button>
          )}
        </div>
      )}
    </div>
  );
}
