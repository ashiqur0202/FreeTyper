# Community page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A `/community` page where guests read and logged-in members post, reply, mark helpful, report and delete their own posts, live (polled), with automatic hiding at three reports and no admin.

**Architecture:** Pure rules in `src/lib/community/rules.ts`; a Postgres store in `src/lib/community/store.ts` that reuses `ensureTypist` and the Drizzle schema (four new tables, one migration); thin route handlers under `/api/community` using the existing `sessionUser`, `ownOrigin`, `smallJson`; a client page that polls the first page of the feed every 15 s with an ETag. The server decides every rule, including the hide, inside one transaction.

**Tech Stack:** Next.js (read `node_modules/next/dist/docs/` first, AGENTS.md), React client components, Drizzle ORM + Postgres, Better Auth sessions, PGlite for tests, Tailwind classes with the site's theme tokens (`bg-surface-raised`, `border-surface-border`, `text-text-dim`, `accent`).

**Spec:** `docs/superpowers/specs/2026-12-02-community-design.md` (read it first). Visual reference: https://claude.ai/artifact/BbXeaBhiDpVGb66Cqs6JDr (the demo uses its own colors; build with the site's tokens so all four themes work).

## Global Constraints

- No admin, no moderator role, no admin screen. Only guest and member.
- Post 500 characters, reply 300, counted in code points (an emoji is 1), plain text, trimmed, at least 2 characters.
- Topics: `tips | runs | help | offtopic`. Report reasons: `Spam or links | Rude or abusive | Off-topic | Something else`.
- Hide threshold 3 reports from 3 different eligible members; hides a post or reply for everyone at once; never restored.
- Eligible reporter: account at least 24 hours old, at least one `score` row, `typist.status = 'active'`, at most 5 reports per 24 hours, once per target, never their own.
- No links until the account is 7 days old. Post: 1 per 60 s, 10 per 24 h. Reply: 1 per 15 s, 40 per 24 h. Same text by the same member not within 24 h.
- Posting pause: if a member has 3 or more hidden posts or replies with `hidden_at` in the last 30 days, they cannot post or reply until the most recent `hidden_at` plus 7 days.
- Delete clears the text, sets `status = 'deleted'`, keeps `hidden_at` (the strike stays).
- Deleted accounts show as "deleted user" (no username, no level).
- Reports and reporters are never returned by any route. Hidden text goes only to its author, never to anyone else, and replies under a hidden post are not returned.
- A run is attached by `scoreId` only; the server reads the numbers and rejects a score that is not the member's.
- `/community` is `noindex`, not in the sitemap, no ad unit. Hidden entirely when accounts are not configured (same as the leaderboard).
- No route logs a request, username or body. Anything from `localStorage` renders after hydration. Both sidebars keep `md:sticky md:top-0 md:h-screen md:self-start`. No secrets in the repo. No sample or invented posts.
- Branch `feat/community` (already created). Do not push. Compare lint on touched files before and after; add no new lint errors.

## Review Focus

1. Two eligible members send the third and fourth report at the same moment: exactly one hide, `hidden_at` set once (Task 4).
2. A hidden post's text, and the text of its replies, must not appear for anyone but the author, in any route or in the ETag input (Tasks 5 and 7).
3. A very long unbroken string, an emoji-only post and right-to-left text must not break the card layout or the length count (Tasks 1 and 9).
4. A guest calling any write route gets 401 `signed_out`, never a 500; a bad cursor or topic gets defaults, never a 500 (Task 7).
5. A poll that arrives while the member is typing a post or reply, or has the report form open, must not lose that text or close the form (Tasks 8 and 9).
6. Reporting a post that is already hidden, deleted, or your own, and reporting twice (Task 4).

---

### Task 1: Pure rules

**Files:**
- Create: `src/lib/community/rules.ts`
- Create: `scripts/test-community-rules.mjs`
- Modify: `package.json` (script `test:community-rules`: `node --import ./scripts/register-ts.mjs scripts/test-community-rules.mjs`)

