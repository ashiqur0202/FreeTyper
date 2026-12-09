// Run: npm run test:community-limits (the in-memory action limit and the short guest feed cache)
import assert from 'node:assert/strict';
import { ACTIONS_PER_MINUTE, FEED_CACHE_MS, createActionLimiter, createFeedCache, feedCacheKey, communityMemory } from '../src/lib/community/limits.ts';

let n = 0;
const t = async (name, fn) => { await fn(); n++; console.log('ok -', name); };

await t('a member gets ACTIONS_PER_MINUTE actions a minute, the next one is refused', () => {
  const lim = createActionLimiter(ACTIONS_PER_MINUTE, 60_000);
  const now = 1_000_000;
  for (let i = 0; i < ACTIONS_PER_MINUTE; i++) assert.equal(lim.allow('a', now + i), true, `action ${i + 1}`);
  assert.equal(lim.allow('a', now + ACTIONS_PER_MINUTE), false);
});

await t('the limit is per member: another member is not affected', () => {
  const lim = createActionLimiter(2, 60_000);
  assert.equal(lim.allow('a', 0), true);
  assert.equal(lim.allow('a', 1), true);
  assert.equal(lim.allow('a', 2), false);
  assert.equal(lim.allow('b', 3), true);
});

await t('actions older than the window no longer count (a sliding minute)', () => {
  const lim = createActionLimiter(2, 60_000);
  assert.equal(lim.allow('a', 0), true);
  assert.equal(lim.allow('a', 30_000), true);
  assert.equal(lim.allow('a', 59_999), false);
  assert.equal(lim.allow('a', 60_000), true, 'the first action left the window');
  assert.equal(lim.allow('a', 60_001), false, 'the 30 s one is still inside');
});

await t('a refused action does not use up the allowance', () => {
  const lim = createActionLimiter(1, 60_000);
  assert.equal(lim.allow('a', 0), true);
  for (let i = 1; i < 50; i++) assert.equal(lim.allow('a', i * 1000), false);
  assert.equal(lim.allow('a', 60_000), true, 'free again a minute after the one that counted');
});

await t('members who went quiet are forgotten, so memory does not grow forever', () => {
  const lim = createActionLimiter(5, 60_000);
  for (let i = 0; i < 1000; i++) lim.allow(`m${i}`, 0);
  lim.allow('late', 10 * 60_000);
  assert.ok(lim.size() <= 1, `kept ${lim.size()} members`);
});

await t('the feed cache answers within FEED_CACHE_MS and not after', () => {
  const cache = createFeedCache(FEED_CACHE_MS);
  cache.set('k', { posts: [1] }, 0);
  assert.deepEqual(cache.get('k', FEED_CACHE_MS - 1), { posts: [1] });
  assert.equal(cache.get('k', FEED_CACHE_MS), undefined);
});

await t('clearing the feed cache drops every entry (any write clears it)', () => {
  const cache = createFeedCache(10_000);
  cache.set('a', 1, 0);
  cache.set('b', 2, 0);
  cache.clear();
  assert.equal(cache.get('a', 1), undefined);
  assert.equal(cache.get('b', 1), undefined);
});

await t('the cache holds at most 200 keys (odd cursors cannot fill memory)', () => {
  const cache = createFeedCache(10_000);
  for (let i = 0; i < 1000; i++) cache.set(`k${i}`, i, 0);
  assert.ok(cache.size() <= 200, `kept ${cache.size()}`);
  assert.equal(cache.get('k999', 1), 999, 'the newest stays');
});

await t('the key separates topic, sort and cursor, and treats a missing value as empty', () => {
  assert.notEqual(feedCacheKey('tips', 'new', null), feedCacheKey('help', 'new', null));
  assert.notEqual(feedCacheKey(null, 'new', null), feedCacheKey(null, 'top', null));
  assert.notEqual(feedCacheKey(null, 'new', 'x'), feedCacheKey(null, 'new', null));
  assert.equal(feedCacheKey(null, null, null), feedCacheKey('', '', ''));
});

await t('every route shares one limiter and one cache (kept on globalThis, so separate route bundles see the same)', () => {
  assert.equal(communityMemory(), communityMemory());
  assert.equal(globalThis.__freetyperCommunity, communityMemory());
});

console.log(`\n${n} checks passed`);
