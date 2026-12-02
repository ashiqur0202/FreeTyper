// Run: npm run test:community-feed (the pure parts of the page's live feed: how a poll is merged, and the error sentences)
import assert from 'node:assert/strict';
import { applyPoll, reportBody } from '../src/lib/community/feed.ts';
import { messageFor, FALLBACK_MESSAGE } from '../src/lib/community/messages.ts';
import { ERROR_CODES } from '../src/lib/community/http.ts';

let n = 0;
const t = (name, fn) => { fn(); n++; console.log('ok -', name); };

// A post as far as the merge cares: an id, a time (newest has the biggest) and what a poll can change.
const post = (id, minute, over = {}) => ({ id, createdAt: `2026-12-02T12:${String(minute).padStart(2, '0')}:00.000Z`, status: 'visible', body: 'text ' + id, helpful: 0, replies: 0, ...over });
const ids = (r) => r.posts.map((p) => p.id);

t('the first load takes the incoming page as it is', () => {
  const r = applyPoll([], [post('b', 5), post('a', 4)], false);
  assert.deepEqual(ids(r), ['b', 'a']);
  assert.equal(r.pendingNew, 0);
});
t('counts and text of posts already on screen are updated in place', () => {
  const r = applyPoll([post('b', 5), post('a', 4)], [post('b', 5, { helpful: 3, replies: 2 }), post('a', 4)], true);
  assert.deepEqual(ids(r), ['b', 'a']);
  assert.equal(r.posts[0].helpful, 3);
  assert.equal(r.posts[0].replies, 2);
});
t('a new post goes to the top when the reader is at the top', () => {
  const r = applyPoll([post('b', 5), post('a', 4)], [post('c', 6), post('b', 5), post('a', 4)], true);
  assert.deepEqual(ids(r), ['c', 'b', 'a']);
  assert.equal(r.pendingNew, 0);
});
t('when the reader is further down, new posts are only counted, and updates still apply', () => {
  const r = applyPoll([post('b', 5), post('a', 4)], [post('d', 7), post('c', 6), post('b', 5, { helpful: 1 }), post('a', 4)], false);
  assert.deepEqual(ids(r), ['b', 'a']);
  assert.equal(r.pendingNew, 2);
  assert.equal(r.posts[0].helpful, 1);
});
t('a post that turned hidden is replaced in place and keeps its position', () => {
  const r = applyPoll([post('c', 6), post('b', 5), post('a', 4)], [post('c', 6), post('b', 5, { status: 'hidden', body: null }), post('a', 4)], true);
  assert.deepEqual(ids(r), ['c', 'b', 'a']);
  assert.deepEqual([r.posts[1].status, r.posts[1].body], ['hidden', null]);
});
t('older pages the reader already loaded stay', () => {
  const current = [post('e', 9), post('d', 8), post('c', 7), post('b', 6), post('a', 5)];
  const r = applyPoll(current, [post('e', 9, { helpful: 1 }), post('d', 8)], true);
  assert.deepEqual(ids(r), ['e', 'd', 'c', 'b', 'a']);
  assert.equal(r.posts[0].helpful, 1);
});
t('a post that is gone from the newest page (deleted) disappears', () => {
  const r = applyPoll([post('c', 6), post('b', 5), post('a', 4)], [post('c', 6), post('a', 4)], true);
  assert.deepEqual(ids(r), ['c', 'a']);
});
t('existing posts are never reordered', () => {
  const r = applyPoll([post('c', 6), post('b', 5)], [post('b', 5), post('c', 6)], true);
  assert.deepEqual(ids(r), ['c', 'b']);
});

t('every error code the routes can send has its own sentence', () => {
  for (const code of ERROR_CODES) {
    const text = messageFor(code);
    assert.notEqual(text, FALLBACK_MESSAGE, code);
    assert.ok(text.length > 10 && text.endsWith('.'), code);
  }
  assert.equal(messageFor('something_new'), FALLBACK_MESSAGE);
  assert.equal(FALLBACK_MESSAGE, 'Something went wrong. Try again.');
});
t('the key sentences say what the rule is', () => {
  assert.match(messageFor('link_not_allowed'), /7 days/);
  assert.match(messageFor('rate_limited'), /too fast/i);
  assert.match(messageFor('posting_paused'), /paused/i);
  assert.match(messageFor('not_eligible_to_report'), /24 hours/);
  assert.match(messageFor('signed_out'), /log in/i);
});

// Found in the final review: the page sent BOTH ids when reporting a reply, which the server refuses as bad input.
t('a report on a reply sends only the reply id; a report on a post sends only the post id', () => {
  assert.deepEqual(reportBody({ postId: 'p1' }, 'Spam or links'), { postId: 'p1', reason: 'Spam or links' });
  assert.deepEqual(reportBody({ postId: 'p1', replyId: 'r1' }, 'Off-topic'), { replyId: 'r1', reason: 'Off-topic' });
  assert.equal('postId' in reportBody({ postId: 'p1', replyId: 'r1' }, 'Off-topic'), false);
});

console.log(`\n${n} passed`);