**Interfaces:**
- Produces (all exported from `rules.ts`, no imports from the database):
  - constants named exactly as in Global Constraints: `POST_MAX`, `REPLY_MAX`, `TOPICS`, `REASONS`, `HIDE_THRESHOLD`, `MIN_REPORTER_AGE_MS`, `MAX_REPORTS_PER_DAY`, `LINK_FREE_AGE_MS`, `POST_COOLDOWN_MS`, `MAX_POSTS_PER_DAY`, `REPLY_COOLDOWN_MS`, `MAX_REPLIES_PER_DAY`, `DUPLICATE_WINDOW_MS`, `STRIKE_WINDOW_MS`, `STRIKES_FOR_PAUSE`, `PAUSE_MS`, `PAGE_SIZE = 20`; types `Topic`, `Reason`.
  - `cleanBody(raw: unknown, max: number): { ok: true; value: string } | { ok: false; reason: 'bad_input' | 'empty' | 'too_long' }`
  - `containsLink(text: string): boolean`
  - `linkAllowed(accountCreatedAt: Date, now: Date): boolean`
  - `canReport(a: { accountCreatedAt: Date; countedScores: number; status: string; reportsLast24h: number; now: Date }): { ok: true } | { ok: false; reason: 'not_eligible_to_report' | 'rate_limited' }`
  - `canPost(a: { kind: 'post' | 'reply'; lastAt: Date | null; countLast24h: number; now: Date }): { ok: true } | { ok: false; reason: 'rate_limited' }`
  - `postingPausedUntil(hiddenAt: Date[], now: Date): Date | null` (the end of an active pause, or null)
  - `levelFor(bestWpm: number | null): { name: string; index: number } | null` using `LEVELS` and `levelIndex` from `@/components/skills/typing/levelLadder`; `null` input returns null (shown as "New typist").
  - `isTopic(x: unknown): x is Topic`, `isReason(x: unknown): x is Reason`

- [ ] **Step 1: Write the failing tests** in `scripts/test-community-rules.mjs` (same style as `test-leaderboard-rules.mjs`), each as a named `t(...)`:
  - `cleanBody`: `'  hi there  '` gives `'hi there'`; `'a'` is `empty`... (min 2: `'a'` → `empty`); `'x'.repeat(501)` is `too_long` for 500; 500 emoji `'😀'.repeat(500)` is ok (code points); `'a\u0000b'` loses the control character; `'a\n\n\n\nb'` becomes `'a\n\nb'`; a number input is `bad_input`.
  - `containsLink` true for `http://x.io`, `https://a.b/c`, `www.site.com`, `best-typing-hack.example/boost`, `visit fast-money.example`, `go to site.com now`; false for `e.g. this`, `i.e. that`, `Mr. Smith`, `version 2.5`, `U.S. keyboards`, `see you at 5 p.m.`, `a.b`.
  - `linkAllowed`: 6 days 23 h old false, 7 days true.
  - `canReport`: 23 h old → `not_eligible_to_report`; 0 scores → `not_eligible_to_report`; status `deleted` → same; 5 reports in 24 h → `rate_limited`; the ok case.
  - `canPost`: post 59 s after last → `rate_limited`, 60 s ok; 10 posts in 24 h → `rate_limited`; reply 14 s no, 15 s yes, 40 per day.
  - `postingPausedUntil`: two hides → null; three hides, newest 2 days ago → newest + 7 days; three hides, newest 8 days ago → null; hides older than 30 days are ignored; four hides re-pauses from the newest.
  - `levelFor`: `null` → null; 39 → Beginner index 0; 40 Average; 60 Skilled; 80 Pro; 100 Elite index 4.
- [ ] **Step 2: Run** `npm run test:community-rules`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement** `rules.ts`. `cleanBody` counts with `[...s].length`. `containsLink` is a protocol / `www.` check plus a domain check over this exact ending list: `com net org io co info biz xyz app dev me ly gg tv ru cn example link site online shop top click`, requiring a letter or digit before the dot and a word boundary after the ending.
- [ ] **Step 4: Run** the script. Expected: all pass.
- [ ] **Step 5: Commit** `feat(community): pure rules and tests`.

---

### Task 2: Schema and migration

**Files:**
- Modify: `src/lib/db/schema.ts` (append four tables)
- Create: `drizzle/0003_community.sql` (and its `drizzle/meta` entries) by running `npx drizzle-kit generate --name community`
- Create: `scripts/test-community-store.mjs` (starts the file used by Tasks 2 to 6 and 11)
- Modify: `package.json` (script `test:community-store`)

