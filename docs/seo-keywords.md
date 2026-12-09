# Keyword map for the test-length pages

Made 2026-12-02. **Real data** is from Bing Webmaster Tools, Search Performance, Keywords tab, window 12 Oct to 29 Nov 2026 (705 of our queries read; they add up to about 85K of the 156K impressions, so the list is a large sample, not all of it). Google Search Console has almost no non-brand queries yet. Anything marked **inference** is not measured: no free source gave volume for these (the Muse report says the same).

## What Bing shows today (our own queries)

| Group | Queries | Impressions | Clicks | Note |
|---|---|---|---|---|
| 5 minute forms | 42 | 12,381 | 104 | "typing test 5 minutes" 5,800 impressions, 40 clicks, average position 8.6 |
| 3 minute forms | 10 | 641 | 5 | "typing test 3 minutes" 250, "3 minute typing test free" 239 |
| 1 minute forms | 0 | 0 | 0 | no impressions for our 1 minute page in this sample |
| 2 and 10 minute forms | 0 | 0 | 0 | pages are new (2026-12-02) |
| General test terms | 43 | 2,277 | | "typing speed test free" 617, "free typing test" 318, "free typing test online" 247, "free typing speed test" 236 |
| WPM terms | 55 | 2,664 | | "typing speed test wpm" 504, "free typing test wpm" 108 |

**Word-order and spelling variants of one intent** (5 minutes): "typing test 5 minutes", "5minute typing test", "typing test online free 5 minutes", "typing test free online 5 minutes", "typing test 5 minutes free", "free typing test 5 minutes", "typing speed test 5 minutes", "5 minute typing speed test", "typing test 5 minutes online", "typing test speed 5 minutes", "5 minutes typing test", "english typing test 5 minutes", "free online typing test 5 minutes", "typing test 5 minutes wpm". 3 minutes: "typing test 3 minutes", "3 minute typing test free", "3 minute typing test", "3 minutes typing test", "free typing test 3 minutes", "3 minute timed typing test", "typing test for 3 minutes", "typing speed test 3 minutes".

**Pattern to reuse for any length N (inference from the 3 and 5 minute data):** "typing test N minutes", "N minute typing test free", "free typing test N minutes", "typing test N minutes online", "N minute typing speed test", "N minute timed typing test", "typing test for N minutes", "N min typing test", and the short-tail "typing test", "typing speed test", "free typing test", "typing test online", "typing speed test WPM". Seconds forms for the 1 minute page: "60 second typing test", "typing test 60 seconds".

## Rules we follow (so the copy stays genuine)

- Put the words people search into the title, description, H1 or intro, an H2, a FAQ question and the body, **once or twice each, in sentences that read naturally**. No lists of keywords, no repeating a phrase to hit a count.
- Short-tail terms ("typing test", "typing speed test", "WPM", "free", "online") belong on every page in different sentences; long-tail forms (the word-order variants above) go in headings, FAQ questions and the description.
- Every page has its own outline and its own examples; a sentence comparison across the five pages must show no shared sentences except the Sources and method footer.
- Do not claim ranking, volume or "best". The CTR on "typing test 5 minutes" is 0.69% at position 8.6: the job of the title and description is to earn the click at that position.

## Per page

| Page | Primary | Long-tail forms worked in | Status |
|---|---|---|---|
| `/1-minute-typing-test` | 1 minute typing test | free 1 minute typing test online, 60 second typing test, typing test 1 minute, typing speed test 1 minute, 1 minute timed typing test (inference) | rewritten 2026-12-02 |
| `/2-minute-typing-test` | 2 minute typing test | typing test 2 minutes, free 2 minute typing test, 2 minute typing speed test (inference) | built 2026-12-02 |
| `/3-minute-typing-test` | 3 minute typing test | typing test 3 minutes, 3 minute typing test free, 3 minute timed typing test, typing test for 3 minutes (measured) | rewritten 2026-12-02 |
| `/5-minute-typing-test` | 5 minute typing test | typing test 5 minutes, typing test online free 5 minutes, 5minute typing test, 5 minute typing speed test, english typing test 5 minutes (measured) | rewritten 2026-12-02 |
| `/10-minute-typing-test` | 10 minute typing test | typing test 10 minutes, free 10 minute typing test, 10 min typing test (inference) | built 2026-12-02 |

