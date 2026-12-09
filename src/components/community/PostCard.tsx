'use client';

import { useState } from 'react';
import { ArrowUp, EyeOff, Flag, MessageSquare, Trash2 } from 'lucide-react';
import { messageFor } from '@/lib/community/messages';
import { HIDE_THRESHOLD, REASONS, REPLY_MAX } from '@/lib/community/rules';
import type { Author, PostView, ReplyView } from '@/lib/community/store';
import { shareSerif } from '@/components/skills/typing/shareFonts';
import { TOPIC_LABELS, ago, avatarStyle, initialOf, lengthLabel, topicDot } from './format';
import type { ActionResult, Target } from './useCommunity';

const SERIF = `${shareSerif.style.fontFamily}, "Times New Roman", serif`;

export interface CommunityActions {
  toggleHelpful: (postId: string) => Promise<ActionResult>;
  report: (target: Target & { reason: string }) => Promise<ActionResult>;
  remove: (target: Target) => Promise<ActionResult>;
  reply: (postId: string, body: string) => Promise<ActionResult>;
  loadReplies: (postId: string) => Promise<void>;
  moreReplies: (postId: string) => Promise<void>;
}

const btn = 'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13.5px] text-text-dim transition-colors hover:bg-surface hover:text-text-bright';

function Avatar({ author, small }: { author: Author; small?: boolean }) {
  return (
    <span
      style={avatarStyle(author.deleted ? null : author.username)}
      className={`grid shrink-0 place-items-center rounded-full border-[1.5px] border-surface-border bg-surface font-semibold text-text-bright ${small ? 'h-[26px] w-[26px] text-[11px]' : 'h-[36px] w-[36px] text-sm'}`}
      aria-hidden="true"
    >
      {initialOf(author.username)}
    </span>
  );
}

function Who({ author, at, now }: { author: Author; at: string; now: number }) {
  return (
    <div className="min-w-0 leading-tight">
      <b className={`flex flex-wrap items-center gap-2 font-semibold ${author.deleted ? 'font-medium text-text-dim' : 'text-text-bright'}`}>
        {author.deleted ? 'deleted user' : author.username}
        {author.isMine && <span className="rounded border border-accent px-1 font-mono text-[10.5px] font-normal text-accent">YOU</span>}
      </b>
      <small className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-text-dim">
        {!author.deleted && <span className="rounded-md border border-surface-border px-1.5 font-mono text-[11.5px]">{author.level ?? 'New typist'}</span>}
        {ago(at, now)}
      </small>
    </div>
  );
}

function ReportForm({ onSend, onCancel }: { onSend: (reason: string) => Promise<void>; onCancel: () => void }) {
  const [reason, setReason] = useState<string>(REASONS[0]);
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="grid gap-2 rounded-xl border border-surface-border bg-surface p-3.5"
      onSubmit={async (e) => { e.preventDefault(); setBusy(true); await onSend(reason); setBusy(false); }}
    >
      <b className="text-sm text-text-bright">Why are you reporting this?</b>
      {REASONS.map((r) => (
        <label key={r} className="flex cursor-pointer items-center gap-2 text-sm">
          <input type="radio" name="reason" value={r} checked={reason === r} onChange={() => setReason(r)} /> {r}
        </label>
      ))}
      <div className="flex flex-wrap items-center gap-2">
        <button type="submit" disabled={busy} className="cursor-pointer rounded-lg bg-accent px-3.5 py-1.5 text-sm font-semibold text-surface disabled:opacity-50">{busy ? 'Sending…' : 'Send report'}</button>
        <button type="button" onClick={onCancel} className="cursor-pointer rounded-lg border border-surface-border px-3.5 py-1.5 text-sm text-text">Cancel</button>
      </div>
      <span className="text-xs text-text-dim">Reports are private. {HIDE_THRESHOLD} reports from different members hide it.</span>
    </form>
  );
}

