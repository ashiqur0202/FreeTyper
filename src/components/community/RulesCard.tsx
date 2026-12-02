import {
  HIDE_THRESHOLD, LINK_FREE_AGE_MS, MAX_REPORTS_PER_DAY, MIN_REPORTER_AGE_MS, PAUSE_MS, POST_MAX, REPLY_MAX, STRIKES_FOR_PAUSE, STRIKE_WINDOW_MS,
} from '@/lib/community/rules';

const DAY = 86_400_000;

/** The rules, folded away until opened. Every number comes from the rules file, so this can never drift from what the server does. */
export default function RulesCard() {
  const rules = [
    'Anyone can read. You need to log in to post, reply, mark a post helpful or report.',
    `Posts are up to ${POST_MAX} characters, replies up to ${REPLY_MAX}. Plain text only.`,
    `No links until your account is ${LINK_FREE_AGE_MS / DAY} days old.`,
    `You can report a post once, never your own. Reporting needs an account at least ${MIN_REPORTER_AGE_MS / 3_600_000} hours old with one finished speed test, and is limited to ${MAX_REPORTS_PER_DAY} reports a day.`,
    `If ${STRIKES_FOR_PAUSE} of your posts or replies are hidden within ${STRIKE_WINDOW_MS / DAY} days, posting is paused for ${PAUSE_MS / DAY} days.`,
    'Delete your account and your posts stay, shown as "deleted user".',
  ];
  return (
    <details className="group rounded-xl border border-surface-border bg-surface-raised">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-text-bright">
        <span>Community rules</span>
        <span className="text-xs font-normal text-text-dim group-open:hidden">Show</span>
        <span className="hidden text-xs font-normal text-text-dim group-open:inline">Hide</span>
      </summary>
      <div className="grid gap-4 border-t border-surface-border px-4 py-4 text-sm text-text">
        <div>
          <h2 className="mb-2 text-[11px] font-medium uppercase tracking-widest text-text-dim">How a report works</h2>
          <ol className="grid gap-2">
            <li><b className="text-text-bright">1.</b> A member taps Report and picks a reason. Reports are private.</li>
            <li><b className="text-text-bright">2.</b> At {HIDE_THRESHOLD} reports from {HIDE_THRESHOLD} different members the post hides for everyone, at once.</li>
            <li><b className="text-text-bright">3.</b> No one reviews it. It stays hidden, its author is told, and they can delete it or write a new one.</li>
          </ol>
        </div>
        <div>
          <h2 className="mb-2 text-[11px] font-medium uppercase tracking-widest text-text-dim">Rules</h2>
          <ul className="grid list-disc gap-1.5 pl-5">
            {rules.map((r) => <li key={r}>{r}</li>)}
          </ul>
        </div>
      </div>
    </details>
  );
}
