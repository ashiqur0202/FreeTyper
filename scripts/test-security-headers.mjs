// Run: npm run test:security-headers (what next.config.ts promises to send on every response)
import assert from 'node:assert/strict';

const config = (await import('../next.config.ts')).default;
let n = 0;
const t = async (name, fn) => { await fn(); n++; console.log('ok -', name); };

const rules = typeof config.headers === 'function' ? await config.headers() : [];
const all = rules.find((r) => r.source === '/:path*');
const header = (key) => all?.headers.find((h) => h.key.toLowerCase() === key.toLowerCase())?.value;

await t('every route gets a headers rule', () => assert.ok(all, 'a rule for /:path*'));
await t('browsers are told not to guess content types', () => assert.equal(header('X-Content-Type-Options'), 'nosniff'));
await t('other websites cannot put our pages in a frame (clickjacking), our own pages can', () => assert.equal(header('X-Frame-Options'), 'SAMEORIGIN'));
await t('the referrer sent to other sites is trimmed to the origin', () => assert.equal(header('Referrer-Policy'), 'strict-origin-when-cross-origin'));
await t('HTTPS is remembered for a year, for this host only (no subdomains, no preload)', () => {
  const v = header('Strict-Transport-Security');
  assert.match(v, /^max-age=31536000$/);
});
await t('camera, microphone and location are switched off', () => assert.equal(header('Permissions-Policy'), 'camera=(), microphone=(), geolocation=()'));
await t('the X-Powered-By header is not sent', () => assert.equal(config.poweredByHeader, false));
await t('the existing settings are untouched (standalone output, unoptimised images, www redirect)', async () => {
  assert.equal(config.output, 'standalone');
  assert.equal(config.images.unoptimized, true);
  const redirects = await config.redirects();
  assert.ok(redirects.some((r) => r.source === '/:path*' && r.destination === 'https://freetyper.com/:path*'));
});

console.log(`\n${n} passed`);
