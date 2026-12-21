# Roadmap

## Impact partner reporting
- [x] Add read-only Impact action and daily/Sub ID reporting sync, protected tables, nine passing tests, deployed function and active daily 04:15 UTC schedule; all 222 project tests passed before final test-type fixes.
- [x] Verify Impact secrets and run the 120-day backfill: 1 unique pending action (ILS 200.25 sale / 10.01 payout), 31 daily rows and 29 clicks. Correct whole-second API dates and live report aliases. Sub ID report returns 18 undated rows, so no daily Sub ID rows are fabricated.

- [x] Improve only /deals for mobile Telegram joins; verify 390×844 top screenshot, sticky bar, all three CTA tracking events, FAQ and all 181 tests.
- [x] Confirm the newly published /deals version on the live domain: HTTP 200, new headline, fully visible CTA at 390×844, noindex and loaded WebP verified.

- [x] Render and inspect the specified 1080×1350 Telegram coupon ad with verified Heebo fonts; update and test both /deals badge states, publish and confirm live PNG returns 200 image/png.

- [x] Add crawlable personal WhatsApp cards at the requested positions and a dismissible floating button on six Herbalife posts; preserve article sources and shop links; verify all 134 tests, six prerendered pages, desktop/mobile, click page attribution and the authenticated admin WhatsApp counter. Not published.

- [x] Link the owner's Google Search Console connection for fullbody.co.il; verified owner access through the linked account.
- [x] Inspect the 11 requested blog URLs using the owner's selected https://fullbody.co.il/ property: all three Herbalife guides are indexed; whey-vs-plant-protein and gym-supplements-what-works are discovered but not indexed; best-creatine-iherb, pre-workout-guide, protein-bars-guide, magnesium-for-sleep, creatine-for-women and creatine-side-effects are unknown to Google. Google indexing requests require the owner's manual URL Inspection action; the API only reads indexed state. No indexing request was sent.

- [x] Add the verbatim creatine-side-effects guide, cover, explicit short affiliate link, two further-reading paragraphs and blog-only discovery; regenerate indexing files; all 122 tests, prerender FAQ/link checks and desktop/mobile verification passed. Not published.
- [ ] Submit creatine-side-effects, creatine-guide and does-creatine-cause-weight-gain to IndexNow: current scheduling guidance forbids hand-authored HTTP cron SQL; managed scheduling needs a separate authentication repair/change, so the requested vault-header pattern remains unavailable.

- [x] Update only the two approved comparison guides' SEO metadata and 2026-11-13 dates; regenerate guide data and verify preserved content, prerender and all 109 tests without publishing.
- [ ] Submit those two comparison URLs to IndexNow: the documented vault-header HTTP cron pattern is blocked by the current scheduling tools; managed scheduling requires an IndexNow authentication change outside this metadata-only task.

- [x] Add supplement link blocks on the homepage (12 links), seven real article destinations (3–4 each) and blog page 1 (15 guides); preserve article/commerce content; verify generated prerender HTML, desktop/mobile browser and all 92 tests. Not published.

- [x] Build the approved 40-recipe ebook from byte-identical supplied scripts and 41 generated photos; visually inspect all 47 pages, verify 17 unique link URIs and no failed images/overflow. Saved at the requested public/downloads path; not published or linked from pages.

- [x] Add one relevant guide-reading box to 17 approved traffic posts at their real source (15 DB, 2 code); preserve other text and verify prerender/browser. Skip the already-linked workout post and the omega post without relevant allowed targets.
- [x] Enforce Instagram daily 20:00 Israel publishing, pause generic queued posts without deleting (0 found), preserve four scheduled guide carousels, and assess Reels only.
- [x] Add Hebrew/English llms.txt with disclosure and 18 curated public links; verify text/plain (33 lines).
- [x] After publication, verify live llms.txt (200 text/plain) and three live reading boxes; submit the latest requested scope of 17 changed real post URLs plus llms.txt to IndexNow (18 accepted, HTTP 200, 2026-11-08 17:49 UTC; one-time job self-removed).

- [x] Update four existing guides and add three approved guides; verify exact sources, affiliate links, covers, indexing, sitemap, schemas, prerender and browser (69 tests passed; desktop/mobile verified).
- [x] Submit all seven changed/new guide URLs to IndexNow after this round is published (HTTP 200 confirmed).

- [x] Add four approved magnesium guides with retained markdown, dated metadata, covers, tracked affiliate/internal links, index/sitemap and prerender/browser verification.
- [x] Submit the four magnesium guide URLs to IndexNow after the user publishes (HTTP 200 confirmed).

- [x] Add four approved creatine guides from retained markdown; verify explicit affiliate links, FAQ/internal links, dated schemas, covers, indexing, sitemap and prerender/browser output.

- [x] Add the approved iHerb deeplinks and plain-text sections to all four guides and their generator; verify regenerated content, prerender HTML and browser links.

- [x] Create and visually verify three new practical Instagram carousels (p23–p25), with captions and four slides each
- [ ] Activate and schedule p23–p25 after the site is published and all image URLs are publicly reachable (currently saved as drafts; live images return 404)

- [x] Audit existing /blog/home-bodyweight-training content, metadata, verified internal links and overlap before proposing changes
- [x] Apply approved single-article SEO upgrade; preserve URL and other articles; verify content, metadata, FAQ schemas and internal link in browser
- [x] Verify published initial HTML serves the home-bodyweight-training article rather than the homepage (live article and reading box confirmed 2026-11-08).

