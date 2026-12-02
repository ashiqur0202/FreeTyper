# Backlinks and listings plan

Made 2026-11-29. Research by a Haiku agent, then checked by Claude against each site's own page; anything not confirmed is marked. **Ashiqur posts everything himself** (his accounts, his name); Claude drafts. No bought links, no link swaps, no asking friends to upvote. Tick each line when done and note the date and result.

## Where to post (checked)

| # | Place | Own product allowed? | Cost | Link | Rules from its own page | Status |
|---|---|---|---|---|---|---|
| 1 | **Hacker News, Show HN** (news.ycombinator.com/showhn.html) | Yes | Free | not stated | "something you've made that other people can play with"; easy to try, "ideally without barriers such as signups"; you must be "around to discuss"; "Please don't ask friends to upvote or comment"; title starts "Show HN" | Verified 2026-11-29 |
| 2 | **Product Hunt** (help.producthunt.com, "How to post a product") | Yes, "We recommend posting your own product" | Free | not stated | needs a personal account; "New accounts need access to post"; save as draft until ready; read their Launch Guide before picking a date | Verified 2026-11-29 |
| 3 | **AlternativeTo** (alternativeto.net/faq) | Yes, "Suggest new application" after email check | Free (slow queue), paid priority review optional | **nofollow** usually | English; no links in the description; **its decline list names "typing tests" as simple online tools**: describe FreeTyper as a full touch-typing course with lessons, practice and progress, not a test | Verified 2026-11-29; approval uncertain |
| 4 | **Reddit** r/typing, r/SideProject, r/InternetIsBeautiful, r/webdev (Showoff Saturday) | Depends on each sub | Free | nofollow | Rules NOT VERIFIED (reddit is blocked for Claude): read each sidebar first; Reddit's general guidance is that self-promotion should be a small part of your activity | Not verified |
| 5 | SaaSHub, Indie Hackers | Yes | Free | not known | Their pages block automated reading; read them yourself | Done 2026-11-29: Indie Hackers live, SaaSHub in approval queue |
| 6 | GitHub awesome-touch-typing (esteves-esta) | Unknown | Free | — | The repo did not load for Claude (404); check it exists and its contributing rules | Not verified |
| — | BetaList ($129), Uneed (free queue about 4 months or paid) | — | paid or slow | — | From the Haiku report, not checked by Claude | Skip for now |
| — | Common Sense Education | No (reported: not taking new edtech submissions since January 2026) | — | — | Not checked by Claude | Skip |
| — | Wikipedia | No: its external links rule forbids linking a site you own | — | — | — | Never |

**Order:** Show HN first (one shot; pick a weekday morning US time and be free for 2-3 hours to answer), then Product Hunt (after reading their Launch Guide), then AlternativeTo, then Reddit communities one at a time, at most one a week, only after reading the rules.

## Launch guide: Show HN and Product Hunt (written 2026-11-29)

Time zones in December: US Eastern = UTC-5, US Pacific = UTC-8, Bangladesh = UTC+6 (ET + 11 h, PT + 14 h).

### Show HN (planned Tuesday 2026-12-01, about 19:00-21:00 Bangladesh time = 8-10 am ET)

