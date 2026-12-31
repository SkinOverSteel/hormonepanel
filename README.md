# hormonepanel

A high-trust, evidence-graded educational companion for understanding hormone panels. It explains what markers mean, when a panel is useful
versus marketing, how collection and timing change results, and compares popular options honestly.
It sells nothing of its own, discloses every referral fee, and ranks nothing by who pays.

See [panel history and atlas maintenance](docs/panel-history.md) for price observations, availability checks and comparison testing.

## Launch review

See the [publication audit and migration checklist](docs/publication.md). From a clean checkout with full history, run `pnpm build && pnpm legacy:build && pnpm readiness`. The local `readiness.json` separates draft quality from release blockers. For publication use `pnpm release:build` in a separate fresh checkout. Only a validated build can produce the manifest required by the optional production server.

See the [verification notes and production runbook](docs/launch.md).

Use Node 24 and the pnpm version pinned in package.json. Run `pnpm install --frozen-lockfile` on a fresh checkout.

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the Next.js 16 App Router development server |
| `pnpm build` | Check MDX, generate static pages, and remove framework scripts from the HTML in `out/` |
| `pnpm clinical:fingerprint content/tests/total-t.mdx` | Print the current clinical input digest. This cannot grant approval. |
| `pnpm rehearse` | Check staged and rollback routing over loopback after building both sites |
| `pnpm release:build` | Build and check a fresh release candidate without deploying it |
| `pnpm release:verify` | Verify both exports against the trusted manifest digest and rerun publication checks |
| `pnpm preview` | Serve the finished static export locally |
| `pnpm lint`, `pnpm typecheck`, `pnpm test` | Run ESLint, strict TypeScript and Vitest across both apps |
| `pnpm test:browser` | Check both exports with Playwright after `pnpm legacy:build` and `pnpm build`. Install Chromium with `pnpm exec playwright install chromium` if needed. |
| `pnpm legacy:dev`, `pnpm legacy:build` | Run or prerender the existing Vite site to `dist/` |

The new homepage, ten guides, 35 catalog pages, four comparison pages, quiz, cost page, genetic report guide and four editorial policy pages are noindex review drafts. Vercel and Netlify still target the existing site in `dist/`. Links to routes awaiting migration point to the live domain through `lib/paths.ts`.

### Release checks

Run `pnpm build` to create the 57-page review export. Then run `pnpm preview` and `pnpm lighthouse` in separate terminals. The audit uses Chromium and checks ten mobile routes by default. Set CHROME_PATH when Chromium is outside the usual locations. Pass specific local paths to the audit command to narrow or expand coverage. Machine-readable reports land in `lighthouse-results/`. An accessibility or performance score under 95, SEO below 100, LCP of 1,800 milliseconds or more, or CLS of 0.05 or more fails the command. The intentional noindex directive fails the SEO check on drafts.

Run `pnpm lighthouse --mobile-pr` against the preview to reproduce the pull request benchmark. It runs three simulated mobile audits each for the homepage and cost page. For each route, median performance must exceed 95, median LCP must stay under 1,800 ms and median CLS must stay below 0.05. All runs must score at least 95 for accessibility. The benchmark reports draft crawlability failures separately. Use the full `pnpm lighthouse` release check for SEO clearance.

A manual run of the CI workflow applies both release gates and saves Lighthouse artifacts.

The export checks canonical URLs, decisions and clinical credits before generating the social cards, robots.txt, sitemap.xml and llms.txt. Only indexable routes appear in the latter two files. Keep the full launch blocked until both the Lighthouse and publication checks pass. The local server generates Content Security Policy hashes for the exported inline styles. The legacy hosting rules target a different build.

### Conversion counters

The preview server accepts same-origin events at `/api/events`. Only the event name and a session-start flag are allowed. It increments daily SQLite counters. A rolling timestamp in browser storage starts another session after 30 minutes without activity. If storage is unavailable each page view counts as a session. The client skips tracking when Do Not Track or Global Privacy Control is set. No page address, search query, quote, quiz response or email goes in the analytics payload.