## To check later

- 2026-12-09 or later: read Bing Keywords again for each length and add measured forms; read Search Console once Google crawls the pages (Google had not crawled the 1, 3 and 5 minute pages on 2026-11-27).
- The home page (`/`) carries the short-tail "typing speed test free", "free typing test", "typing speed test wpm": do not move those terms onto the length pages as their only home.

## Autocomplete expansion (2026-12-02): more phrasings people really type

Collected with Google Suggest and Bing autosuggest (public endpoints), 15 seed phrases times a to z: 1,694 suggestions, 1,463 after removing languages and exam names we cannot serve (Bangla, Hindi, SSC, IBPS, railway, government jobs and similar; the test is English only). Full list: `docs/seo-keyword-suggestions-2026-12-02.txt`. A suggestion shows that people type a phrase, **not how often**.

**Modifiers that recur most (counts across the kept suggestions):** online 364, speed 312, free 279, english 149, paragraph 72, game 53, practice 38, wpm 32, certificate 29, words 27, live 22, app 20, official 13, numbers 12. Also: timer, no punctuation, for beginners, for adults, easy, advanced, average, results, record, "N words".

**Worked into the pages (only where we can say it truthfully):** online, free, speed, WPM, English, paragraph (the test text is a running paragraph of sentences), timer (starts on the first key), for beginners and adults, average score, certificate (a keepsake picture, not official), and word-count questions ("is 200 or 300 words enough in 10 minutes" is answered with the arithmetic: words = net WPM x minutes).

**Deliberately not targeted:** other languages, exam and government-job tests (SSC, IBPS, army clerk), "official" tests, "download", "game", "no backspace" (there is no such mode; the Backspace rule is explained on each page), "10 key" and "10 finger" (the number row page says it is not a 10-key test).

## Opportunities found (not built yet)

1. **A hub page for "typing test by length"** (suggestions like "1 to 5 minute typing test", "typing test 1 minute 5 minutes", "2 minute typing test 5 minutes", "3 minute typing test 5 minutes"): people want to choose a length. One page that compares 15 s, 30 s, 1, 2, 3, 5, 10, 15 and 30 minutes and links each. Needs his OK.
2. **Our biggest Bing demand is lessons and practice, not tests:** "typing lessons" 21,300 impressions at position 5.9 (CTR 1.3%), "free typing lessons" 4,500, "free typing practice" 3,900 (position 7.8), "free typing practice for beginners" 2,500, "typing lessons free" 2,300, "learn typing free" 1,600, "typing for beginners" 1,400, "typing tutor free". Titles and descriptions of `/typing-lessons` and `/typing-practice` are the cheapest win (same method: real phrasings, own content).
3. **Click-through:** "typing test 5 minutes" has 5,800 impressions and a 0.69% CTR at position 8.6; the rewritten title and description aim at that.
4. **Seconds forms:** "60 second typing test" is covered on the 1 minute page; 15 and 30 second pages were skipped (advice: thin near-copies) until 2026-12-09, when Ashiqur chose to build them; each got its own content (what one character is worth, sprint vs everyday speed, accuracy weight, certificate from 30 s, no leaderboard under 1 minute). Titles: "15 Second Typing Test — Free Quick WPM Sprint" and "30 Second Typing Test — Free Quick Typing Speed Test". No measured search volume for these phrases was found; judge them by Bing impressions from about two weeks after the push.

## Other pages, SEO pass 2026-12-02 (additive: no main keyword removed)