**2026-12-01 result: blocked, nothing posted.** HN showed "Update re Show HNs": Show HNs are temporarily restricted for new users; it asks them to get to know the community first. Our account was 2 days old with karma 1. Retry after some weeks of genuine comments; HN states no threshold.
Before: blog update live (optional), check freetyper.com loads on phone and laptop, and keep 2-3 hours free.
1. Logged in as AshiqurRahman, open https://news.ycombinator.com/submit.
2. Title: "Show HN: FreeTyper – a free typing tutor that opens keys as you learn them" (HN titles max 80 characters).
3. URL: https://freetyper.com. Text: leave EMPTY when a URL is given (HN shows the URL as the link).
4. Submit (Claude fills, Ashiqur says yes). Right after, post the draft text below as your OWN first comment on the post (the maker's note).
5. For 2-3 hours: answer every comment politely, in your own words (Claude drafts on request). Thank people for criticism; say what you will fix; never argue.
Rules (HN's own pages): don't ask anyone to upvote or comment; don't post it twice; you must be around to discuss. If it gets little attention, HN allows reposting a Show HN that got no attention after some time; don't repost the same week.

### Product Hunt (about a week after Show HN; Ashiqur's account is ready)
Product Hunt's day starts at 12:01 am Pacific = 14:01 Bangladesh; launches are ranked over that 24-hour day.
Prepare first (Ashiqur uploads; Claude cannot upload files):
- Thumbnail: the FT logo, square (freetyper.com/icon-512.png).
- Gallery: 3-5 screenshots of real pages: Smart lessons, Practice, speed test result popup, keyboard guide, progress page. Use the image size the form asks for.
- Optional: a short screen recording (YouTube link).
Steps:
1. https://www.producthunt.com/posts/new → link https://freetyper.com → Get started.
2. Name FreeTyper; tagline and description from the drafts below; topics: Education, Productivity, Developer Tools (pick what the form offers).
3. Makers: add yourself. Pricing: Free.
4. Schedule the launch date (or save as draft). Read their Launch Guide link on the page first.
5. On launch day from 14:01 Bangladesh: post the maker's first comment, answer comments during the day, share the link on your own social accounts. Don't ask for upvotes in exchange for anything.

## Drafts (Ashiqur: edit into your own words before posting)

### 1. Show HN
**Title:** Show HN: FreeTyper – a free typing tutor that opens keys as you learn them

**Text:**
> I built FreeTyper (https://freetyper.com) on my own over the last six months. It's a free typing tutor in the browser, no signup needed.
>
> What may be interesting:
> - Smart lessons start with one key (F) and open the next only when your open keys are typed well enough. The unlock rule was tuned by running simulated typists through the real engine, not by guessing.
> - Practice text adapts after every text: each key gets a score from accuracy and speed against your own median, and weaker keys show up more.
> - Quotes are exact passages from public-domain books on Project Gutenberg and facts are checked against Wikipedia; sentences are generated so they claim nothing about the world.
> - Speed tests are seeded, so a "challenge a friend" link rebuilds the exact same text for the other person.
> - Progress stays in the browser; an optional Google login syncs it and enables a leaderboard (only 1-minute-plus runs at 95%+ accuracy count).
>
> Built with Next.js, self-hosted on a small Hetzner server. I'd love feedback, especially on the lessons for complete beginners.

### 2. Product Hunt
**Name:** FreeTyper
**Tagline (max 60 chars):** Free typing lessons that adapt to the keys you miss
**Description:**
> FreeTyper is a free touch-typing course in your browser. Smart lessons open one key at a time as you master them, practice text adapts to your weak keys after every round, and a 34-lesson course takes you from the home row to numbers and symbols. Also: speed tests from 15 seconds to 30 minutes, a keyboard finger guide, progress tracking, two typing games and mouse practice. No signup needed; optional login for sync and the leaderboard.
**First comment (maker):** short story of why you built it, what is different, and one honest limit (for example: QWERTY only for now).

### 3. AlternativeTo
**Category:** Typing tutor (not "typing test").
**Description (no links):**
> Free browser-based touch-typing course. Smart lessons unlock keys one at a time as you master them; adaptive practice puts your weaker keys into the next text; a 34-lesson course covers the home row through numbers and symbols. Includes a keyboard finger guide, progress tracking, speed tests, typing games and mouse practice. Works without an account; optional Google login syncs progress.
**Suggest as alternative to:** keybr, Monkeytype, TypingClub, Typing.com.

### 4. Reddit (r/typing; adjust per sub, only if its rules allow)
**Title:** I built a free typing tutor that opens keys one at a time — feedback welcome
**Text:**
> I've been working on FreeTyper (freetyper.com), a free typing tutor. It starts with one key and opens the next when you type the open ones well enough, and the practice text shifts toward the keys you miss. No signup.
>
> I'm mostly after feedback from people learning touch typing: is the pace of new keys right? Is anything confusing? Happy to answer questions about how it works.
Stay in the thread to answer. Don't cross-post the same text to several subs on the same day.

## Log
- 2026-11-29: plan made. Nothing posted yet.
- 2026-11-29 (Haiku agent, read-only in Chrome): **SaaSHub** page offers owners to "submit and verify your product" for free → add as step 4. **Indie Hackers** has an "ADD A PRODUCT" button with a free account → step 5. **GitHub awesome-touch-typing: closed, "not receiving contributions anymore"** → drop. **Hacker News: not logged in** (Ashiqur must create an account). **Product Hunt and AlternativeTo show a bot check to automated browsers** → Ashiqur opens and submits those himself (Claude must not pass bot checks).

- 2026-11-29: **AlternativeTo listing SUBMITTED by Ashiqur** (user MD-ASHIQUR-RAHMAN; name FreeTyper; tags typing-tutor, touch-typing; Free; Proprietary; Online; features: no registration, dark mode; icon from /icon-512.png; reviewer note that it is a full course, not only a test; no screenshot). Free queue, no date given. Check its status in a week; add a screenshot once listed.

- 2026-11-29: **SaaSHub SUBMITTED by Ashiqur himself** (their submit page asks AI agents to let the human submit, so Claude only gave the text; competitors keybr, Monkeytype, TypingClub, Typing.com; verify via contact@freetyper.com). Goes through their approval queue.

- 2026-11-29: **Indie Hackers product page PUBLISHED**: https://www.indiehackers.com/product/freetyper (filled by Claude, published on Ashiqur's "publish"; business model Free, started Jun 2026, no revenue, no Stripe, no location, no logo; main image is the old "Free Typing Speed Test" share image: swap for a lessons screenshot later).

- 2026-11-30: **Reddit account created by Ashiqur.** r/typing post (his real 46 WPM, 100 % accuracy result; asking for consistency tips) **removed by Reddit's filters**; modmail links all failed (new account limits). Plan: a week of link-free helpful comments, then modmail or one text-only repost around 2026-12-07.
- 2026-11-30 19:13: **Permanently banned from r/typing** (modmail: "your post violates this community's rules"; rule not named). No alt accounts there. Lesson: a brand-new account posting about its own site in a small sub gets banned; read the sub rules and build comment history first.

- Before 2026-12-01: **IgnLab, ListMe, Wares.gg SUBMITTED by Ashiqur** (dates and results not recorded; check status with AlternativeTo/SaaSHub around 2026-12-06).
- 2026-12-01: **Muse growth report reviewed** (`FreeTyper Growth Opportunities.html`, repo root, untracked). Claude spot-checked: its "good typing speed" and "data-entry" page ideas already exist as blog posts; traffic figures not checked (Friday analytics). Ashiqur's decisions:
  - YES: free launch queues (below), 2-minute and 10-minute test pages, per-language code test pages, later a 10-key (numpad, KPH) test.
  - NO: emailing or pitching listicle authors (Presspace, Agathox and the rest).
  - Skipped by Claude's advice: 10/15/30-second pages (thin near-copies), SaaSHub's 110-directory list (low quality), verifiable certificate for now (only logged-in server-saved runs could be truly verified).

## Free launch queues (from the Muse report, 2026-12-01; Ashiqur submits, never pay the skip-the-queue fee)
Same text for all, edit to fit each form's limits:
- **Name:** FreeTyper · **URL:** https://freetyper.com · **Pricing:** Free · **Category:** Education / Productivity
- **Tagline (60 chars):** Free typing lessons that adapt to the keys you miss
- **Short description:** A free touch-typing course in the browser. Smart lessons open one key at a time as you master them, practice text adapts to your weak keys, and a 34-lesson course runs from the home row to numbers and symbols. Also speed tests from 15 seconds to 30 minutes, a keyboard finger guide, progress tracking and typing games. No signup; optional Google login syncs progress.

| Site | Notes from the report (not checked by Claude) | Status |
|---|---|---|
| Uneed (uneed.best/submit-a-tool) | free queue 50+ days, so submit first; dofollow | [ ] |
| MicroLaunch (microlaunch.net) | free, month-long exposure; skip Pro | [ ] |
| Launching Next (launchingnext.com) | free reviewed listing, permanent; skip $99 fast review | [ ] |
| SideProjectors (sideprojectors.com) | free; nofollow | [ ] |
| TinyLaunch / Tiny Startups | weekly board, permanent listing; submit URL not verified, use the site's own link | [ ] |
| Startup Stash (startupstash.com/add-listing) | free, curated; skip premium | [ ] |
| Peerlist Launchpad (peerlist.io/launchpad) | weekly from Monday 00:00 UTC; needs a verified profile; a Monday before Christmas week | [ ] |
| DevHunt (devhunt.org) | developer tools only; wait until the code test pages are live | [ ] |

## Accounts Ashiqur must create (Claude cannot)
- [x] Hacker News: **AshiqurRahman**, created 2026-11-29
- [x] Product Hunt: logged in 2026-11-29, "Submit a product" page opens
- [x] AlternativeTo: MD-ASHIQUR-RAHMAN, email confirmed 2026-11-29
- [x] Reddit: created 2026-11-30 (new; posts filtered for now)
- [x] SaaSHub: used 2026-11-29 to submit FreeTyper (verify via contact@freetyper.com)
- [x] Indie Hackers: used 2026-11-29; product page live