Set HP_METRICS_DB to an absolute private file path outside the checkout for both `pnpm preview` and `pnpm metrics`. Use a separate file from HP_EMAIL_DB. Without a path, counters disappear at shutdown. The report divides outbound offer clicks and accepted gate submissions by the recorded sessions and scales to 1,000 sessions. Submissions include repeat visits with a previously used address. When HP_EMAIL_DB is also provided, the report includes distinct captured addresses per 1,000 sessions. Keep the two databases on the same reporting window. This aggregate can include addresses from visitors who declined analytics. Connect both endpoints at the serving origin before collecting production traffic.

### Compare and match

The comparison hub at `/compare` links to three editorial pairs in `data/comparisons.ts`. Their MDX supplies a verdict for each side. The build checks the combined marker inventory and both seller dates. Each table links to both panel pages and original seller listings.

Run `pnpm build` and then `pnpm preview` on Node 24 for the full quiz, including the email endpoint. Select estradiol, prolactin, lab collection, confirmed fees and CA. Submit a synthetic address such as reader@example.com. The expected result is `/panels/labcorp-pcos`. Changing CA to HI excludes the remaining lab bundles with complete prices. No match means no email prompt.

The five questions filter the in-stock bundles on the device. Out-of-stock listings stay off the match list. Fewer extra markers rank first, followed by verified totals and then catalog order. Travel for a blood draw requires opting in on the state question. A purchase exclusion always removes the listing. The quiz matches the requested items and cannot assess medical eligibility. The result is an ordinary panel URL with no answers, email or tracking parameters. Each panel retains its existing publication gate.

The loopback review server accepts only a same-origin JSON POST to `/api/quiz-email` with a single email field. It validates and deduplicates addresses in SQLite, acknowledges success with HTTP 204 and sends no email. By default, access records disappear at shutdown. For persistent local tests, set `HP_EMAIL_DB` to an absolute private database path outside the checkout. Keep real addresses out of review sessions. The static export and Next development server alone cannot collect addresses. Before launch, configure a durable same-origin endpoint with approved retention, deletion, access controls and rate limits. The access gate grants no marketing permission.

### Test, panel and cost directories

The static export includes 22 marker guides under `/tests`, ten multi-marker bundles under `/panels`, both directories and `/cost`. Five single-marker listings cover total testosterone, fasting glucose and AMH. A panel inventory counts only measurements mapped to the directory. The seller may include additional tests.

Edit the MDX files in `content/tests`, `content/panels` and `content/cost`. The index file in each folder supplies its landing page. `lib/catalog.ts` checks that each panel matches its listing, and each test links to a seller listing that includes the marker. A draft with no matching offer has stage `unmatched`, a null offer and verification date, and a worksheet CTA.

The cost decision block lets readers select a listing or add a custom price and mandatory fees. `lib/money.ts` adds cents for the static HTML and calculator. Leaving a required fee blank keeps the total unknown. The comparison table and all listing links work without JavaScript. Run `pnpm build:cta` to regenerate the calculator script after changing it during development.

### Understand migration

The Next.js homepage, search and ten static guide routes read `content/understand/*.mdx`. The existing Vite site still reads `src/data/articles.ts`. Playwright compares the rendered MDX with those original records, including block order, exact text, list items, heading IDs, evidence grades, callout tones and citation placement. The FAQ answers reuse original passages. Inline partner names come from `data/providers.ts`.

| Guide stage | Review behavior |
| --- | --- |
| `seed` | A draft with a validated three-row decision, a catalog offer and a dated CTA. |
| `published` | The full publication schema applies, including a registered clinical reviewer, a Git review record and cited marker ranges. |

All ten guides have decisions. The optional planning note appears after the original article body. The build checks a minimum of 250 editorial words, excluding shared controls and repeated guide FAQ answers.

Run `pnpm lint:content` to validate the review build. Run `pnpm lint:publish` to check publication readiness. The latter deliberately rejects every guide or catalog page still marked as a draft. The review build does not publish any pages.

### Static rendering

The shared layout and Tailwind tokens live in `app/`. The clinical template in `components/ClinicalPage.tsx` renders the decision, offer, MDX, intervals, FAQ, review credit and related links. JSON-LD uses the same records. Measure browser requests against the final export. The Next CLI reports framework bundle sizes before `scripts/static-html.ts` removes hydration and script preloads. The homepage loads the search script and the cost page loads the calculator script. The quiz uses a separate script. Search terms and personal quotes stay in the browser.

### Publication checks

