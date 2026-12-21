# Publication audit and migration checklist

Baseline [main at 5360830](https://github.com/SkinOverSteel/hormonepanel/commit/53608305415ce99962f1d6387e777b073866ba3c). Findings come from the repository and local exports. Live hosting settings, merchant checkout and Search Console were outside this review.

## Findings by launch risk

1. **Clinical approval blocks release.** The 45 drafts and 10 seed guides have no registered reviewer (`data/reviewers.ts`). Previously `lib/content.ts` checked only the last MDX commit. Source, interval, reviewer, ranking or template edits could leave attribution intact. All 55 rendered pages currently exclude indexing. Keep the review export private. A robots directive cannot control access.
2. **Four totals are unknown.** Of 15 offers, the Everlywell men's health, testosterone, women's health and women's fertility kits lack confirmed mandatory charges (`data/offers.ts`). Obtain written evidence, check stock and preserve unknown totals until resolved. The strict report conservatively blocks release for incomplete fees or prices across the catalog. This does not change quiz ranking, affiliate treatment or displayed amounts. See [seller-specific evidence](launch.md).
3. **A directory swap would lose nine routes and break collection.** `vercel.json` and `netlify.toml` build Vite into `dist`. `next.config.mjs` exports to `out`. Neither static directory implements POST endpoints. Keep legacy production unchanged until migration approval.
4. **Discovery and link coverage.** `src/prerender.tsx` and `scripts/prerender.mjs` generate legacy canonicals and a 22-URL sitemap. The Next metadata readers and `components/Schema.tsx` use the apex HTTPS origin. The graph includes Organization, MedicalWebPage, FAQPage and BreadcrumbList. Verify FAQ visibility, citation relevance and page-type fit on policy and tool pages before release. No rich-result eligibility is assumed. `scripts/static-html.ts` strips hydration, checks relative links and generates social cards. The new report checks same-host absolute tool links, fragments, titles, descriptions, canonicals, review dates and discovery output. The review robots file allows crawling so crawlers can see noindex. Its sitemap and reviewed-page list have zero eligible entries.
5. **Privacy and performance.** `lib/decision-client.ts` sends event name and session-start flag. `scripts/preview.ts` rejects additional fields and accepts email separately. Legacy `src/lib/analyticsPrivacy.ts` drops query and fragment data and excludes the results worksheet. Retain these controls and the no-referrer policy. The Node server now denies camera, microphone and geolocation like both static configs. No new client JS is needed for the contextual links. The four first-party scripts in `public` are each below 3 KiB uncompressed in this build. The production dependency audit identified two high and two moderate PostCSS advisories under Next. A version-scoped override reuses 8.5.35 already in the lockfile. Retire the override when the framework dependency is patched. Lighthouse tooling has an existing OpenTelemetry peer warning.

## Review workflow

Use Node 24, the pinned pnpm and full Git history. A fingerprint identifies inputs. It cannot authenticate a clinician or grant approval.

1. Review the rendered page, decision text, citations, population, units, collection conditions, costs and option to skip testing. Preserve the [clinical review record](launch.md). Only after verified sign-off, enter the clinician's verified registry entry and set the approved page's reviewer and stage.
2. Run `pnpm clinical:fingerprint content/tests/total-t.mdx` with the actual path or paths being approved. Without arguments it prints all current digests for inspection, including drafts. Never treat these as approvals.
3. Commit the approved MDX with exactly one `Clinical-Review: <registered-id>` trailer and one printed `Clinical-Fingerprint: <path> <digest>` line per approved page in the same trailer block. Group pages only for the same reviewer. Preserve the actual approval commit and date through merge. Recheck the final revision.
4. When shared clinical inputs change, obtain new sign-off for affected pages. If prose remains unchanged, record the verified review in a YAML comment on each affected page so the new commit touches it. Old or missing digests fail closed. No historical TypeScript modules are executed.

The digest includes page content, decisions, reviewer credentials, referenced range records and their rendered values, glossary entries, cited and supplemental guide sources, panel composition, applicable comparison and quiz logic, directory excerpts and relevant templates. New clinical rendering dependencies must also be represented in `lib/clinical-review.ts`. CSS files and offer prices, fees and verification timestamps are excluded. Edits within a shared TSX template remain conservative and can affect several pages. After an actual price check, a committed change limited to the existing top-level `lastVerified` date can retain the clinical date. The page still has to match its offer and meet the freshness gate. Do not combine a date refresh with prose edits.

## Verified release

A green PR check validates draft safety. The Vercel preview builds the legacy `dist/` site, so use the loopback rehearsal to inspect the Next export. After merging, run the release workflow on the final revision only when publication is intended. CI saves the manifest alone. To prepare a deployable copy, run the complete release process on a trusted build host and retain its two output directories, manifest and independently recorded digest together. Never pair a CI manifest with a separate local build.

- Start with a separate full-history checkout of the intended revision, with no `out`, `dist`, `.next` or old manifest. Install locked dependencies and Chromium. Run `pnpm release:build`. It never deploys. The manual dispatch uses this command. Normal PRs run draft checks without requiring approval.
- The command checks lint, types, unit tests, both builds, readiness, Playwright, loopback routing, clinical approval, commercial completeness and full Lighthouse. It uses temporary browser stores. A failure stops the release. The manifest covers the exact Git SHA and SHA-256 of every file in both output trees, including hidden files. Links and non-regular entries are rejected. Files must remain identical throughout validation.
- A successful run writes `release-manifest.json` outside the public roots and prints `HP_RELEASE_SHA256`. Record that digest through the trusted release approval process. It provides an integrity check and requires a trusted source. Never derive the expected value from the copy under verification. Build IDs use the revision, but independent rebuilds can still differ.
- Keep deployed files read-only. With the matching clean full checkout, locked dependencies and independently approved digest set in the environment, run `pnpm release:verify`. Both this command and `pnpm start` check integrity and repeat the time-sensitive publication gates. Direct production mode uses the same checks before opening databases. The preview command is strictly for local review. The gate does not change Vercel, Netlify, DNS or proxy behavior.
- `pnpm rehearse` serves an allowlist on an ephemeral loopback port with noindex and no-store headers. It checks the expected HTML bytes and canonical on all 22 original paths, switches all routes back to legacy, and checks again. It also checks a Next-only path and a missing path. This exercise covers local HTML routing. Real proxy, browser tool workflows, retention, TLS and backup recovery still require staging sign-off.

## Staged route migration

| Paths | Treatment after approval |
| --- | --- |
| `/`, `/methodology`, ten `/understand/<slug>` routes | Preserve exact paths. Compare guide bodies, citations, decisions, navigation and canonicals against Vite. |
| `/compare` | Shared path with changed intent. Confirm legacy filtering and comparison tasks have equivalent destinations before switching. Retain Vite until then. |
| `/understand`, `/find`, `/metabolic`, `/tools` | Keep legacy HTML and hashed assets at the existing URLs. |
| `/tools/{bioavailable-testosterone,panel-completeness,timing-prep,results-worksheet,metabolic-context}` | Keep browser-only Vite tools. Test synthetic inputs, keyboard use, reload, print and network privacy. |
| `/tests`, `/panels`, their detail pages, `/compare/<slug>`, `/cost`, `/quiz`, `/about`, `/reviewers`, `/disclosures` | New routes. Keep private until all gates and operational approvals pass. |

1. **Private parity rehearsal.** Build both artifacts from the same clean SHA. Run the checks below. Test direct and internal navigation, mobile menus, keyboard focus, back navigation, fragment targets, genuine 404s and clean URLs on a restricted staging proxy. Confirm equivalent user tasks for each shared URL. Check that no draft assets, HTML or Next data files are publicly routable.
2. **Configure staging only.** Preserve the Vite build command and output as the fallback. Follow [Node serving and recovery](launch.md) for loopback serving and approved storage. Route only approved clean paths and required assets to the new origin. Keep legacy assets and legacy-only routes on Vite. Forward both API paths without caching or body logging. Preserve each origin's CSP. Serve one apex robots file and a deduplicated sitemap including retained public URLs. Neither export alone supplies that combined sitemap.
3. **Approved cutover.** Require a green manual dispatch and operational approval. Smoke-test synthetic POST acceptance and rejection, tool privacy and canonical parity. Start with a small approved route set. Compare 404s, indexing, mobile LCP and aggregate decisions with the pre-switch baseline before expanding. Do not expose a partial draft export.
4. **Rollback.** Restore the prior Vite route and discovery configuration and immutable asset set, disable collection, purge changed HTML caches and check all 22 previous URLs. Preserve private stores under the approved retention and deletion policy. Never redirect new paths indiscriminately to the homepage.

## Reproduction and evidence

```sh
pnpm install --frozen-lockfile
pnpm lint && pnpm typecheck && pnpm test
pnpm build && pnpm legacy:build && pnpm readiness
pnpm check:drift --skip-network
pnpm test:browser && pnpm rehearse
# Run against pnpm preview in another terminal
pnpm lighthouse --mobile-pr
# Additional release checks, each required
pnpm lint:publish
pnpm readiness --publish
pnpm lighthouse
```

The CI workflow saves `readiness.json` on pushes to main, PRs and dispatch. Inspect errors and broken links before relying on the pending count. A failed build may leave incomplete exports. Use a fresh checkout for release. The report uses the existing 90-day validity rule. Weekly drift checks use 30 days. Offline checks establish recorded age only. External citation availability and actual checkout prices still need verification. Report success alone cannot authorize publication.

### Local verification on the implementation branch

The frozen install, ESLint, TypeScript, 121 Vitest cases, 72 Playwright cases and both builds passed. The Next export checked 2,802 relative links. The cross-build report found no broken destinations or indexing mismatches. All 55 pages remained noindex and pending. Both strict commands exited 1. A separate fresh release rehearsal passed the browser checks and both 22-route probes, then rejected the unpublished content before writing a manifest. Production startup and standalone verification rejected a missing digest before database access. Synthetic tests exercise integrity failures and round-trip verification. A successful clinical release remains untested because there are no approved pages.

Offline drift checks flagged zero of 15 records. The live drift script matched all 15 listed prices on retry using the environment proxy. This does not confirm checkout fees, availability in a particular state or clinical accuracy. No verification dates were changed. The production dependency audit returned no known advisories. The audit including development tools reported four high, eleven moderate and one low advisory. All four high findings were in Lighthouse dependencies. Review those upgrades separately and repeat benchmarks after changes.

Three local simulated mobile runs per route gave median performance 100, accessibility 100 throughout and CLS 0. Median LCP was 1.333 seconds on the homepage and 1.261 seconds on the cost page. The ten-route release benchmark scored 95–100 for performance and 100 for accessibility, with LCP below 1.45 seconds and CLS 0. SEO scored 66–69. Intentional draft crawlability exclusions were the only failing audit, so the release benchmark exited 1. Repeat on the intended host after approval.

### Follow-up priorities

1. Track signed-off pages against 55 and unresolved fee records against four. Reconfirm dates at the source and review current-year metadata before the calendar changes.
2. Rehearse all 22 legacy paths on the proxy. Require zero lost URLs, broken fragments, draft leaks or sensitive request payloads. Test the five tools with synthetic data and confirm privacy and retention approvals.
3. After launch, compare indexed canonical counts, non-branded clicks and CTR by query and landing page over matched 28-day windows. Prioritize improvements to existing answers where impressions are high and CTR is low. Track aggregate outbound clicks per 1,000 sessions separately from editorial ordering.