function Reply({ r, postId, loggedIn, now, actions, notify }: { r: ReplyView; postId: string; loggedIn: boolean; now: number; actions: CommunityActions; notify: (m: string) => void }) {
  const [reporting, setReporting] = useState(false);
  if (r.status === 'hidden') {
    return (
      <div className="flex items-center gap-2 text-sm text-text-dim">
        <EyeOff className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{r.author.isMine && r.body ? 'Your reply was hidden after reports. It stays hidden.' : 'This reply was hidden after reports.'}</span>
        {r.author.isMine && (
          <button type="button" className={btn} onClick={async () => { const x = await actions.remove({ postId, replyId: r.id }); if (!x.ok) notify(x.message); }}>Delete</button>
        )}
      </div>
    );
  }
  return (
    <div className="grid gap-1.5">
      <div className="flex items-center gap-2.5"><Avatar author={r.author} small /><Who author={r.author} at={r.createdAt} now={now} /></div>
      <p className="whitespace-pre-wrap pl-9 text-[14.5px] text-text [overflow-wrap:anywhere]">{r.body}</p>
      <div className="flex flex-wrap items-center gap-1 pl-7">
        {r.author.isMine ? (
          <button type="button" className={btn} onClick={async () => { const x = await actions.remove({ postId, replyId: r.id }); if (!x.ok) notify(x.message); }}><Trash2 className="h-3.5 w-3.5" aria-hidden="true" />Delete</button>
        ) : r.iReported ? (
          <span className="px-2.5 text-[12.5px] text-text-dim">You reported this reply</span>
        ) : (
          <button type="button" className={btn} onClick={() => (loggedIn ? setReporting(true) : notify(messageFor('signed_out')))}><Flag className="h-3.5 w-3.5" aria-hidden="true" />Report</button>
        )}
      </div>
      {reporting && (
        <div className="pl-9">
          <ReportForm
            onCancel={() => setReporting(false)}
            onSend={async (reason) => {
              const x = await actions.report({ postId, replyId: r.id, reason });
              notify(x.ok ? 'Report sent. Thank you.' : x.message);
              setReporting(false);
            }}
          />
        </div>
      )}
    </div>
  );
}

