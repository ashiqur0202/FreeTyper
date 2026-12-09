import {
  HIDE_THRESHOLD, LINK_FREE_AGE_MS, MAX_REPORTS_PER_DAY, MIN_REPORTER_AGE_MS, PAUSE_MS, POST_MAX, REPLY_MAX, STRIKES_FOR_PAUSE, STRIKE_WINDOW_MS,
} from '@/lib/community/rules';

const DAY = 86_400_000;

/**
 * The rules panel, opened from the Rules button in the page header. Every number comes from the rules file, so this
 * can never drift from what the server does.
 */
export default function RulesCard({ id }: { id: string }) {
  const rules = [
    'Anyone can read. You need to log in to post, reply, mark a post helpful or report.',
    `Posts are up to ${POST_MAX} characters, replies up to ${REPLY_MAX}. Plain text only.`,
    `No links until your account is ${LINK_FREE_AGE_MS / DAY} days old.`,
    `You can report a post once, never your own. Reporting needs an account at least ${MIN_REPORTER_AGE_MS / 3_600_000} hours old with one finished speed test, and is limited to ${MAX_REPORTS_PER_DAY} reports a day.`,
    `If ${STRIKES_FOR_PAUSE} of your posts or replies are hidden within ${STRIKE_WINDOW_MS / DAY} days, posting is paused for ${PAUSE_MS / DAY} days.`,
    'Delete your account and your posts stay, shown as "deleted user".',
  ];
  return (
    <section id={id} aria-label="Community rules" className="grid gap-4 rounded-2xl border border-surface-border bg-surface-raised px-[18px] py-4 text-sm text-text">
      <p className="text-[15px] text-text-bright">
        Keep it about typing and be kind. There are no moderators: members keep the place clean.
      </p>
      <div>
        <h2 className="mb-2 text-[11px] font-medium uppercase tracking-widest text-accent">How a report works</h2>
        <ol className="grid gap-2">
          <li><b className="text-text-bright">1.</b> A member taps Report and picks a reason. Reports are private.</li>
          <li><b className="text-text-bright">2.</b> At {HIDE_THRESHOLD} reports from {HIDE_THRESHOLD} different members the post hides for everyone, at once.</li>
          <li><b className="text-text-bright">3.</b> No one reviews it. It stays hidden, its author is told, and they can delete it or write a new one.</li>
        </ol>
      </div>
      <div>
        <h2 className="mb-2 text-[11px] font-medium uppercase tracking-widest text-accent">Rules</h2>
        <ul className="grid list-disc gap-1.5 pl-5">
          {rules.map((r) => <li key={r}>{r}</li>)}
        </ul>
      </div>
    </section>
  );
}