**Interfaces:**
- Produces: Drizzle tables exported from `schema.ts`: `communityPost`, `communityReply`, `communityLike`, `communityReport` with the columns in the spec's Data section. `communityPost`: `id, typistId, topic, body, scoreId, status default 'visible', hiddenAt, createdAt, updatedAt`; `communityReply`: `id, postId (cascade), typistId, body, status, hiddenAt, createdAt`; `communityLike`: primary key `(postId, typistId)`; `communityReport`: `id, postId, replyId, reporterTypistId (set null), reason, createdAt`, a check constraint that exactly one of `post_id`, `reply_id` is not null, unique indexes `(reporter_typist_id, post_id)` and `(reporter_typist_id, reply_id)`. Indexes on `community_post (status, created_at desc)` and `(typist_id)`.

- [ ] **Step 1: Write the failing test** in `scripts/test-community-store.mjs`, copying the PGlite setup of `scripts/test-leaderboard-store.mjs` (loads every `drizzle/*.sql`): `t('a report must target exactly one of post or reply')` inserts one with both null and one with both set and asserts both reject; `t('one report per reporter per post')` asserts a second identical insert rejects with a unique violation; `t('deleting a post deletes its replies and likes')`.
- [ ] **Step 2: Run** `npm run test:community-store`. Expected: FAIL (tables missing).
- [ ] **Step 3: Add the tables** to `schema.ts`, run `npx drizzle-kit generate --name community`, check the generated SQL contains the check constraint and both unique indexes.
- [ ] **Step 4: Run** the test. Expected: pass; also run `npm run test:leaderboard-store` and `npm run test:accounts` to prove earlier migrations still apply.
- [ ] **Step 5: Commit** `feat(community): tables and migration`.

---

### Task 3: Create posts and replies

**Files:**
- Create: `src/lib/community/store.ts`
- Modify: `scripts/test-community-store.mjs`

**Interfaces:**
- Consumes: `ensureTypist(db, user)` and `LbDb` from `@/lib/leaderboard/store`; rules from Task 1; tables from Task 2.
- Produces:
  - `export type CreateError = 'bad_input' | 'empty' | 'too_long' | 'bad_topic' | 'link_not_allowed' | 'rate_limited' | 'posting_paused' | 'duplicate' | 'not_your_score' | 'not_found'`
  - `createPost(db: LbDb, user: { id: string; name: string }, input: { body: unknown; topic: unknown; scoreId?: unknown }, now?: Date): Promise<{ ok: true; id: string } | { ok: false; reason: CreateError; until?: string }>`
  - `createReply(db: LbDb, user: { id: string; name: string }, postId: unknown, body: unknown, now?: Date): Promise<{ ok: true; id: string } | { ok: false; reason: CreateError; until?: string }>` (target must be `visible`, else `not_found`)
  - `until` is the ISO end of a posting pause.

- [ ] **Step 1: Write failing tests** (a helper makes a user, a typist and optional scores at chosen ages): ok post; empty / 501 chars / bad topic; link blocked for a 3-day-old account and allowed at 8 days; second post within 60 s → `rate_limited`; 11th post in 24 h → `rate_limited`; same text twice within 24 h → `duplicate`; `scoreId` of another member → `not_your_score`; own `scoreId` accepted; reply to a hidden post → `not_found`; reply 14 s after a reply → `rate_limited`; a member with three hidden items (insert rows directly) gets `posting_paused` with `until` = newest hide + 7 days, for both post and reply.
- [ ] **Step 2: Run** `npm run test:community-store`. Expected: new tests FAIL.
- [ ] **Step 3: Implement** both functions. Check order: input, topic, link rule (account age from `typist.createdAt`), pause, cooldown and daily cap, duplicate, score ownership, insert.
- [ ] **Step 4: Run.** Expected: pass.
- [ ] **Step 5: Commit** `feat(community): create posts and replies`.

---

### Task 4: Report and automatic hide

**Files:**
- Modify: `src/lib/community/store.ts`, `scripts/test-community-store.mjs`

**Interfaces:**
- Produces: `reportTarget(db: LbDb, user: { id: string; name: string }, target: { postId?: unknown; replyId?: unknown; reason: unknown }, now?: Date): Promise<{ ok: true; hidden: boolean } | { ok: false; reason: 'bad_input' | 'not_found' | 'own_post' | 'already_reported' | 'not_eligible_to_report' | 'rate_limited' }>`

