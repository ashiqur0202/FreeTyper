'use client';

import { useEffect, useRef, useState } from 'react';
import { COMPOSER_TOPICS, POST_MAX, type Topic } from '@/lib/community/rules';
import { COMPOSER_LABELS, avatarStyle, initialOf, lengthLabel, topicDot } from './format';
import type { ActionResult, LastRun } from './useCommunity';

/**
 * The box for a new post: one line until it is opened (by a click, or by "Write the first post" in an empty tab), then
 * topic pills, "Attach my last run", Cancel and Post. What is typed lives here, in this component's own state, so a
 * poll refreshing the feed never touches it.
 */
export default function Composer({
  username, lastRun, onPost, open, onOpenChange, suggestedTopic,
}: {
  username: string | null;
  lastRun: LastRun | null;
  onPost: (input: { body: string; topic: Topic; scoreId?: string }) => Promise<ActionResult>;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The tab being read; when it is a topic the composer offers, it is the topic until the member picks one. */
  suggestedTopic?: string;
}) {
  const [body, setBody] = useState('');
  // The member's own pick; until they pick, the tab being read (when the composer offers it), else Question.
  const [picked, setPicked] = useState<Topic | null>(null);
  const topic: Topic = picked ?? COMPOSER_TOPICS.find((t) => t === suggestedTopic) ?? 'help';
  const [attach, setAttach] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const box = useRef<HTMLTextAreaElement>(null);
  const length = [...body].length;
  const tooLong = length > POST_MAX;

  useEffect(() => { if (open) box.current?.focus(); }, [open]);

  const close = () => { setBody(''); setAttach(false); setError(''); setPicked(null); onOpenChange(false); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || length < 2 || tooLong) return;
    setBusy(true);
    setError('');
    const r = await onPost({ body, topic, ...(attach && lastRun ? { scoreId: lastRun.id } : {}) });
    setBusy(false);
    if (r.ok) close(); else setError(r.message);
  };

  return (
    <form
      onSubmit={submit}
      className="grid gap-3 rounded-2xl border border-surface-border bg-surface-raised p-3.5 transition-[border-color,box-shadow] focus-within:border-accent focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-accent)_22%,transparent)]"
    >
      <div className="flex items-start gap-2.5">
        <span
          style={avatarStyle(username)}
          className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full border-[1.5px] border-accent text-[13px] font-semibold text-text-bright"
          aria-hidden="true"
        >
          {initialOf(username)}
        </span>
        {open ? (
          <>
            <label htmlFor="community-post" className="sr-only">Write a post</label>
            <textarea
              id="community-post"
              ref={box}
              value={body}
              onChange={(e) => { setBody(e.target.value); setError(''); }}
              onKeyDown={(e) => { if (e.key === 'Escape' && !body) close(); }}
              rows={3}
              placeholder="Share a tip, ask a question, or post your last run"
              className="w-full resize-none rounded-[10px] bg-surface px-3 py-2.5 text-[15px] leading-relaxed text-text-bright outline-none placeholder:text-text-dim"
            />
          </>
        ) : (
          <button
            type="button"
            onClick={() => onOpenChange(true)}
            className="w-full cursor-text rounded-[10px] bg-surface px-3 py-2 text-left text-[15px] text-text-dim"
          >
            Share a tip, ask a question, or post your last run
          </button>
        )}
      </div>
      {open && (
        <div className="grid gap-3">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Choose a topic">
            {COMPOSER_TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={topic === t}
                onClick={() => setPicked(t)}
                className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-[13px] transition-colors ${topic === t ? 'border-accent bg-accent-bg text-accent' : 'border-surface-border text-text-dim hover:text-text-bright'}`}
              >
                <i className="h-[7px] w-[7px] rounded-full" style={{ background: topicDot(t) }} aria-hidden="true" />
                {COMPOSER_LABELS[t]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            {lastRun && (
              <label className="inline-flex cursor-pointer items-center gap-2 text-[13.5px] text-text-dim">
                <input type="checkbox" checked={attach} onChange={(e) => setAttach(e.target.checked)} />
                Attach my last run
                <span className="font-mono text-xs">{Math.round(lastRun.wpm)} WPM · {Math.round(lastRun.accuracy)}% · {lengthLabel(lastRun.seconds)}</span>
              </label>
            )}
            <span className="flex-1" />
            <span className={`font-mono text-xs ${tooLong ? 'text-error' : 'text-text-dim'}`}>{length}/{POST_MAX}</span>
            <button type="button" onClick={close} className="cursor-pointer rounded-full border border-surface-border px-4 py-1.5 text-sm text-text hover:text-text-bright">
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy || length < 2 || tooLong}
              className="cursor-pointer rounded-full bg-accent px-4 py-1.5 text-sm font-semibold text-surface transition-[filter] hover:brightness-110 disabled:cursor-default disabled:opacity-40"
            >
              {busy ? 'Posting…' : 'Post'}
            </button>
          </div>
        </div>
      )}
      {error && <p role="alert" className="text-sm text-error">{error}</p>}
    </form>
  );
}
