'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Composer from './Composer';
import PostCard, { type CommunityActions } from './PostCard';
import RulesCard from './RulesCard';
import { EMPTY_TEXT, EMPTY_TITLE, TABS, tabCount, tabLabel, topicDot, type Tab } from './format';
import { useCommunity } from './useCommunity';

const RULES_ID = 'community-rules';

/** Keycaps for an empty tab; decoration only. */
function Keycaps() {
  return (
    <span className="flex gap-2" aria-hidden="true">
      {['?', ':', ')'].map((k) => (
        <b key={k} className="grid h-10 w-10 place-items-center rounded-[9px] border border-b-[3px] border-surface-border bg-surface font-mono text-accent">{k}</b>
      ))}
    </span>
  );
}

/**
 * The community page (redesign 2026-12-09, docs/superpowers/specs/2026-12-09-community-redesign.md). Anyone can read;
 * members post, reply, mark helpful and report. The feed refreshes on its own (see useCommunity). There is no admin:
 * members' reports hide posts, and the rules panel says exactly how.
 */
export default function CommunityView({ enabled }: { enabled: boolean }) {
  const [tab, setTab] = useState<Tab>('all');
  const [sort, setSort] = useState<'new' | 'top'>('new');
  const c = useCommunity({ topic: tab, sort, enabled });
  const [notice, setNotice] = useState('');
  const [rulesOpen, setRulesOpen] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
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
    toggleHelpful: c.toggleHelpful, report: c.report, remove: c.remove, reply: c.reply, loadReplies: c.loadReplies, moreReplies: c.moreReplies,
  };
  const writeFirst = () => {
    setComposerOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const available = enabled && c.status !== 'unavailable';

  return (
    <div className="mx-auto grid w-full max-w-[720px] gap-4">
      <header className="grid gap-1.5">
        <p className="flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.14em] text-accent">
          <i className="inline-block h-px w-[22px] bg-accent" aria-hidden="true" />FreeTyper
        </p>
        <h1 className="text-[2rem] font-semibold leading-tight tracking-tight text-text-bright">Community</h1>
        <p className="max-w-[52ch] text-[15px] text-text-dim">Ask, share a run, swap tips. Guests can read; log in with Google to post.</p>
      </header>

      {available && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-surface-border bg-surface-raised px-3 py-1 text-[12.5px] text-text-dim">
            <span className={`h-2 w-2 rounded-full ${c.paused ? 'bg-text-dim' : 'animate-pulse bg-[var(--topic-runs)]'}`} aria-hidden="true" />
            {c.paused ? 'Paused' : 'Live'}
            <button type="button" onClick={() => c.setPaused(!c.paused)} className="cursor-pointer text-text-bright underline underline-offset-2">
              {c.paused ? 'Resume' : 'Pause'}
            </button>
          </span>
          <button
            type="button"
            aria-expanded={rulesOpen}
            aria-controls={RULES_ID}
            onClick={() => setRulesOpen(!rulesOpen)}
            className={`cursor-pointer rounded-full border px-3 py-1 text-[12.5px] transition-colors ${rulesOpen ? 'border-accent bg-accent-bg text-accent' : 'border-surface-border bg-surface-raised text-text-dim hover:text-text-bright'}`}
          >
            Rules
          </button>
        </div>
      )}

      {!available ? (
        <p className="rounded-xl border border-surface-border bg-surface-raised px-4 py-3 text-sm text-text-dim">
          The community is not available right now. Everything else on FreeTyper works as usual.
        </p>
      ) : (
        <>
          {rulesOpen && <RulesCard id={RULES_ID} />}
          {notice && <p role="status" className="rounded-xl border border-accent bg-accent-bg px-4 py-2.5 text-sm text-text-bright">{notice}</p>}
          {c.loggedIn ? (
            <Composer username={c.username} lastRun={c.lastRun} onPost={c.post} open={composerOpen} onOpenChange={setComposerOpen} suggestedTopic={tab} />
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-surface-border bg-surface-raised px-4 py-3">
              <span className="text-sm text-text">Log in with Google to post, reply, mark helpful or report.</span>
              <Link href="/login" className="rounded-full bg-accent px-4 py-1.5 text-sm font-semibold text-surface hover:brightness-110">Log in with Google</Link>
            </div>
          )}

          <div className="sticky top-0 z-10 -mx-1 grid gap-1.5 bg-surface px-1 pb-1 pt-1.5">
            <div
              role="tablist"
              aria-label="Topic"
              className="flex min-w-0 overflow-x-auto border-b border-surface-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {TABS.map((t) => {
                const n = tabCount(t, c.counts);
                const on = tab === t;
                return (
                  <button
                    key={t}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setTab(t)}
                    className={`-mb-px inline-flex flex-none cursor-pointer items-center gap-1.5 whitespace-nowrap border-b-2 px-2.5 py-2 text-sm font-medium transition-colors ${on ? 'border-accent text-text-bright' : 'border-transparent text-text-dim hover:text-text-bright'}`}
                  >
                    <i className="h-2 w-2 rounded-full" style={{ background: topicDot(t) }} aria-hidden="true" />
                    {tabLabel(t)}
                    {n !== null && (
                      <span className={`rounded-full px-[7px] py-px font-mono text-[11px] ${on ? 'bg-accent-bg text-accent' : 'bg-surface-raised'}`}>{n}</span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="inline-flex justify-self-end rounded-full bg-surface-raised p-[3px]" role="group" aria-label="Sort">
              {(['new', 'top'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={sort === s}
                  onClick={() => setSort(s)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-[13px] ${sort === s ? 'bg-surface text-text-bright' : 'text-text-dim'}`}
                >
                  {s === 'new' ? 'Newest' : 'Most helpful'}
                </button>
              ))}
            </div>
          </div>

          {c.pendingNew > 0 && (
            <button
              type="button"
              onClick={() => { void c.showPending(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="sticky top-14 z-10 cursor-pointer justify-self-center rounded-full bg-accent px-4 py-1.5 text-sm font-semibold text-surface shadow-lg"
            >
              {c.pendingNew} new {c.pendingNew === 1 ? 'post' : 'posts'}
            </button>
          )}

          <div className="grid gap-3" aria-live="polite" aria-busy={c.status === 'loading'}>
            {c.status === 'loading' && <p className="px-1 py-6 text-sm text-text-dim">Loading…</p>}
            {c.status === 'ready' && c.posts.length === 0 && (
              <div className="grid justify-items-center gap-2 rounded-2xl border border-surface-border bg-surface-raised px-5 py-7 text-center">
                <Keycaps />
                <b className="text-[1.05rem] text-text-bright">{EMPTY_TITLE[tab]}</b>
                <p className="max-w-[44ch] text-sm text-text-dim">{EMPTY_TEXT[tab]}</p>
                {c.loggedIn ? (
                  <button type="button" onClick={writeFirst} className="mt-1 cursor-pointer rounded-full bg-accent px-4 py-1.5 text-sm font-semibold text-surface hover:brightness-110">
                    Write the first post
                  </button>
                ) : (
                  <Link href="/login" className="mt-1 rounded-full bg-accent px-4 py-1.5 text-sm font-semibold text-surface hover:brightness-110">Log in to write the first post</Link>
                )}
              </div>
            )}
            {c.posts.map((p) => (
              <PostCard key={p.id} post={p} replies={c.replies[p.id]} loggedIn={c.loggedIn} now={now} actions={actions} notify={setNotice} />
            ))}
          </div>
          {c.hasMore && (
            <button type="button" onClick={() => void c.loadMore()} className="cursor-pointer justify-self-center rounded-full border border-surface-border px-5 py-2 text-sm text-text hover:bg-surface-raised">Load more</button>
          )}
        </>
      )}
    </div>
  );
}
