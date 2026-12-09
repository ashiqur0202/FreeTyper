// Run: npm run test:community-rules
import assert from 'node:assert/strict';
import {
  cleanBody, containsLink, linkAllowed, canReport, canPost, postingPausedUntil, levelFor, isTopic, isReason,
  POST_MAX, REPLY_MAX, HIDE_THRESHOLD, PAGE_SIZE, TOPICS, COMPOSER_TOPICS, REASONS,
} from '../src/lib/community/rules.ts';

let n = 0;
const t = (name, fn) => { fn(); n++; console.log('ok -', name); };
const NOW = new Date(Date.UTC(2026, 11, 2, 12, 0));
const ago = (ms) => new Date(NOW.getTime() - ms);
const H = 3_600_000, D = 86_400_000;

t('the fixed values match the design', () => {
  assert.equal(POST_MAX, 500);
  assert.equal(REPLY_MAX, 300);
  assert.equal(HIDE_THRESHOLD, 3);
  assert.equal(PAGE_SIZE, 20);
  assert.deepEqual([...TOPICS], ['tips', 'runs', 'help', 'offtopic', 'ideas', 'gear']);
  assert.deepEqual([...COMPOSER_TOPICS], ['help', 'tips', 'ideas', 'gear', 'offtopic'], 'runs is no longer offered: My runs is a filter');
  assert.equal(isTopic('ideas'), true);
  assert.deepEqual([...REASONS], ['Spam or links', 'Rude or abusive', 'Off-topic', 'Something else']);
  assert.equal(isTopic('tips'), true);
  assert.equal(isTopic('news'), false);
  assert.equal(isReason('Off-topic'), true);
  assert.equal(isReason('because'), false);
});

t('cleanBody trims, drops control characters and squeezes blank lines', () => {
  assert.deepEqual(cleanBody('  hi there  ', POST_MAX), { ok: true, value: 'hi there' });
  assert.deepEqual(cleanBody('a\u0000b ok', POST_MAX), { ok: true, value: 'ab ok' });
  assert.deepEqual(cleanBody('a\n\n\n\nb', POST_MAX), { ok: true, value: 'a\n\nb' });
  assert.deepEqual(cleanBody('one\r\ntwo', POST_MAX), { ok: true, value: 'one\ntwo' });
});
t('cleanBody refuses empty, too long and non-text input', () => {
  assert.deepEqual(cleanBody('a', POST_MAX), { ok: false, reason: 'empty' });
  assert.deepEqual(cleanBody('   ', POST_MAX), { ok: false, reason: 'empty' });
  assert.deepEqual(cleanBody('x'.repeat(501), POST_MAX), { ok: false, reason: 'too_long' });
  assert.equal(cleanBody('x'.repeat(500), POST_MAX).ok, true);
  assert.deepEqual(cleanBody('x'.repeat(301), REPLY_MAX), { ok: false, reason: 'too_long' });
  assert.deepEqual(cleanBody(42, POST_MAX), { ok: false, reason: 'bad_input' });
  assert.deepEqual(cleanBody(null, POST_MAX), { ok: false, reason: 'bad_input' });
});
t('cleanBody counts characters, not UTF-16 units (500 emoji fit, 501 do not)', () => {
  assert.equal(cleanBody('😀'.repeat(500), POST_MAX).ok, true);
  assert.deepEqual(cleanBody('😀'.repeat(501), POST_MAX), { ok: false, reason: 'too_long' });
});
t('right-to-left text and one very long word are accepted as text', () => {
  assert.equal(cleanBody('مرحبا بالعالم', POST_MAX).ok, true);
  assert.equal(cleanBody('a'.repeat(400), POST_MAX).ok, true);
});

t('containsLink finds links and bare domains', () => {
  for (const s of ['http://x.io', 'https://a.b/c', 'www.site.com', 'best-typing-hack.example/boost', 'visit fast-money.example', 'go to site.com now', 'try a.io']) {
    assert.equal(containsLink(s), true, s);
  }
});
t('containsLink leaves ordinary writing alone', () => {
  for (const s of ['e.g. this', 'i.e. that', 'Mr. Smith', 'version 2.5', 'U.S. keyboards', 'see you at 5 p.m.', 'a.b', 'I type 70 wpm. Then 80.']) {
    assert.equal(containsLink(s), false, s);
  }
});
t('links are allowed only once the account is 7 days old', () => {
  assert.equal(linkAllowed(ago(7 * D - H), NOW), false);
  assert.equal(linkAllowed(ago(7 * D), NOW), true);
});

