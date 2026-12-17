# FreeTyper earnings plan (ad networks)

Decided 2026-11-29 by Ashiqur after Claude's analysis. Update this file when a step is done or a number changes.

## UPDATE 2026-11-29: Journey REJECTED the same day
Ashiqur applied (individual, legal name, Bangladesh). Journey's reason, from its publisher portal: **"Our minimum is 5,000 premium country sessions per month."** The 1,000 figure below came from a third-party guide and is WRONG for now; always read the network's own requirements page before applying. Our 30-day number is about 2,000 engaged tier-1 sessions (all sessions not read), so Journey is about 2-2.5x away and Raptive (about 1.7x away on views) is now the closer target.
**Plan now:** no ad network yet; each month read GA4 (30-day window: premium-country sessions, views, tier-1 share) and apply to whichever bar we reach first (Raptive 25K views with 50 % tier 1, or Journey 5,000 premium sessions); AdSense stays an optional fallback under the 11-08 rule. The Journey account exists (Payoneer, W-8BEN still to set if it reopens). Growth is the only lever.

## UPDATE 2026-12-03: outside suggestion checked against each network's OWN pages; plan kept, with one change of order
A chatbot (Google AI) suggested NitroPay, Playwire and Snigel and said we were "1,939 Tier-1 sessions" from Journey. **1,939 is 5,000 minus 3,061 (our total users), not tier-1 sessions;** our tier-1 count is about 2,000 engaged sessions, so Journey is about 2.5x away.

**What the networks' own pages say (opened 2026-12-03 with curl; text quoted or paraphrased from the page):**
| Network | Own page says | Us now | Verdict |
|---|---|---|---|
| NitroPay (nitropay.com/docs FAQ and sign-up form) | No published minimum. Reviews "traffic amount (sessions and pageviews), traffic location and the content"; form offers tiers from "Below 50K" monthly pageviews. Supports SPAs. 12-month term, 90 days' notice. Exclusive: no other programmatic ad script or ads.txt line. Net-7 pay via Trolley (ACH or SWIFT; SWIFT fee 10 USD); no Payoneer mentioned. 90-day test period advised. The "100K" figure is third-party only. | about 15K views | **Can apply now to see** (case by case); not a known pass |
| Playwire (playwire.com/faq) | 500,000 page views a month; footprint in US/UK/CA; invalid traffic under 7 %; at least 3 highly viewable ads per device; Net 60. | about 15K | 30x away. Not for now. |
| Snigel (snigel.com/faq) | 3 million page views a month outside its favoured genres (it names Technology, Video Gaming, Knowledge & Education among them; for those the page is less strict, number not found). 80/20 share is third-party only. | about 15K | 100x+ away. Not for now. |
| Raptive | 25K views, 50 % tier 1 (checked 11-29). "Hard for interactive tools" not found on any page. | about 15K, about 46 % | Target, unchanged. |
| Journey | 5,000 premium sessions a month (its rejection text). | about 2,000 | About 2.5x away. |

**My analysis:**
1. The chatbot's order is wrong for our size. Playwire and Snigel are 30x to 100x away, so they are not a plan, only a later destination.
2. **NitroPay is the one new idea worth testing**, because it states no hard minimum and reads the real traffic. Costs to weigh first: it is exclusive (the same site cannot also run AdSense or Journey), the 12-month term, 90 days' notice, and payout through Trolley with bank fees (we have not confirmed Bangladesh support).
3. **Order of tries:** (a) grow tier-1 traffic and sessions per user, which every network judges; (b) at the next monthly GA4 read, apply to Raptive or Journey if a bar is met; (c) if neither is met by about 2027-01-15 and views are 20K or more, ask NitroPay (free to apply, read their contract and Trolley fees first) rather than wait.
4. The biggest lever is not the network: it is more US/UK/CA/AU visitors and return visits (daily challenge and shareable result image, already planned in `freetyper.md` section 8). Also keep invalid traffic low (Singapore traffic with 16.5 % engagement) because Playwire sets 7 %, and every network claws back for bots.
5. No ads run on `/community` (set already).