- [ ] **Step 1: Write failing tests:** three eligible reporters → third call returns `hidden: true`, the post's `status` is `hidden`, `hiddenAt` equals `now`; two reports leave it visible; an ineligible reporter (new account, no score, deleted) is refused and does not count; reporting own post → `own_post`; same reporter twice → `already_reported`; a post already hidden or deleted → `not_found`; a sixth report in 24 h → `rate_limited`; invalid reason or both ids → `bad_input`; a reply is hidden the same way; **third and fourth report at the same time** (`Promise.all` of two calls from two different eligible reporters on a post that already has two) leaves exactly one hide with one `hiddenAt` and two report rows.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** in one `db.transaction`: `select … for update` on the target row, check status, eligibility via `canReport` (count `score` rows and the reporter's reports in the last 24 h inside the transaction), insert the report (a unique violation becomes `already_reported`), count reports, and update to `hidden` with `hiddenAt = now` when the count reaches `HIDE_THRESHOLD` and the status is still `visible`.
- [ ] **Step 4: Run.** Expected: pass.
- [ ] **Step 5: Commit** `feat(community): reports with automatic hide`.

---

### Task 5: Read side (feed, replies, views)

**Files:**
- Modify: `src/lib/community/store.ts`, `scripts/test-community-store.mjs`

**Interfaces:**
- Produces:
  - `export interface PostView { id: string; topic: Topic; createdAt: string; status: 'visible' | 'hidden'; author: { username: string | null; level: string | null; levelIndex: number | null; deleted: boolean; isMine: boolean }; body: string | null; run: { wpm: number; accuracy: number; seconds: number; textMode: string } | null; helpful: number; replies: number; iHelped: boolean; iReported: boolean }`
  - `export interface ReplyView { id: string; createdAt: string; status: 'visible' | 'hidden'; author: PostView['author']; body: string | null; iReported: boolean }`
  - `listPosts(db: LbDb, viewerUserId: string | null, q: { topic?: unknown; sort?: unknown; before?: unknown }, now?: Date): Promise<{ posts: PostView[]; nextCursor: string | null }>` — `topic` and `sort` fall back to all topics and `new` when invalid, a bad `before` is ignored, page size `PAGE_SIZE`, sorted `new` by `created_at desc, id desc`, `top` by helpful count then `created_at`; `deleted` posts are omitted; hidden posts have `body: null` unless the viewer is the author (author gets their own text).
  - `lastRun(db: LbDb, viewerUserId: string): Promise<{ id: string; wpm: number; accuracy: number; seconds: number; textMode: string } | null>` — the member's newest `score` row (by `created_at`), or null; this is what the composer attaches (the browser only knows its own local run ids, not the server's score ids).
  - `listReplies(db: LbDb, viewerUserId: string | null, postId: unknown): Promise<ReplyView[] | null>` — `null` for an unknown or hidden or deleted post; hidden replies masked like posts; oldest first.

- [ ] **Step 1: Write failing tests:** a member and a guest see the same visible posts; a hidden post has `body: null` for a guest and another member and its text for the author; replies of a hidden post → `null`; deleted posts do not appear; a deleted account's post shows `author.deleted: true`, `username: null`, `level: null`; level comes from the member's best `score.wpm` (a 65 WPM best gives `Skilled`, no score gives `level: null`); attached run shows the stored numbers; `iHelped` / `iReported` / `isMine` are right for the viewer and all false for a guest; `topic=tips` filters; `sort=top` orders by helpful count; invalid topic, sort and cursor do not throw; 25 posts give 20 and a `nextCursor` that returns the other 5 with no overlap; no `PostView` ever contains a reporter, a report count, an email or a user id (assert the JSON string has none of those substrings); `lastRun` returns the newest score of that member only, and null for a member with none.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** both functions; cursor format is your call (`createdAt|id` for new, `helpful|createdAt|id` for top), encoded so a bad cursor is just ignored.
- [ ] **Step 4: Run.** Expected: pass.
- [ ] **Step 5: Commit** `feat(community): feed and replies views`.

---

### Task 6: Helpful, delete, owner removal

