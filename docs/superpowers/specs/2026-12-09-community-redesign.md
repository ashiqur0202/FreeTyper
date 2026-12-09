# Community page redesign (2026-12-09)

Approved by Ashiqur: the demo https://claude.ai/artifact/DcY1ocQu1hjqERTvcNrqpK ("Proposed" view, version 5) on 2026-12-04 by look, and the build on 2026-12-09 ("Community page redesign" picked for this week's push). Earlier design: `2026-12-02-community-design.md`.

## Why
On the live page the first post starts about 510 px down (title, Live pill, a rules bar, the composer, a yellow guide box and the tabs come first), and the rules are said twice.

## What changes
- **Header:** small "FreeTyper" label, the title, one line ("Ask, share a run, swap tips. Guests can read; log in with Google to post."). The Live pill and a Rules button sit on one row; Rules opens one panel with the guide sentence and the full rules (the yellow guide box goes).
- **Composer:** one line until clicked. Then: topic pills (Question, Tip, Idea for FreeTyper, Keyboards and gear, Off-topic), "Attach my last run", Cancel, Post. Guests see one line with the login button.
- **Tabs:** All, Questions, Tips, My runs, Ideas, Gear, Off-topic. Underline style, a colour dot and a count each, sticky at the top while scrolling, scroll sideways on a phone. Newest / Most helpful stays.
- **Post card:** avatar tinted from the username, level badge, topic pill with its dot, run block with an accuracy bar, Helpful / Reply / Report or Delete on one row.
- **Empty state per topic:** keycaps, a sentence for that topic, "Write the first post" (opens the composer; guests get the login link).
- **Replies:** loaded 50 at a time with "Show more replies" (was a hard cap of 200, from the 12-03 audit).

## Data
- Topics stay plain text, so no migration. Stored values: `help` (shown as Questions), `tips`, `ideas` (new), `gear` (new), `offtopic`, and `runs` (old posts; still accepted by the server so an old open page can post, but no longer offered).
- The My runs tab is a filter: posts with a run attached or with the old `runs` topic.
- Counts: the first feed page also returns visible-post counts per tab. Guests share the 10 s feed cache, so counts are at most 10 s old for them.

## Kept
No admin or moderator tools (no pinning, no polls); 3 reports from 3 members hide a post; live updates; never fake posts on the real page.

## Checks
Store tests for the new topics, the My runs filter, counts and reply paging; the community QA kit on a real server; tsc, build, lint on touched files; the page in Chrome at desktop and 390 px, light and dark.