t('canReport needs a 24 hour old, active account with a counted score', () => {
  const ok = { accountCreatedAt: ago(2 * D), countedScores: 1, status: 'active', reportsLast24h: 0, now: NOW };
  assert.deepEqual(canReport(ok), { ok: true });
  assert.deepEqual(canReport({ ...ok, accountCreatedAt: ago(23 * H) }), { ok: false, reason: 'not_eligible_to_report' });
  assert.deepEqual(canReport({ ...ok, accountCreatedAt: ago(24 * H) }), { ok: true });
  assert.deepEqual(canReport({ ...ok, countedScores: 0 }), { ok: false, reason: 'not_eligible_to_report' });
  assert.deepEqual(canReport({ ...ok, status: 'deleted' }), { ok: false, reason: 'not_eligible_to_report' });
});
t('canReport allows 5 reports a day, not 6', () => {
  const ok = { accountCreatedAt: ago(2 * D), countedScores: 1, status: 'active', now: NOW };
  assert.deepEqual(canReport({ ...ok, reportsLast24h: 4 }), { ok: true });
  assert.deepEqual(canReport({ ...ok, reportsLast24h: 5 }), { ok: false, reason: 'rate_limited' });
});

t('canPost: one post a minute, ten a day', () => {
  assert.deepEqual(canPost({ kind: 'post', lastAt: ago(59_000), countLast24h: 1, now: NOW }), { ok: false, reason: 'rate_limited' });
  assert.deepEqual(canPost({ kind: 'post', lastAt: ago(60_000), countLast24h: 1, now: NOW }), { ok: true });
  assert.deepEqual(canPost({ kind: 'post', lastAt: null, countLast24h: 0, now: NOW }), { ok: true });
  assert.deepEqual(canPost({ kind: 'post', lastAt: ago(2 * H), countLast24h: 10, now: NOW }), { ok: false, reason: 'rate_limited' });
  assert.deepEqual(canPost({ kind: 'post', lastAt: ago(2 * H), countLast24h: 9, now: NOW }), { ok: true });
});
t('canPost: one reply every 15 seconds, forty a day', () => {
  assert.deepEqual(canPost({ kind: 'reply', lastAt: ago(14_000), countLast24h: 1, now: NOW }), { ok: false, reason: 'rate_limited' });
  assert.deepEqual(canPost({ kind: 'reply', lastAt: ago(15_000), countLast24h: 1, now: NOW }), { ok: true });
  assert.deepEqual(canPost({ kind: 'reply', lastAt: ago(H), countLast24h: 40, now: NOW }), { ok: false, reason: 'rate_limited' });
  assert.deepEqual(canPost({ kind: 'reply', lastAt: ago(H), countLast24h: 39, now: NOW }), { ok: true });
});

t('postingPausedUntil: fewer than three hides is no pause', () => {
  assert.equal(postingPausedUntil([ago(D), ago(2 * D)], NOW), null);
  assert.equal(postingPausedUntil([], NOW), null);
});
t('postingPausedUntil: three hides pause for 7 days from the newest', () => {
  const hides = [ago(5 * D), ago(2 * D), ago(10 * D)];
  assert.equal(postingPausedUntil(hides, NOW).getTime(), ago(2 * D).getTime() + 7 * D);
});
t('postingPausedUntil: the pause ends, and old hides do not count', () => {
  assert.equal(postingPausedUntil([ago(8 * D), ago(9 * D), ago(10 * D)], NOW), null);
  assert.equal(postingPausedUntil([ago(31 * D), ago(32 * D), ago(33 * D)], NOW), null);
  assert.equal(postingPausedUntil([ago(1 * D), ago(2 * D), ago(31 * D)], NOW), null);
});
t('postingPausedUntil: a fourth hide pauses again from the newest', () => {
  const hides = [ago(12 * D), ago(11 * D), ago(10 * D), ago(1 * D)];
  assert.equal(postingPausedUntil(hides, NOW).getTime(), ago(1 * D).getTime() + 7 * D);
});

t('levelFor maps a best speed to the site level, and no score to nothing', () => {
  assert.equal(levelFor(null), null);
  assert.deepEqual(levelFor(39), { name: 'Beginner', index: 0 });
  assert.deepEqual(levelFor(40), { name: 'Average', index: 1 });
  assert.deepEqual(levelFor(65), { name: 'Skilled', index: 2 });
  assert.deepEqual(levelFor(80), { name: 'Pro', index: 3 });
  assert.deepEqual(levelFor(100), { name: 'Elite', index: 4 });
});

console.log(`\n${n} passed`);
