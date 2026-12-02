'use client';

import { useState } from 'react';
import { POST_MAX, TOPICS, type Topic } from '@/lib/community/rules';
import { TOPIC_LABELS, lengthLabel } from './format';
import type { ActionResult, LastRun } from './useCommunity';

/**
 * The box for a new post. It stays one calm line until it is used. What is typed lives here, in this component's own
 * state, so a poll refreshing the feed never touches it.
 */
export default function Composer({
  lastRun, onPost,
}: {
  lastRun: LastRun | null;
  onPost: (input: { body: string; topic: Topic; scoreId?: string }) => Promise<ActionResult>;
}) {
  const [body, setBody] = useState('');
  const [topic, setTopic] = useState<Topic>('tips');
  const [attach, setAttach] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const length = [...body].length;
  const tooLong = length > POST_MAX;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || length < 2 || tooLong) return;
    setBusy(true);
    setError('');
    const r = await onPost({ body, topic, ...(attach && lastRun ? { scoreId: lastRun.id } : {}) });
    setBusy(false);
    if (r.ok) { setBody(''); setAttach(false); } else setError(r.message);
  };

  return (
    <form onSubmit={submit} className="group/composer rounded-2xl border border-surface-border bg-surface-raised p-4 transition-colors focus-within:border-accent">
      <label htmlFor="community-post" className="sr-only">Write a post</label>
      <textarea
        id="community-post"
        value={body}
        onChange={(e) => { setBody(e.target.value); setError(''); }}
        rows={body ? 3 : 2}
        placeholder="Share a tip, ask a question, or post your last run."
        className="w-full resize-none bg-transparent text-[15.5px] leading-relaxed text-text-bright outline-none placeholder:text-text-dim"
      />
      <div className={`${body ? 'flex' : 'hidden group-focus-within/composer:flex'} flex-wrap items-center gap-x-3 gap-y-2 border-t border-surface-border pt-3`}>
        <label className="sr-only" htmlFor="community-topic">Topic</label>
        <select
          id="community-topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value as Topic)}
          className="rounded-lg border border-surface-border bg-surface px-2.5 py-1.5 text-sm text-text"
        >
          {TOPICS.map((t) => <option key={t} value={t}>{TOPIC_LABELS[t]}</option>)}
        </select>
        {lastRun && (
          <label className="inline-flex cursor-pointer items-center gap-2 text-[13.5px] text-text-dim">
            <input type="checkbox" checked={attach} onChange={(e) => setAttach(e.target.checked)} />
            Attach my last run ({Math.round(lastRun.wpm)} WPM, {Math.round(lastRun.accuracy)}%, {lengthLabel(lastRun.seconds)})
          </label>
        )}
        <span className="flex-1" />
        <span className={`font-mono text-xs ${tooLong ? 'text-error' : 'text-text-dim'}`}>{length}/{POST_MAX}</span>
        <button
          type="submit"
          disabled={busy || length < 2 || tooLong}
          className="cursor-pointer rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-surface transition-[filter] hover:brightness-110 disabled:cursor-default disabled:opacity-40"
        >
          {busy ? 'Posting…' : 'Post'}
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-error">{error}</p>}
    </form>
  );
}