**Files:**
- Modify: `src/lib/community/store.ts`, `scripts/test-community-store.mjs`
- Create: `scripts/community-remove.mjs`

**Interfaces:**
- Produces:
  - `toggleHelpful(db: LbDb, user: { id: string; name: string }, postId: unknown): Promise<{ ok: true; helpful: boolean; count: number } | { ok: false; reason: 'bad_input' | 'not_found' }>` (only `visible` posts)
  - `deleteOwn(db: LbDb, user: { id: string; name: string }, target: { postId?: unknown; replyId?: unknown }): Promise<{ ok: true } | { ok: false; reason: 'bad_input' | 'not_found' }>` — only the author; sets `status = 'deleted'`, body to `''`, keeps `hiddenAt`
  - `ownerRemove(db: LbDb, postId: string): Promise<boolean>` — hides a post by id (status `hidden`, `hiddenAt` now if unset) without touching reports; used only by the script.

- [ ] **Step 1: Write failing tests:** toggle on then off gives counts 1 then 0; helpful on a hidden or deleted post → `not_found`; delete by another member → `not_found`; delete own post → text gone, listed nowhere; **deleting a hidden post keeps `hiddenAt` and the strike still counts toward `postingPausedUntil`** (three hides, one deleted, still paused); `ownerRemove` returns true for a visible post and the post then shows as hidden; false for an unknown id.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.** `scripts/community-remove.mjs <post id>`: reads `DATABASE_URL` from the environment, refuses to run without it, calls `ownerRemove` through `pg` + Drizzle the way `scripts/migrate.mjs` connects, prints only "hidden" or "not found". No secrets in the file.
- [ ] **Step 4: Run** `npm run test:community-store`. Expected: pass.
- [ ] **Step 5: Commit** `feat(community): helpful, delete and owner removal`.

---

### Task 7: API routes

**Files:**
- Create: `src/lib/community/http.ts`, `src/app/api/community/posts/route.ts`, `src/app/api/community/posts/[id]/replies/route.ts`, `src/app/api/community/posts/[id]/like/route.ts`, `src/app/api/community/posts/[id]/route.ts` (DELETE), `src/app/api/community/replies/[id]/route.ts` (DELETE), `src/app/api/community/report/route.ts`, `src/app/api/community/me/route.ts`
- Create: `scripts/test-community-http.mjs` (pure mapping tests), modify `package.json` (`test:community-http`)

**Interfaces:**
- Consumes: store functions from Tasks 3 to 6; `json`, `ownOrigin`, `smallJson`, `sessionUser` from `@/lib/leaderboard/http`; `dbReady`, `getDb` from `@/lib/db`.
- Produces in `src/lib/community/http.ts`:
  - `optionalUser(request: Request): Promise<SessionUser | null>` — the session user or null for a guest, never a 401 (a database hiccup returns null for a guest read).
  - `statusFor(reason: string): number` — `bad_input|empty|too_long|bad_topic|link_not_allowed` 400, `signed_out` 401, `not_your_score|own_post|not_eligible_to_report` 403, `not_found` 404, `duplicate|already_reported` 409, `rate_limited|posting_paused` 429, anything else 500.
  - `etagFor(body: unknown): string` — `W/"<sha1 of JSON.stringify(body)>"`.
- Route shapes: `GET /api/community/me` → `{ lastRun }` for a member (`401 signed_out` for a guest); `GET /api/community/posts?topic&sort&before` → `{ posts: PostView[], nextCursor }` with `ETag` and `Cache-Control: no-store`, `304` when `If-None-Match` matches, `503 { error: 'community_unavailable' }` when accounts are not configured; the other routes return `{ ok: true, … }` or `{ error: <code>, until? }`. All writes check `sessionUser`, then `ownOrigin`, then `smallJson`; routes set `runtime = 'nodejs'` and `dynamic = 'force-dynamic'`. Follow `src/app/api/scores/report/route.ts` for structure and `src/app/r/[id]/og/route.tsx` for how this Next version passes `params`.

