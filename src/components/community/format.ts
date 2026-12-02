import type { CSSProperties } from 'react';
import type { Topic } from '@/lib/community/rules';

export const TOPIC_LABELS: Record<Topic, string> = { tips: 'Tips', runs: 'My runs', help: 'Help', offtopic: 'Off-topic' };

/** "just now", "5 min ago", "3 h ago", "2 d ago", then month and year. */
export function ago(iso: string, now: number): string {
  const s = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} d ago`;
  return new Date(iso).toLocaleDateString('en', { month: 'short', year: 'numeric' });
}

// The ring round an avatar follows the typist's level (Beginner to Elite); no level is a plain ring.
const RINGS = ['var(--color-surface-border)', 'var(--color-text-dim)', '#6fa8c4', 'var(--color-accent-dim)', 'var(--color-accent)'];

export const ringStyle = (levelIndex: number | null): CSSProperties => ({
  boxShadow: `0 0 0 2px var(--color-surface-raised), 0 0 0 3.5px ${RINGS[levelIndex ?? 0]}`,
});

export const initialOf = (username: string | null): string => (username ? username.charAt(0).toUpperCase() : '?');

export const lengthLabel = (s: number): string => (s < 60 ? `${s} s` : `${s / 60} min`);
