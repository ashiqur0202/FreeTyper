# FreeTyper community page: design

Status: **draft for approval, 2026-12-02. Nothing is built.** Written after Ashiqur approved the clickable demo
(https://claude.ai/artifact/BbXeaBhiDpVGb66Cqs6JDr, version 3). The demo is the visual reference; this document is
what the page must do. Where this document says "my call", Ashiqur did not decide it and can change it.

## Intent and why

A page where logged-in people can talk to each other, and anyone can read. Ashiqur wants it for engagement: a reason
to come back beyond the leaderboard, the streak and the daily test. His words: "fully dynamic", a post shows up, and a
report "will automatically hide that comment or post"; "there will be no admin, only member and guest".

So the whole design rests on one fact: **nobody moderates.** The community keeps itself clean through reports, and the
rules that stop abuse are enforced by the server, not by a person.

## Goals

- Guests read everything that is visible. Members (logged-in through the existing Google login) post, reply, mark a
  post helpful, report, and delete their own posts and replies.
- New posts, replies, counts and hides show up for other people without a page refresh.
- Three reports from three different eligible members hide a post or reply for everyone, at once, with no review.
- Spam is slowed down by rules (below), not by a person.
- It looks and feels like the rest of FreeTyper (the demo), in all four site themes, on a phone.

## Non-goals (v1)

Private messages, images or uploads, mentions, email or push notifications (there is no mail server), editing a post
after sending it, search, user blocking, rich text, reactions other than "Helpful", moderators or any admin screen,
making the page indexable by search engines, ads on the page.

## Anti-goals (a failure even if it technically works)

- It needs daily attention from Ashiqur.
- It shows invented posts, people or numbers (no seed or sample content, same rule as the leaderboard).
- It leaks anything private: email, real name, reporter identities, the Google account.
- A hidden post can be read by anyone but its author.

## Constraints

- Next.js here is not the version in training data: read the relevant guide in `node_modules/next/dist/docs/` before
  writing route handlers or pages (AGENTS.md).
- Stack that already exists and must be reused: Postgres through Drizzle (`src/lib/db/schema.ts`), migrations in
  `drizzle/` applied at start and by `dbReady()`, Better Auth sessions, the helpers in `src/lib/leaderboard/http.ts`
  (`sessionUser`, `ownOrigin`, `smallJson`, `json`), and the `typist` table (username, `status`, `deletedAt`).
- The site must keep working with no database: the page then says community is unavailable (the same 503 the
  leaderboard gives), it never breaks other pages.
- Pure rules live in their own file with no database, so they can be tested alone (the pattern of
  `src/lib/leaderboard/rules.ts` and `scripts/test-leaderboard-rules.mjs`).
- Anything read from `localStorage` renders only after hydration. Both sidebars keep their sticky classes. No secrets
  in the repo. Branch workflow of AGENTS.md; the guide pages and `freetyper.md` are updated in the same change.

## Approaches considered

**Making it live.** (1) Short polling, the page asks for the first page of the feed every 15 seconds while the tab is
visible, answered with an ETag so an unchanged feed costs one tiny 304. (2) Server-Sent Events. (3) WebSockets or a
message service. **Chosen: polling**, because it works on the single Hetzner machine behind Coolify with no long-lived
connections, costs almost nothing at this size, and the code is the easy part to replace later. Cost: other people's
changes arrive within about 15 seconds. The member's own actions show instantly. SSE is the upgrade path if the
community grows.

**Moderation.** One approach: the server decides, inside the database, in the same step that records the report. A
client-side or "eventually" rule is unsafe. With no admin, three levers replace a moderator (eligibility to report,
caps, an automatic posting pause), described below.

## The rules (all enforced on the server; the demo's wording)

| Rule | Value |
|---|---|
| Who can read | Everyone. Hidden posts show a placeholder, never their text, except to their author |
| Who can post, reply, mark helpful | Any logged-in member |
| Post length / reply length | 500 / 300 characters, plain text only, whitespace trimmed |
| Posting speed (my call) | 1 post per minute and 10 a day; 1 reply per 15 seconds and 40 a day |
| Same text twice (my call) | A member cannot post the same text again within 24 hours |
| Links | None until the account is 7 days old (a link is `http(s)://`, `www.`, or a name ending in a common domain ending) |
| Who can report | A member whose account is at least 24 hours old, who has at least one counted speed test (a `score` row), and whose account is active. Maximum 5 reports in 24 hours. Once per target. Never your own |
| Hide threshold | 3 reports from 3 different eligible members. Hides a post or reply for everyone at once |
| After a hide | Stays hidden. The author is told and can delete it or write a new one. Nobody can restore it |
| Posting pause | When a member's third hidden post or reply inside 30 days is hidden, they cannot post or reply for 7 days from that moment. Each later hide inside the window pauses again |
| Deleting | Authors can delete their own posts and replies. Deleting clears the text but keeps the hide time, so a delete does not erase a strike |
| Deleted accounts | Posts and replies stay, shown as "deleted user" with no username or level (my call; consistent with the account-deletion rule) |

Reports are private: the page never shows who reported or how many (the count is not sent to the browser either).

## How it works

### Data (one new migration, `drizzle/0003_community.sql`, written with Drizzle like the others)

- `community_post`: `id` (uuid text), `typist_id` (→ `typist`), `topic` (`tips | runs | help | offtopic`), `body`,
  `score_id` (nullable → `score`, the attached run), `status` (`visible | hidden | deleted`), `hidden_at`,
  `created_at`, `updated_at`. Index on `(status, created_at desc)` and on `typist_id`.
- `community_reply`: `id`, `post_id` (→ post, cascade), `typist_id`, `body`, `status`, `hidden_at`, `created_at`.
- `community_like`: `(post_id, typist_id)` primary key.
- `community_report`: `id`, `post_id` or `reply_id` (exactly one, enforced by a check constraint), `reporter_typist_id`
  (set null when the account is deleted, the report still counts), `reason` (one of four fixed values),
  `created_at`. Unique on `(reporter, post_id)` and on `(reporter, reply_id)`.
- Nothing here holds email, real name or the Google id. Report rows are never returned by any route.

### The attached run

"Attach my last run" sends only a `scoreId`. The server checks that the score belongs to the member and reads WPM,
accuracy, length and text type from the `score` row, so a run can never be faked in a post.

### Level ring

The ring and level word on an author come from their best counted WPM (the `score` table) mapped with the site's own
level ladder (`levelLadder.ts`: Beginner, Average, Skilled, Pro, Elite). A member with no counted score shows "New
typist" with a neutral ring. The server returns the level, not the WPM.

### Auto-hide (the one place that must be exact)

In a single transaction: lock the target row (`select … for update`), reject if the reporter is not eligible, insert
the report (the unique index turns a repeat into "already reported"), count the reports, and if the target is `visible`
and the count has reached 3, set `status = 'hidden'` and `hidden_at = now()`. Two members sending the third and fourth
report at the same moment must produce exactly one hide. The posting pause is computed on every post or reply from the
member's hidden items in the last 30 days, no separate state to keep in sync.

### Routes (all under `/api/community`, `runtime = 'nodejs'`, `dynamic = 'force-dynamic'`)

- `GET /posts?topic=&sort=new|top&before=<cursor>` public; returns up to 20 posts with counts. If the caller is logged
  in it also returns their own helpful/reported flags. Hidden posts come without text, except to their author. Sends an
  ETag; the page polls this route.
- `GET /posts/[id]/replies` the replies of one post (loaded when the post is opened).
- `POST /posts`, `POST /posts/[id]/replies`, `POST /posts/[id]/like` (toggle), `POST /report`,
  `DELETE /posts/[id]`, `DELETE /replies/[id]`.
- Every write: `sessionUser`, `ownOrigin`, `smallJson`, then the rules above. Errors are short codes
  (`signed_out`, `rate_limited`, `link_not_allowed`, `posting_paused`, `not_eligible_to_report`, `already_reported`,
  `not_found`) that the page turns into plain sentences like the demo's.
- No route logs a request, a username or a body, the same rule as the leaderboard helpers.

### The page (`/community`)

Follows the demo: heading and "Live" pill with Pause, composer (collapsed until focused, topic, attach last run,
character count), community guide card, topic tabs with counts, Newest / Most helpful, the feed, inline replies,
inline report form with four reasons. The site's real left and right sidebars stay; the demo's rail content
("How a report works", "Proposed rules") becomes a collapsible "Community rules" card above the feed, because the right
sidebar is shared by all tools. It uses the site's theme tokens (dark, light, midnight, paper), not the demo's colors.

Live behaviour: poll every 15 seconds only while the tab is visible, stop on errors with back-off. New posts appear at
the top if the reader is at the top, otherwise as a "3 new posts" pill that does not move the page. Open reply boxes,
report forms and text being typed are never lost on a refresh. Guests see a login prompt in place of the composer and
a toast on Helpful, Reply or Report.

Wiring: a `community` entry in the left sidebar (`Sidebar.tsx`), the page in `sitemap.ts` is **not** added and the page
is `noindex` (my call, see below), a short `community` guide section, an entry in `freetyper.md`.

## Privacy, terms, takedowns

- Privacy page: what is stored (post and reply text, helpful marks, reports kept private), that posts and replies of a
  deleted account stay as "deleted user", and that hidden text stays in the database until the author deletes it.
  freetyper.md already lists a legal read of the privacy page as open; this adds to it.
- Terms: acceptable use, and that posts can be hidden automatically by member reports.
- **Legal and emergency removal (no admin in the product).** Illegal or copyright-claimed content cannot wait for
  "three members". Ashiqur needs one private way to remove a post: a script `scripts/community-remove.mjs <post id>`
  that he runs himself against the database (`DATABASE_URL` from his own environment, nothing stored in the repo),
  the same kind of hand fix the leaderboard already uses (`score.hidden` is set by hand). It is not a page, not a role
  and not reachable from the site. The contact page is where people send a request.
- Ads: no ad unit on `/community` in v1 (my call). Pages built from user posts are the riskiest kind for ad-network
  policy, and the page can add ads later.

## Risks, said plainly

- **Mass reporting.** Several real, eligible members could report one post to hide it. The rules make it costly
  (24 hours old, a real counted test, 5 reports a day, one per target) but do not stop a group of real people. The
  author can write the post again. v1 accepts this.
- **Spam from many fresh accounts.** Rules slow it (no links for 7 days, posting speed, no repeats, the posting
  pause), and hidden spam costs nothing to read. If spam appears anyway, the next lever is to require one counted
  speed test before posting, not only before reporting. Not in v1.
- **An empty page.** There is no sample content. The empty state is designed, and the community guide card is the only
  fixed text. Whether people come is a growth question, not a design one.
- **Polling delay.** Up to about 15 seconds for other people's changes.

## Open to the builder (small, settle and mark as a call)

Exact cursor format; the four fixed report reasons' wording; index tuning; copy of every message; how the
"3 new posts" pill and focus handling behave; the exact link-detection pattern (it must not reject "e.g." or
"i.e."); replies under a hidden post are not shown to anyone (my call: the thread under it has lost its context); how the "Most helpful" cursor is built (it needs the helpful count and the creation time together).

## What done looks like

- `npx tsc --noEmit`, `npm run build`, no new lint errors on touched files, all existing tests still pass.
- New tests: a pure-rules test (link detection, lengths, eligibility, pause calculation, level mapping) and a store
  test against a database (report to hide including two simultaneous reports, one report per member, hidden text
  never returned to others, pause after the third hide, delete keeps the strike, attached run must be the member's own).
- On a built site in a browser: guest view, member posting, replying, helpful, reporting through to a hide, a second
  browser window seeing it within one poll, the author notice, phone width, all four themes, no console errors.
- Guides, privacy page, `freetyper.md` and `analytics.md` (nothing to add there yet) updated in the same branch.
- Built on its own branch off `master` after the current release has shipped; merged only with Ashiqur's yes.

## Calls I made (please check these)

1. Polling every 15 seconds, not SSE or WebSockets.
2. Posting needs only a login; reporting needs 24 hours and one counted speed test.
3. 1 post a minute and 10 a day; 1 reply per 15 seconds and 40 a day; no repeat text within 24 hours.
4. Authors cannot edit; they can delete.
5. Deleted accounts show as "deleted user".
6. `/community` is `noindex` and has no ads in v1.
7. The rules card lives above the feed, not in a new right rail.
8. Emergency and legal removal is a private owner script, not a site feature.