Method: for each page, list the real queries that bring impressions (Bing, 12 Oct to 29 Nov), check which of them the page does not yet contain (title, description, headings, FAQ, body), then **add** the missing phrases inside real sentences, a new section and FAQ items, and shorten descriptions to 160 characters or fewer, keeping the existing leading keywords. Only titles, descriptions, dates and header comments changed; no body text was removed (checked with `git diff`).

| Page | Main terms kept | Real phrases that were missing and are now in the copy | Title / description change |
|---|---|---|---|
| `/typing-lessons` | free typing lessons, typing lessons for beginners, free online typing lessons, beginners and adults | typing lessons free, learn typing free, typing for beginners, typing tutor, free typing tutor, typing tutorial, typing class, free typing classes, learn touch typing free, learn to type free, free typing lessons online, typing lessons for adults, typing training | "34 Lessons" moved from the title to the description; "Learn to Type Free" added |
| `/typing-practice` | free typing practice, online, quotes, code, weak-key drills | free typing practice for beginners, typing practice free, free online typing practice, typing practice for beginners free, typing exercises, typing practice paragraph | description cut from 188 to 157 characters |
| `/mouse-practice` | mouse practice trainer, click, scroll and aim drills, free | mouse practice games, mouse practice for beginners, mouse exercises, games to learn how to use a mouse | "Non-Stop" left the title (still in the H1 and description) |
| `/keyboard-guide` | keyboard finger chart, which finger types which key | finger placement on the keyboard, keyboard finger placement chart, typing finger chart, home row keys, touch typing finger positions, correct finger position on the keyboard | description cut from 178 to 149 characters |
| `/` (home) | free typing speed test, WPM, accuracy | none added (the short-tail terms stay on the home page) | description cut from 212 to 154 characters |

Not touched this round: number row, daily challenge, progress, games, mouse lessons (their titles already carry the main terms and descriptions are under 160). Keyboard guide terms are standard phrasings (inference), not measured on our site.

**Watch (read again on 2026-12-09 or later):** Bing impressions, clicks and position for "typing lessons", "free typing lessons", "free typing practice", "mouse practice". If a main phrase drops more than a few positions after the change, restore the old title from git (`git log -p src/data/tools/typing-lessons-content.ts`). Title changes are the only edit that can move an existing ranking; the lessons title keeps "Free Typing Lessons for Beginners & Adults" as its opening words for that reason.

## Coding typing test page (built 2026-12-02)

One page, `/coding-typing-test`, opens the speed test on its Code text type with the language row (Any, JavaScript, TypeScript, Python, Java, Kotlin, C++, C#, Go, Rust, Swift, PHP, Ruby, SQL, CSS, HTML; the ten after the first five were added 2026-12-02, same day, because Java, C++ and C# were the most asked for and Kotlin, Swift and Ruby followed); decided with Ashiqur instead of one page per language (thin pages for SQL and CSS, whose autocomplete demand is tiny: 1 to 2 suggestions). Real autocomplete used (Google and Bing, 2026-12-02): "python typing test" 10 suggestions (python typing speed test, python coding typing test, online python typing test, python typing practice test), "html typing test" 6 (html code typing test, html typing speed test), "javascript typing test" 3, "css typing test" 2, "sql typing test" 1, "coding typing test" 10 (coding typing test 5 minutes, free, online, practice), "code typing test" 10, "programming typing test" 9, "typing test for programmers" 1. Language sections use the exact forms (a Python typing test, a JavaScript typing test, HTML, CSS and SQL typing test). Java, C++, C#, TypeScript, Go, Rust, PHP, Kotlin, Swift and Ruby are served from 2026-12-02 (sections on the page use the forms 'a Java typing test', 'C++ typing test', and so on; their autocomplete counts were not read). Not served and said so: R, Dart, Scala, Bash and others. Bing shows no coding queries for our site yet (2 stray impressions), so this is a bet, not a measured opportunity; read Bing for these phrases on 2026-12-09 or later. A split into per-language pages is the fallback if "python typing test" gets impressions.