- [ ] **Step 1: Write failing tests** for the pure helpers: every code listed above maps to its status and an unknown code to 500; `etagFor` is stable for equal input and different for different input; two views that differ only in a hidden body are not possible to tell apart (the hidden body is already `null`, assert `etagFor` of two feeds that differ only in a hidden post's secret text, built through Task 5's views for two non-author viewers, is equal).
- [ ] **Step 2: Run** `npm run test:community-http`. Expected: FAIL.
- [ ] **Step 3: Implement** `http.ts` and the routes.
- [ ] **Step 4: Run** the new test, `npx tsc --noEmit` and `npm run build`. Expected: pass; the build lists the new routes.
- [ ] **Step 5: Commit** `feat(community): api routes`.

---

### Task 8: Client data layer

**Files:**
- Create: `src/lib/community/feed.ts` (pure), `src/lib/community/messages.ts` (pure), `src/components/community/useCommunity.ts`
- Create: `scripts/test-community-feed.mjs`; modify `package.json` (`test:community-feed`)

**Interfaces:**
- Produces:
  - `applyPoll(current: PostView[], incoming: PostView[], atTop: boolean): { posts: PostView[]; pendingNew: number }` — `PostView` is imported as a type from `@/lib/community/store`. Items in `incoming` that are already in `current` replace them in place (counts, hidden state); items not in `current` that are newer than the newest current item are added at the top when `atTop`, otherwise counted in `pendingNew` and not added; posts beyond the first page already loaded stay; a post that came back hidden stays in the list as hidden; never reorders existing items.
  - `messageFor(code: string): string` — plain sentences for every error code in `statusFor` (`rate_limited`: "You are posting too fast. Try again in a minute.", `posting_paused`: "Posting is paused because several of your posts were hidden by reports.", `link_not_allowed`: "Links are not allowed until your account is 7 days old.", and so on); unknown code gives "Something went wrong. Try again."
  - `useCommunity(opts: { topic: Topic | 'all'; sort: 'new' | 'top'; enabled: boolean })` returning `{ posts, lastRun, status: 'loading' | 'ready' | 'unavailable', pendingNew, paused, setPaused, showPending(), loadMore(), post(input), reply(postId, body), toggleHelpful(postId), report(target), remove(target), loadReplies(postId) }`. Loads `lastRun` once for a logged-in member (from `GET /api/community/me`). Polls the first page every 15 s with `If-None-Match`, only while `document.visibilityState === 'visible'` and not paused, backs off (30 s, 60 s) after errors; actions update the list immediately from the response.

- [ ] **Step 1: Write failing tests** for `applyPoll` (the five cases above, including "a post that turns hidden is replaced in place" and "pendingNew counts only newer items when not at top") and `messageFor` (every code from the Task 7 table has a message that is not the fallback; the fallback exists).
- [ ] **Step 2: Run** `npm run test:community-feed`. Expected: FAIL.
- [ ] **Step 3: Implement** the pure files, then the hook. The hook reads nothing from `localStorage` except an optional remembered topic and sort, read after mount.
- [ ] **Step 4: Run** the tests and `npx tsc --noEmit`. Expected: pass.
- [ ] **Step 5: Commit** `feat(community): feed logic and data hook`.

---

### Task 9: The page

**Files:**
- Create: `src/app/community/page.tsx`, `src/components/community/CommunityView.tsx`, `Composer.tsx`, `PostCard.tsx`, `RulesCard.tsx` (all under `src/components/community/` except the page)
- Modify: `src/components/layout/Sidebar.tsx`

**Interfaces:**
- Consumes: `useCommunity`, `messageFor`, `useAccount` from `@/lib/sync/useAccount` (logged in or not, as in `LeaderboardView`), `authConfigured` from `@/lib/auth-config`.
- Produces: `page.tsx` (server) with `robots: { index: false, follow: false }`, title "Community", renders `<CommunityView enabled={authConfigured()} />`; sidebar entry `community` (icon `MessagesSquare` from lucide-react, or the closest existing icon) in a new "People" group, hidden when accounts are not enabled, same condition the leaderboard link uses; the page is not added to `src/app/sitemap.ts`.