- [x] Google Ads Misrepresentation cleanup across all public pages and content
- [x] Remove the local cart/checkout experience and route all purchasing to shop.fullbody.co.il
- [x] Standardize business identity, contact details, legal policies, and disclosures
- [x] Remove unsupported endorsements, testimonials, health claims, urgency, discounts, and guarantees
- [ ] Verify the cleaned public experience and prepare a page-by-page change report for Google
- [ ] Continue the Instagram flow: caption generator and carousel templates are compliant; 5 rendered posts still await public image hosting
- [x] Blog SEO stage 1: auto blog generation paused, 105-article index allowlist, duplicates merged, prerendered HTML, schema, author box, related articles
- [x] Blog SEO stage 2: content-first homepage, disclosures, selective products, three rewrites, protein calculator guide, private comparison draft, and Instagram queue audit

- [x] IndexNow: submit 4 protein guides + protein-powder-types-guide after user publishes

- [x] Add indexable /iherb-coupon page from site_promo (history rows, status note, prerender, sitemap, llms.txt, nav/footer/deal-box/guide links, tests) and publish.

- [x] Replace the lead popup with a non-blocking Telegram coupon card; 175 tests pass, mobile/desktop and frequency/exclusions verified, outbound popup attribution saved; admin exact 7/30-day counts added.
- [x] Publish the Telegram coupon popup; live mobile browser verified on fullbody.co.il/blog/creatine-guide, including dismissal and suppression of the Telegram sticky bar.

## Protein cookbook
- [x] Add approved data, fifteen food photographs and isolated noindex cookbook.
- [x] Store validated, deduplicated subscribers with explicit marketing consent and no public reads.
- [x] Verify all fifteen recipe views, scaling, print, list/favorites/search, consent-free live submission, duplicate/privacy rules and affiliate_click; 190 tests pass; mobile screenshots inspected; production HTTP 200 and rendered cookbook verified. QA rows removed.

## Protein dessert funnel
- [x] Add calorie card badges, isolated landing/thanks pages and shared consent-safe signup with UTM/source.
- [x] Verify email capability: no Lovable email domain; existing Resend key returns 401 from deployed probe. Do not send or promise delivery.
- [x] Render and inspect four requested static dessert creatives with local Heebo; exact RTL text and story safe areas verified.
- [x] All 204 tests pass; published and verified 390×844 live signup with source/UTMs and unchecked consent, thanks/unlock and all four PNG URLs (200 image/png). Screenshots inspected; own QA data removed.

- [ ] Enable cookbook delivery email after a working sender is supplied: current RESEND_API_KEY is rejected (401); verify fullbody.co.il sender and replace the key, or configure a Lovable email domain. No delivery claim is shown.

## Cookbook Telegram invitations
- [x] Add scoped thanks, no-promo, list and recipe CTAs; all 211 tests pass. Published and verified at 390×844: each CTA records one telegram_click with its source in exit_destination; screenshots inspected and own QA events removed.

## Sixteenth cookbook recipe
- [x] Add locked mug-brownie with AI photo, update all cookbook/funnel counts and dessert hero/tiles, render its approved static creative, test, publish and verify production.

## Cookbook consent checkbox
- [x] Replace the consent copy with the approved wording, present it in a soft brand-colored rounded box with a 20px checkbox and medium weight, keep it unchecked by default, and verify at 390x844 in production.

## Sender cookbook sync
- [x] Add consent-only Sender subscriber sync with group membership, a non-blocking signup-flow call and success timestamps; preserve all page design and copy.
- [x] Add protected backfill mode and ten focused tests, deploy the function, and verify authorization without running the backfill. All 236 project tests pass; browser signup fired one stubbed sync and reached thanks without errors, and its QA rows were removed.
- [x] Run the owner-approved existing-subscriber Sender sync after token setup: 11 consented rows synced, 0 failed, 0 remaining; no authentication errors. Support the saved lowercase secret name without changing page design or copy.

## Protein comparison guide video
- [x] Embed LbQKk4GqpYw only in best-protein-powder-iherb, retain the approved Markdown/generator source and VideoObject in prerender; all 240 tests passed. Published and verified live at 390×844: lazy 16:9 iframe before the unchanged six-row table, caption, VideoObject, five FAQs, six affiliate links and original dates.

## Cookbook consent records and mobile clearance
- [x] Store the current displayed COOKBOOK_CONSENT in the validation trigger; all 241 tests and typecheck pass. Published production at 390×844 verified: both dessert signup buttons and cookbook gate unobstructed by notice/badge; real unchecked-consent signup saved exact text, unlocked book and did not sync to Sender. Single QA subscriber removed and zero remaining confirmed.

## Herbalife purchase-intent guide
- [x] Add one price/flavor guide with dated verified shop prices, existing personal WhatsApp cards and secondary shop links; preserve other articles and shop.
- [x] All 246 tests passed; published and verified live at 390×844: price table, personal WhatsApp cards and crawlable indexed article HTML. Existing guide records unchanged.

## Telegram and Instagram revival
- [x] Queue seven Telegram posts for Dec 19–25 at 18:00 Israel: five coupon/shopping posts, one tip and one cookbook post; verified existing channel connection and active publisher schedule.
- [x] Render and visually verify three RTL Instagram carousels with retained captions/specs; save as drafts with target dates Dec 19, 21 and 24 at 20:00 Israel. All 248 tests pass.
- [ ] Activate Instagram drafts after valid Instagram credentials are supplied (current identity probe HTTP 401) and the new public/social/revival-2026-12-18 images are published/reachable. Bio/highlights must be updated in the Instagram app; no profile-edit access was used.
- [ ] Resume Telegram ads (daily budget approved: 20 ILS; owner names the ad account "Fullbody" under business nadavunger2011@gmail.com): waits on the owner sharing that ad account and the FullBody Page with the Meta connection — it currently exposes only the courses account. Reconnect prompt was declined once; no ad or budget was changed.
