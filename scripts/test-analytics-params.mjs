// Run: npm run test:analytics-params
// GA4 reads event parameters named like campaign fields (source, medium, campaign, ...) as the
// visit's traffic source, so a practice event with source: 'sentences' showed up as a source called
// "sentences / (not set)" instead of bing or direct (analytics.md insight 16). This test fails if any
// trackEvent call sends one of those names.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const RESERVED = ['source', 'medium', 'campaign', 'term', 'content', 'campaign_id', 'gclid', 'dclid', 'srsltid'];
const keyPattern = new RegExp(`(?:[{,]\\s*)(${RESERVED.join('|')})\\s*(?=[:,}])`, 'g');

const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(name)) files.push(p);
  }
};
walk('src');

/** The text between `trackEvent(` and its matching `)`. */
function calls(text) {
  const out = [];
  let i = text.indexOf('trackEvent(');
  while (i !== -1) {
    let depth = 0;
    let j = i + 'trackEvent'.length;
    for (; j < text.length; j++) {
      if (text[j] === '(') depth++;
      else if (text[j] === ')' && --depth === 0) break;
    }
    out.push(text.slice(i, j + 1));
    i = text.indexOf('trackEvent(', j);
  }
  return out;
}

let checked = 0;
const bad = [];
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  if (file.endsWith(join('lib', 'analytics.ts'))) continue;
  for (const call of calls(text)) {
    checked++;
    for (const m of call.matchAll(keyPattern)) bad.push(`${file}: "${m[1]}" in ${call.replace(/\s+/g, ' ').slice(0, 90)}`);
  }
}

assert.ok(checked > 10, `found only ${checked} trackEvent calls; the scan is broken`);
assert.deepEqual(bad, [], `event parameters GA4 treats as traffic source:\n${bad.join('\n')}`);
console.log(`ok - ${checked} trackEvent calls send no traffic-source parameter names`);