## UPDATE 2026-12-03 (second chatbot list): Adnimation, Newor, RITS, Setupad checked; mostly not usable as written
- **Adnimation** own FAQ: "we only work with websites that generate substantial traffic" (the "no minimum" claim is false); a third-party page says 150K views, not verified. Offers viewable refresh ads.
- **Setupad** own FAQ: smart refresh when an ad has been viewable 30-40 seconds and the next bid is higher (not keystroke-based); payouts include Payoneer and Wise, minimum EUR 100; Managed Prebid needs full admin access to our Google Ad Manager. "Approves tools under 100K" not found.
- **Newor Media, RITS Ads:** own pages gave no requirements; RITS's page is about popunder, push and native ads (not wanted). Not checked further.
- **NitroPay "refreshes on keystrokes":** not on its FAQ. Ask before relying on it.
- **Do not copy the suggested application note.** Facts in it that do not match our records: "10m 26s" (GA4 shows about 19-20 minutes per user, a different metric), "over 50% tier 1" (ours is 43-48 %), "25,000 views" (we have about 15K), "200,000+ impressions" (invented). A false application risks rejection or a ban. Use real GA4 numbers only.
- **Refresh rule:** Google AdSense forbids refreshing ads without a user action; refresh is allowed only through Ad Manager/AdX with the inventory declared. Our product rule also stands: no ads in or over the typing area, so refresh while typing is a UX decision for Ashiqur, not a default.
- **Plan unchanged:** grow tier-1 visits and return visits; Raptive/Journey at the monthly read; NitroPay as the conditional ask around 2027-01-15.

## DECISION 2026-12-03 (Ashiqur: "apply both"): at the bar, apply to NitroPay AND Raptive, then choose on real terms
- **When:** only at 25K views a month (30-day GA4 window) or the 5K-session mark Ashiqur named. Nothing is applied before that. Journey only if it reaches 5,000 premium-country sessions first (total sessions do not count).
- **Why both:** an application puts no ads on the site and costs nothing. Our layout has no in-content or in-typing-area ads, so blog-style earnings per 1,000 views will not apply; nobody publishes rates, so only real answers can decide.
- **Before sending:** (1) use only real GA4 numbers (views, sessions, tier-1 share, engagement time as GA4 shows it); (2) re-read Raptive's own eligibility page (its help page would not load on 2026-12-03); (3) ask each in writing: ad layout allowed with no ads in or over the typing area, guaranteed or typical earnings per 1,000 views for a tool site, payout to Bangladesh and fees, contract length, notice period, exclusivity; read Raptive's RPM guarantee page.
- **Choosing:** sign with ONE only (NitroPay is exclusive; two ad systems on one site is not allowed). Compare terms and payouts; if equal, prefer the one with the shorter exit. NitroPay: 12-month term, 90 days' notice, Net-7, Trolley fees (SWIFT 10 USD).
- **Raptive's 50 % tier-1 rule is still the risk** (we are at 43-48 %); if under 50 % at the bar, apply to NitroPay only and keep growing tier-1 traffic.
- **After month one:** replace every assumed figure in this file with our real earnings per 1,000 views.

## Goal
**Ultimate target: Raptive.** Path: **Journey by Mediavine now → Raptive at 25K views a month with 50 % tier 1 → Playwire only if we pass 500K.** AdSense is a fallback only.

## Why
- **Ad refresh.** Visitors stay about 19 minutes, mostly on one page. Premium networks refresh an ad while it stays in view, so a long visit earns several impressions per box. AdSense allows no automatic refresh.
- **Many buyers.** Premium networks run many competing buyers (Google included) plus direct deals; AdSense is Google's buyers only.
- **US-heavy audience.** The US is about a third of users and 37 % of engaged sessions; Raptive's 50 % tier-1 rule fits.
- **Reachable.** Raptive needs about 1.7x our views; Playwire 30x+, Freestar 70x.
- Raptive and Playwire use the same pay model; neither publishes rates, so "similar pay" is not verified.

## Our numbers (GA4, 30 days Oct 30 to Nov 28, 2026)
- 3,061 users, 4,325 engaged sessions, about 14.7K page views (users x 4.81 views per user).
- Tier 1 (US, UK, Canada, Australia): at least 1,979 engaged sessions, about 46 %.
- India 21 % of users (low ad rates anywhere).
- Watch: Singapore 111 users at 17.7 % engagement and UAE traffic look like bots. Invalid traffic can cost an account.

