import type { CSSProperties } from 'react';
import type { Topic, TopicCounts } from '@/lib/community/rules';

/** How a stored topic is shown. `help` is "Questions" since the 2026-12-09 redesign; `runs` is from older posts. */
export const TOPIC_LABELS: Record<Topic, string> = {
  help: 'Questions', tips: 'Tips', runs: 'My runs', ideas: 'Ideas', gear: 'Gear', offtopic: 'Off-topic',
};

/** The composer's names for the topics it offers. */
export const COMPOSER_LABELS: Partial<Record<Topic, string>> = {
  help: 'Question', tips: 'Tip', ideas: 'Idea for FreeTyper', gear: 'Keyboards and gear', offtopic: 'Off-topic',
};

export type Tab = 'all' | 'help' | 'tips' | 'runs' | 'ideas' | 'gear' | 'offtopic';
/** The feed tabs, in order. "My runs" filters posts with a run attached. */
export const TABS: Tab[] = ['all', 'help', 'tips', 'runs', 'ideas', 'gear', 'offtopic'];
export const tabLabel = (t: Tab): string => (t === 'all' ? 'All' : TOPIC_LABELS[t]);
export const tabCount = (t: Tab, c: TopicCounts | null): number | null => (c ? c[t] : null);

/** The colour dot of a tab or topic (theme variables in globals.css). */
export const topicDot = (t: Tab): string => (t === 'all' ? 'var(--color-accent)' : `var(--topic-${t})`);

/** The heading of an empty tab. */
export const EMPTY_TITLE: Record<Tab, string> = {
  all: 'No posts yet', help: 'No questions yet', tips: 'No tips yet', runs: 'No runs shared yet',
  ideas: 'No ideas yet', gear: 'No gear posts yet', offtopic: 'No off-topic posts yet',
};

/** A sentence for an empty tab. */
export const EMPTY_TEXT: Record<Tab, string> = {
  all: 'Nobody has posted yet. Start the conversation.',
  help: 'Stuck on a key, a lesson or a speed plateau? Ask here and other members can answer.',
  tips: 'Found something that made you faster or more accurate? Share it.',
  runs: 'Post a run from the speed test and see how others did.',
  ideas: 'Missing a feature or a lesson? Tell us what would help you practise.',
  gear: 'Keyboards, switches, posture, desks: talk gear here.',
  offtopic: 'Anything that is not about typing.',
};

/** "just now", "5 min ago", "3 h ago", "2 d ago", then month and year. */
export function ago(iso: string, now: number): string {
  const s = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} d ago`;
  return new Date(iso).toLocaleDateString('en', { month: 'short', year: 'numeric' });
}

/** A stable hue from a username, so each member's avatar keeps its tint. */
export function hueOf(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
  return h;
}

/** Avatar tint from the username; a deleted member gets a plain circle. */
export const avatarStyle = (username: string | null): CSSProperties =>
  username
    ? { background: `hsl(${hueOf(username)} 40% 50% / 0.18)`, borderColor: `hsl(${hueOf(username)} 45% 55%)` }
    : {};

export const initialOf = (username: string | null): string => (username ? username.charAt(0).toUpperCase() : '?');

export const lengthLabel = (s: number): string => (s < 60 ? `${s} s` : `${s / 60} min`);