Build to the demo's layout inside the site's existing shell (the left and right sidebars stay): heading with the "Live" pill and Pause; composer collapsed until focused (topic select, "Attach my last run (WPM, accuracy)" built from the hook's `lastRun` (hidden when it is null), sent as `scoreId`, count `n/500`, Post); a "Community guide" card; topic tabs with counts of loaded posts; Newest / Most helpful; feed cards with level ring, run score card, Helpful and Reply, inline replies, inline report form with the four reasons, Delete on own items; hidden posts as a dashed collapsed card (author sees the longer notice with Delete); guests see a login prompt (link to `/login`) in place of the composer and a message instead of acting on Helpful, Reply or Report; a "N new posts" button when `pendingNew > 0`; `RulesCard` is a collapsible card above the feed with the demo's "How a report works" steps and "Rules" list, with the exact numbers from Global Constraints; an empty state with no sample content; unavailable state when `status === 'unavailable'`.

- [ ] **Step 1: Build the components.** Long unbroken text uses `overflow-wrap: anywhere`; the avatar ring colour comes from the author's `levelIndex` using theme tokens; open report forms, reply boxes and composer text live in component state keyed by post id so a poll that re-renders the list keeps them.
- [ ] **Step 2: Run** `npx tsc --noEmit`, `npx eslint` on every new and touched file, then `npm run build`. Expected: clean; `/community` appears in the build output.
- [ ] **Step 3: Check the pure helpers still pass:** `npm run test:community-rules`, `test:community-store`, `test:community-http`, `test:community-feed`.
- [ ] **Step 4: Commit** `feat(community): page, composer, cards and sidebar entry`.

---

### Task 10: Privacy, terms and notes

**Files:**
- Modify: `src/app/privacy/page.tsx`, `src/app/terms/page.tsx` (or the content files they render), `freetyper.md`, `docs/accounts-runbook.md` (add `scripts/community-remove.mjs` usage)

- [ ] **Step 1: Privacy text:** what is stored (post and reply text, helpful marks, reports kept private and never shown), that a deleted account's posts stay as "deleted user", that hidden text stays in the database until its author deletes it. Bump the visible date to the real date of the change.
- [ ] **Step 2: Terms text:** acceptable use, posts can be hidden automatically after member reports, how to ask for a removal (the contact page).
- [ ] **Step 3: Notes:** `freetyper.md` section 0 and 1 (status, what was built, the owner script, what is not checked), runbook line for the script, and a to-do for Ashiqur: the AdSense script is in `src/app/layout.tsx` and auto ads cannot be switched off per page in code, so he must add `/community` as an excluded URL in the AdSense console if ads are live by then.
- [ ] **Step 4: Run** `npx tsc --noEmit`, `npm run build`. Expected: clean.
- [ ] **Step 5: Commit** `docs(community): privacy, terms, runbook and status`.

---

### Task 11: Real-server check and full verification

**Files:**
- Create: `scripts/qa-accounts/community.mjs` (a real-server check in the style of `scripts/qa-accounts/api.mjs`, using the rig's four users)
- Modify: `scripts/qa-accounts/README.md` (one line for the new check)

- [ ] **Step 1: Write the check** against the built site and the rig (README steps 1 and 2): guest `GET /api/community/posts` 200 and ETag, second call with `If-None-Match` 304; guest `POST` 401 `signed_out`; member posts, replies, marks helpful; cross-origin `POST` 403 `bad_origin`; three eligible rig users report a post and the fourth user's next feed no longer contains its text; the author's own feed still does; reporting yourself 403; `DELETE` by another user 404; oversized body 413; no response body anywhere contains an email.
- [ ] **Step 2: Run** the rig and the check as the README says. Expected: all checks pass. (If the optional install in the README is not possible on this machine, say so and fall back to the PGlite tests only.)
- [ ] **Step 3: Browser pass** on the built site with the rig (guest, then a member cookie): guest read and login prompt; post, reply, helpful; report from three members until it hides and a second browser window shows it within one poll; author notice; typing in the composer survives a poll; phone width 360 px with no horizontal scroll; dark, light, midnight and paper themes; no console errors. Record what could not be checked (real Google login, a real phone).
- [ ] **Step 4: Full verification:** `npx tsc --noEmit`; every `scripts/test-*.mjs` that ran before still passes plus the four new ones; `npm run check:text`; lint on touched files compared with `master`; `npm run build`; stop the servers; confirm `git status` is clean except the user's untracked `FreeTyper Growth Opportunities.html`.
- [ ] **Step 5: Update `freetyper.md`** with the results and commit `test(community): real-server check and verification notes`. Do not push.