## Network requirements (checked 2026-11-29 by web search; confirm on each sign-up page)
| Network | Requirement | Us | Status |
|---|---|---|---|
| Journey by Mediavine | 1,000 tier-1 sessions in 30 days (since 2026-01-15), original and regularly updated content; non-WordPress by script; reportedly no Google MCM step | ~2,000 | **Apply now** |
| Raptive | 25K views a month; 50 % tier 1 (US, UK, CA, NZ, AU) under 100K | 14.7K, ~46 % | **Target** |
| Monumetric Propel | 10K views, $99 fee, at least 6 ads | met | Skip (6 ads breaks our ad rules) |
| NitroPay | about 100K views, smaller sites case by case | — | Later |
| Ezoic | 250K since 2026-02-19 (Incubator: 20 sites a month) | — | No |
| Setupad | 100K visitors | — | No |
| Playwire | 500K views (RAMP self-service 100K) | — | Only past 500K |
| Publift | 500K views or $2,000 a month | — | No |
| Freestar | 1M views and 6 months of data | — | No |
| Publisher Collective (ex Snigel) | about $50 a day in ad revenue | — | No |
| AdSense | no minimum; quality review | rejected twice ("Low value content") | Fallback |

## AdSense vs premium
| | AdSense | Journey | Raptive |
|---|---|---|---|
| Entry | quality review (failed twice) | 1,000 tier-1 sessions | 25K views, 50 % tier 1 |
| Buyers | Google only | many, Google included | many plus direct deals |
| Ad refresh | not allowed | yes | yes |
| Layout control | full | shared | shared |
| Exclusive | no | likely | yes |
| Payout to Bangladesh | works (bank) | check | check |

## Example earnings (ASSUMED rates, not verified; rebuild from Journey's first month)
Earnings = views / 1,000 x RPM (paid to us per 1,000 views). Assumed RPM: AdSense $1-3, Journey $5-12, NitroPay $6-15, Raptive $10-25, Playwire $10-25.

| Views a month | AdSense | Journey | NitroPay | Raptive | Playwire |
|---|---|---|---|---|---|
| 14.7K (now) | $15-44 | $74-176 | — | — | — |
| 25K | $25-75 | $125-300 | — | $250-625 | — |
| 100K | $100-300 | $500-1,200 | $600-1,500 | $1,000-2,500 | — |
| 500K | $500-1,500 | $2,500-6,000 | $3,000-7,500 | $5,000-12,500 | $5,000-12,500 |

Lower in practice: few ads per page by our rules, India share, ad blockers, invalid traffic. Higher: long visits (refresh), December. Traffic moves the number far more than the choice of network.