/** One post with its replies and report form. Open boxes and typed text are this card's own state, so a poll never resets them. */
export default function PostCard({
  post, replies, loggedIn, now, actions, notify,
}: {
  post: PostView;
  replies: { list: ReplyView[]; nextCursor: string | null } | undefined;
  loggedIn: boolean;
  now: number;
  actions: CommunityActions;
  notify: (message: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const needLogin = () => notify(messageFor('signed_out'));

  if (post.status === 'hidden') {
    return (
      <article className="flex items-center gap-3 rounded-2xl border border-dashed border-surface-border px-4 py-3.5 text-sm text-text-dim">
        <EyeOff className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          {post.author.isMine ? 'Your post was hidden after reports. Nobody reviews it, so it stays hidden. You can delete it or write a new one.' : 'This post was hidden after reports.'}
        </span>
        {post.author.isMine && (
          <button type="button" className="cursor-pointer rounded-lg border border-surface-border px-3 py-1.5 text-text" onClick={async () => { const x = await actions.remove({ postId: post.id }); if (!x.ok) notify(x.message); }}>Delete</button>
        )}
      </article>
    );
  }

  const sendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || [...text.trim()].length < 2) return;
    setBusy(true);
    const x = await actions.reply(post.id, text);
    setBusy(false);
    if (x.ok) setText(''); else notify(x.message);
  };

  return (
    <article className="grid gap-3 rounded-2xl border border-surface-border bg-surface-raised px-4 pb-2 pt-3.5 transition-colors hover:border-[color-mix(in_srgb,var(--color-accent)_45%,var(--color-surface-border))]">
      <div className="flex items-center gap-2.5">
        <Avatar author={post.author} />
        <Who author={post.author} at={post.createdAt} now={now} />
        <span className="ml-auto inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-surface py-0.5 pl-2 pr-2.5 text-xs text-text">
          <i className="h-[7px] w-[7px] rounded-full" style={{ background: topicDot(post.topic) }} aria-hidden="true" />
          {TOPIC_LABELS[post.topic]}
        </span>
      </div>
      <p className="whitespace-pre-wrap text-[15.5px] leading-relaxed text-text-bright [overflow-wrap:anywhere]">{post.body}</p>
      {post.run && (
        <div className="flex w-fit max-w-full items-center gap-4 rounded-xl border border-surface-border bg-surface px-4 py-2.5">
          <span style={{ fontFamily: SERIF }} className="text-[34px] leading-none text-accent">
            {Math.round(post.run.wpm)}<small className="ml-1 font-mono text-[11px] tracking-widest text-text-dim">WPM</small>
          </span>
          <span className="grid gap-0.5 font-mono text-xs text-text-dim">
            <span className="text-text">{Math.round(post.run.accuracy)}% accuracy · {lengthLabel(post.run.seconds)}</span>
            <span className="capitalize">{post.run.textMode}</span>
            <span className="mt-0.5 block h-1 w-[120px] overflow-hidden rounded bg-surface-border" aria-hidden="true">
              <i className="block h-full rounded" style={{ width: `${Math.max(0, Math.min(100, post.run.accuracy))}%`, background: 'var(--topic-runs)' }} />
            </span>
          </span>
        </div>
      )}
      <div className="-mx-1.5 flex flex-wrap items-center gap-0.5 border-t border-surface-border pt-1.5">
        <button
          type="button"
          aria-pressed={post.iHelped}
          className={`${btn} ${post.iHelped ? '!text-accent' : ''}`}
          onClick={async () => { if (!loggedIn) return needLogin(); const x = await actions.toggleHelpful(post.id); if (!x.ok) notify(x.message); }}
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />Helpful {post.helpful}
        </button>
        <button
          type="button"
          aria-expanded={open}
          className={btn}
          onClick={() => { const next = !open; setOpen(next); if (next) void actions.loadReplies(post.id); }}
        >
          <MessageSquare className="h-4 w-4" aria-hidden="true" />Reply {post.replies}
        </button>
        <span className="flex-1" />
        {post.author.isMine ? (
          <button type="button" className={`${btn} hover:!text-error`} onClick={async () => { const x = await actions.remove({ postId: post.id }); if (!x.ok) notify(x.message); }}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />Delete
          </button>
        ) : post.iReported ? (
          <span className="px-2.5 text-[13px] text-text-dim">You reported this post</span>
        ) : (
          <button type="button" className={`${btn} hover:!text-error`} onClick={() => (loggedIn ? setReporting(true) : needLogin())}>
            <Flag className="h-4 w-4" aria-hidden="true" />Report
          </button>
        )}
      </div>
      {reporting && (
        <ReportForm
          onCancel={() => setReporting(false)}
          onSend={async (reason) => {
            const x = await actions.report({ postId: post.id, reason });
            notify(x.ok ? 'Report sent. Thank you.' : x.message);
            setReporting(false);
          }}
        />
      )}
      {open && (
        <div className="mb-2 ml-[18px] grid gap-3 border-l border-surface-border pl-3.5">
          {replies === undefined && <p className="text-sm text-text-dim">Loading replies…</p>}
          {replies?.list.map((r) => <Reply key={r.id} r={r} postId={post.id} loggedIn={loggedIn} now={now} actions={actions} notify={notify} />)}
          {replies?.nextCursor && (
            <button type="button" onClick={() => void actions.moreReplies(post.id)} className={`${btn} justify-self-start`}>
              Show more replies
            </button>
          )}
          {loggedIn ? (
            <form onSubmit={sendReply} className="flex gap-2 pl-9">
              <label className="sr-only" htmlFor={`reply-${post.id}`}>Write a reply</label>
              <input
                id={`reply-${post.id}`}
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={REPLY_MAX}
                placeholder="Write a reply"
                className="min-w-0 flex-1 rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm text-text-bright"
              />
              <button type="submit" disabled={busy || [...text.trim()].length < 2} className="cursor-pointer rounded-lg bg-accent px-3.5 py-2 text-sm font-semibold text-surface disabled:opacity-40">Reply</button>
            </form>
          ) : (
            <p className="pl-9 text-sm text-text-dim">Log in with Google to reply.</p>
          )}
        </div>
      )}
    </article>
  );
}