The homepage is in `content/home/`. The four policy pages and the genetic report guide are in `content/site/`. The live `/genetic-testing` page renders the same modules from `src/data/genetics.ts`, and `tests/genetics.test.ts` fails when the two copies differ. Update both together. Drafts require a null reviewer. Only a reviewed page may move to the published stage. The build validates frontmatter and compiles every MDX file. It checks the CTA against the actual listing date, requires verification within 90 days, and checks the decision, links, FAQ, reviewer and referenced markers. Put prices and required fees in `data/listings.ts`, sellers in `data/providers.ts`, state exclusions in `data/offers.ts`, and cited intervals with their population in `data/ranges.ts`.

Record a clinical reviewer in `data/reviewers.ts` after verifying their name and credentials. After sign-off, the approval commit must touch the reviewed MDX and include a single `Clinical-Review` trailer plus the corresponding `Clinical-Fingerprint` trailer for each approved page. Preserve full Git history. Follow the [review procedure](docs/publication.md#review-workflow) for reapproval and date-only refreshes.

### Outstanding evidence

- Review the five supplemental sources added below the original cortisol and DHEA-S article.
- Check the accuracy of the new buying guidance and planning notes separately from the verbatim article bodies.
- Obtain clinical reviewer credentials and sign-off. No reviewer is attributed in the draft.
- Review the 35 Labcorp examples covering 21 markers. Each applies only to its cited test and group. Also review the cited population and method of the HOMA-IR research interval. The dedicated panel supplies two inputs only. Confirm whether the seller also supplies a calculated result before making that claim.
- Confirm required provider fees for the four Everlywell listings. A null component suppresses the entire total. Zero means a verified inclusion. Rechecked on 2026-12-31: listings still omit whether clinician review is included, and the terms still mention charges collected for labs or medical practices.
- All 15 listings have documented location restrictions. See the launch notes for the distinction between purchase and collection limits. Recheck all seller terms and referral status before launch.
- Quest Health listed both the testosterone test and the menopause panel as out of stock on 2026-12-31. Recheck those product pages before treating either listing as purchasable.

## Existing production site

Vercel blocks a deployment when the commit author has no access to the project on Vercel. A merge commit is authored by whoever merges, so merge pull requests from the GitHub account connected to the team owner's Vercel login.

Five sections:

1. **Understand** (`/understand`) — situational entry points and a plain-language marker glossary,
   with an evidence grade on every claim.
2. **Compare** (`/compare`) — a living, filterable comparison table of panels (markers, collection,
   price, turnaround, trust signals) built from each seller's own listing.
3. **Measure / Tools** (`/tools`) — browser-only tools, nothing uploaded:
   - Bioavailable testosterone calculator (Vermeulen method)
   - Panel completeness checker (coverage vs. a documented core/supporting set)
   - Timing & prep checklist generator
   - Results interpretation worksheet (printable, saved locally)
4. **Find** (`/find`) — a directory ranked by a transparency score built only from verifiable
   criteria. Affiliate payout contributes zero to the order.
5. **Methodology** (`/methodology`) — evidence grading rubric, comparison rules, ranking criteria,
   update cadence, and the full affiliate policy.

## Positioning guardrails (do not drift)

- No products of our own. No supplements, no tests.
- Disclose every affiliate link; never rank by payout.
- No medical claims or diagnosis; always point to a clinician.
- Don't overclaim the clinical utility of broad consumer panels. "Full" is not a clinical standard.

Educational use only. Not medical advice.

### Regenerate content images

Place the untracked originals `hormone-report-review.png`,
`lab-listing-review.png`, and `perimenopause-comparison.png` in
`assets/img/source/`, then run
`pnpm images:optimize`. The script reports dimensions and byte sizes for all
AVIF and WebP variants, and fails if a variant exceeds its budget. To regenerate
only one image, pass its name after the revision, for example
`pnpm images:optimize -- v1 perimenopause-comparison`.

For changed originals or encoder settings, run
`pnpm images:optimize -- v2` with the next unused revision and update the
image URLs on the corresponding page to match. Commit the optimized outputs.
Vercel and Netlify serve `/assets/` with one-year immutable caching, so each
revision gets new URLs. Clean production builds use the committed variants.

Run `npm run og` to export the social preview PNG from `scripts/og-template.svg`.