## Journey pre-checks (read 2026-11-29 in Journey's help center and community, journeymv.zendesk.com)
- **Payout: OK with Payoneer.** Journey pays through Tipalti. Journey support (Pakistan thread, about 2024): Payoneer/Wise pays in USD, **minimum payout $100**; a local bank transfer pays in local currency with a **2 % conversion fee, minimum $200**. Trap reported by a Chinese user (unresolved, sent to payments@journeymv.com): typing Payoneer's US address into Tipalti triggers the US W-9 tax form. **Keep the real Bangladesh address and fill the non-US tax form (W-8BEN);** if Tipalti then offers no Payoneer route, use a wire to a Bangladesh bank or ask payments@journeymv.com.
- **Ad control: OK.** One HTML element turns ad types off, e.g. `<div id="ad-management-config-settings" data-blocklist-adhesion-mobile="1" data-blocklist-content-mobile="1"></div>`; also blocks tablet and desktop adhesion and the sticky sidebar, and all ads on a page. Whether it can be set once for the whole site (we would put it in the layout or per tool page) is not confirmed: test after approval.
- **Next.js / single-page site: works with help.** A React single-page site saw only the bottom sticky banner at first; Journey support "made a few adjustments" to the site's markup and in-content ads appeared. Journey places ads by reading page markup, not by fixed boxes we choose, so check every tool page after launch (no ad in or over the typing area) and after client-side navigation between pages.
- **Exclusive:** all other programmatic ad code must go before launch, including **AdSense (`adsbygoogle` in the root head) and its `ads.txt` line**. Affiliate links, sponsorships and our own house promos stay allowed. Do this only after approval.
- **Contract length and notice period: not found in the help pages** (Mediavine's main service is reported as 90 days, then month to month with 30 days' notice; Journey's own terms are shown at sign-up: read them before accepting).
- **Onboarding does the ad plumbing (2026-11-29, Journey help and blog via search):** after approval, Journey checks the ad script, `ads.txt` and the privacy policy; its script adds the required ad wording to the privacy page itself (the privacy URL is set in Journey settings; a wrong path gave "Privacy policy not found" errors in the forum), and every Journey site gets a free consent tool (CMP) for GDPR and CCPA. So we do not build a consent banner.
- **Site readiness for the application (checked 2026-11-29):** nothing blocks applying. Privacy page already says ads may be shown and names advertising cookies (`src/app/privacy/page.tsx`, AdSense wording, rewritten for Journey after approval); About, Contact, Terms, author and dates exist. The weak signal is "regularly updated content": no new blog post since 2026-10-30.
- Support is self-serve (community forum, help docs); they say they usually cannot help with RPM or ads.txt questions.

## Steps
1. **[A] Before applying to Journey:** check its payout methods for Bangladesh (PayPal is limited; Payoneer works elsewhere); which ad types can be switched off (no ads in or over the typing area, no mobile sticky or anchor ad; ad plan in `freetyper.md` §7); its consent tool for EU and UK.
2. **[A+C] Before any ads go live:** legal read or fix of the delete-account archive (GDPR/CCPA); privacy page names the ad network; turn off AdSense Auto ads on tool pages if the AdSense script stays.
3. **[A] Apply to Journey** (journeymv.com).
4. **[C] After one month on Journey:** read our real RPM, rebuild the example table above, decide whether to stay until Raptive.
5. **[A+C] Grow to the Raptive bar:** one sourced post a week, get the remaining pages indexed, honest backlinks, more return visits. At recent growth (about 20-25 % a month) 25K views is roughly February-March 2027 (a projection, not a promise).
6. **[A] Apply to Raptive** when the 30-day GA4 window shows 25K+ views and 50 %+ tier 1. Leaving Journey: check its contract terms first.
7. Reconsider Playwire only past 500K views.

## Sources (opened via search 2026-11-29)
- Mediavine approval: https://help.mediavine.com/what-does-it-take-to-get-approved-by-mediavine
- Journey requirements: https://www.mediavine.com/?p=19304 · rejection reasons: https://journeymv.zendesk.com/hc/en-us/articles/23362046255003-Why-was-my-site-rejected
- Raptive eligibility: https://help.raptive.com/hc/en-us/articles/360032840891-How-do-I-apply-to-Raptive · SEJ on the 25K change: https://www.searchenginejournal.com/raptive-drops-traffic-requirement-by-75-to-25000-views/558780/
- Ezoic: https://support.ezoic.com/kb/article/getting-started-ezoics-requirements · NitroPay: https://nitropay.com/docs · Monumetric: https://www.monumetric.com/propel-payment/
- Playwire: https://www.playwire.com/qualification-criteria · Freestar: https://freestar.com/publisher-quality-requirements/ · Publift: https://www.publift.com/publift-requirements · Snigel: https://snigel.com/faq

## UPDATE 2026-12-17: NitroPay official pages read (fetch agent; nitropay.com, /docs, /faq, /publishers, /terms, /privacy, special-ad-formats, ad-layout-best-practices, ads.txt, creating-an-ad-placement, us-privacy-law)
- **Eligibility:** no published minimum; manual review of "traffic amount (sessions and pageviews), traffic location... and the content"; form buckets start at "Below 50K"; Bangladesh is in the country list; GA4 access "can assist" approval; approval takes about 5 to 7 business days to go live; asks for a Google Ad Manager network code (Google MCM) at onboarding.
- **Not published:** revenue share, RPM, and the Advertising Representative Agreement (the real contract). Read it before signing.
- **Terms:** 12-month initial term, auto-renews yearly, exit with 90 days' written notice; exclusive (any ads.txt line or script that interacts with theirs breaches it; direct-sold ads and referral links are allowed); 90-day test period recommended, first month spent optimising.
- **Pay:** net-7; no minimum beyond covering the fee; Trolley ACH or SWIFT; SWIFT 10 USD, USD-to-USD SWIFT 25 USD; Bangladesh payout not stated.
- **Layout:** self-serve placements, no minimum ad count found; anchor (sticky, blocks interaction in its own strip), article, rails; "stay away from elements that users interact with regularly" (recommendation); refresh "at a reasonable pace" (no interval given).
- **Consent:** IAB TCF participant (CMP 242); publisher must obtain lawful basis for EU/UK; CCPA link tag needed; privacy policy must be updated.
- **Recommendation (Claude, 2026-12-17, a suggestion, not decided by Ashiqur):** apply to NitroPay now as an inquiry only (free, no ads go live, about 5 to 7 business days); do not sign before reading the Advertising Representative Agreement. Signing blocks Raptive and Journey (exclusive, 12-month term, 90 days' notice). Ask in writing: revenue share, typical earnings per 1,000 views for a tool site, Bangladesh payout and fees, refresh interval, no ads over the typing area, shorter notice. Not submitted: the form takes personal and site details, so it needs Ashiqur's yes. This is one month earlier than the 12-03 plan (ask around 2027-01-15).
- **NitroPay application SUBMITTED 2026-12-17 (by Claude in Chrome, on Ashiqur's yes).** Page showed "Quest received"; expect contact in about 5 to 7 business days at `arshawon.me@gmail.com` (the AdSense Google account; use it for the Ad Manager invitation, no second Google account). Fields: Publisher, Md. Ashiqur Rahman, FreeTyper, https://freetyper.com, Below 50K, no current partner, GAM code blank; "how did you hear" holds a short site summary (19K views, 3.9K users, about 21 min engagement; event count left out because it is inflated). Country dropdown was set to Bangladesh in code but was not visible on screen. **Do not accept the Ad Manager invitation or sign anything before reading the Advertising Representative Agreement. Send the seven questions to publisher-support@nitropay.com. Ask whether the dashboard login can use ashiqurrahmanshawon@gmail.com.** **Ashiqur confirmed 12-17: `arshawon.me@gmail.com` has no Ad Manager account.** Per NitroPay's MCM page, they then send an Ad Manager invitation to that email (do not create one first); Google approval, ID check and a posted PIN can take "a couple of weeks". Ask them whether the twice-rejected AdSense account is accepted and whether the PIN can reach Bangladesh.

## IF NITROPAY APPROVES: step plan (2026-12-17; order from NitroPay's own pages, timings are theirs or Google's)
1. **Read their reply** (to `arshawon.me@gmail.com`). Tell them there is no Ad Manager account; they send the invitation. Do not accept anything yet. Ask the seven questions (revenue share, typical earnings per 1,000 views for a tool site, Bangladesh payout and fees, refresh interval, no ads in or over the typing area, shorter notice, Advertising Representative Agreement), plus: does a twice-rejected AdSense account work, and can the Google postal PIN reach Bangladesh.
2. **Read the contract (Ashiqur with Claude).** Check revenue share, 12-month auto-renewing term, 90 days' notice, exclusivity, payout fees. If terms are bad or unclear, stop; no loss; back to the Raptive/Journey bar.
3. **Accept the Google invitation (Ashiqur).** Google ID check and posted PIN can take "a couple of weeks". Slowest step; nothing live yet.
4. **Site changes (Claude, demo first, on a branch, own push on Ashiqur's plain yes, one push a week):** remove the AdSense script (`src/app/layout.tsx` head) and the `public/ads.txt` AdSense line; add NitroPay's script as a plain external tag in the head (not bundled, not self-hosted, not proxied); ad slots outside the typing area; tear down and rebuild ad divs on every route change (single-page app); consent link for EU/UK and the CCPA "Do Not Sell" tag; GA4 custom consent entry in Nitro's dashboard; rewrite the privacy page to name NitroPay. Test the built site first.
5. **Go live and watch:** about 5 to 7 business days to enough SSP coverage; 90-day test advised, first month is tuning. Record real earnings per 1,000 views and replace assumed figures in this file.
6. **Get paid:** net-7 via Trolley; SWIFT 10 USD; Bangladesh unconfirmed.
- **Watch:** Singapore and UAE traffic quality; layout rules near the typing area; Raptive and Journey are blocked for at least 90 days after notice (exclusive).
- **How we will know about the decision:** email to `arshawon.me@gmail.com` (check spam and promotions); expected about 12-26 to 12-30; if nothing by about 12-31, email publisher-support@nitropay.com (24-hour response on business days). Rejection notification method is not published.
- **AdSense code stays until approval and a signed contract** (it is the fallback).

## NITROPAY REJECTED 2026-12-17 (same day as the application)
- **Email** from `nitro@overwolf.com` to `arshawon.me@gmail.com`, subject "Nitro - Application Submission", 9:33 PM: "Thanks for submitting an application to Nitro. Unfortunately your site does not meet our requirements for onboarding at this time. Please let us know if you have any questions." **No reason, no number given.** The "IF NITROPAY APPROVES" plan above is void for now.
- **What it tells us:** NitroPay publishes no minimum, but the form bucket "Below 50K" and about 19K views a month were not enough. Likely traffic volume (a guess; they gave no reason). Nothing was signed, so Raptive and Journey are not blocked. No ads changed; AdSense script and `ads.txt` stay as they were.
- **Optional:** reply to Nitro and ask what the requirement is (free, may get a number). Do not reapply before traffic is clearly higher (suggestion: 50K monthly views or more).
- **Plan again:** back to the 11-29 plan: grow to Raptive's 25K views (50 % tier 1) or Journey's 5,000 premium-country sessions, whichever bar comes first; read GA4 on the monthly 30-day window; one sourced post a week; keep the "regularly updated content" signal alive.
