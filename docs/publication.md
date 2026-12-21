# Publication audit and migration checklist

Baseline [main at 5360830](https://github.com/SkinOverSteel/hormonepanel/commit/53608305415ce99962f1d6387e777b073866ba3c). Findings come from the repository and local exports. Live hosting settings, merchant checkout and Search Console were outside this review.

## Findings by launch risk

1. **Clinical approval blocks release.** The 45 drafts and 10 seed guides have no registered reviewer (`data/reviewers.ts`). Previously `lib/content.ts` checked only the last MDX commit. Source, interval, reviewer, ranking or template edits could leave attribution intact. All 55 rendered pages currently exclude indexing. Keep the review export private. A robots directive cannot control access.
2. **Four totals are unknown.** Of 15 offers, the Everlywell men's health, testosterone, women's health and women's fertility kits lack confirmed mandatory charges (`data/offers.ts`). Obtain written evidence, check stock and preserve unknown totals until resolved. The strict report conservatively blocks release for incomplete fees or prices across the catalog. This does not change quiz ranking, affiliate treatment or displayed amounts. See [seller-specific evidence](launch.md).
3. **A directory swap would lose nine routes and break collection.** `vercel.json` and `netlify.toml` build Vite into `dist`. `next.config.mjs` exports to `out`. Neither static directory implements POST endpoints. Keep legacy production unchanged until migration approval.
4. **Discovery and link coverage.** `src/prerender.tsx` and `scripts/prerender.mjs` generate legacy canonicals and a 22-URL sitemap. The Next metadata readers and `components/Schema.tsx` use the apex HTTPS origin. The graph includes Organization, MedicalWebPage, FAQPage and BreadcrumbList. Verify FAQ visibility, citation relevance and page-type fit on policy and tool pages before release. No rich-result eligibility is assumed. `scripts/static-html.ts` strips hydration, checks relative links and generates social cards. The new report checks same-host absolute tool links, fragments, titles, descriptions, canonicals, review dates and discovery output. The review robots file allows crawling so crawlers can see noindex. Its sitemap and reviewed-page list have zero eligible entries.
5. **Privacy and performance.** `lib/decision-client.ts` sends event name and session-start flag. `scripts/preview.ts` rejects additional fields and accepts email separately. Legacy `src/lib/analyticsPrivacy.ts` drops query and fragment data and excludes the results worksheet. Retain these controls and the no-referrer policy. The Node server now denies camera, microphone and geolocation like both static configs. No new client JS is needed for the contextual links. The four first-party scripts in `public` are each below 3 KiB uncompressed in this build. The production dependency audit identified two high and two moderate PostCSS advisories under Next. A version-scoped override reuses 8.5.35 already in the lockfile. Retire the override when the framework dependency is patched. Lighthouse tooling has an existing OpenTelemetry peer warning.

## Review workflow

Use Node 24, the pinned pnpm and full Git history. Review the complete rendered page and its evidence, including population, units, collection conditions, costs and the option to skip testing. Preserve the [clinical review record](launch.md). Only after verified sign-off, commit each approved MDX revision with exactly one matching Clinical-Review trailer. Keep that commit and actual review date through merge. A trailer records attribution and cannot authenticate a clinician.

The gate compares the reviewed Git tree with HEAD and checks staged, unstaged and untracked inputs. It covers the page, all of `data/`, `lib/`, `components/`, `app/`, the static HTML compiler and the search client. The homepage also consumes the guide directory. Independent MDX edits do not reset other pages. This conservative scope can require re-review for presentation or price-only edits. Batch shared changes before sign-off. For reapproval of unchanged prose, record the verified review in an MDX frontmatter YAML comment on each affected page and commit with the matching trailer. A shared-module trailer alone cannot renew approval. Rerun the gates on the final merge revision.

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
pnpm test:browser
# Run against pnpm preview in another terminal
pnpm lighthouse --mobile-pr
# Additional release checks, each required
pnpm lint:publish
pnpm readiness --publish
pnpm lighthouse
```

The CI workflow saves `readiness.json` on pushes to main, PRs and dispatch. Inspect errors and broken links before relying on the pending count. A failed build may leave incomplete exports. Use a fresh checkout for release. The report uses the existing 90-day validity rule. Weekly drift checks use 30 days. Offline checks establish recorded age only. External citation availability and actual checkout prices still need verification. Report success alone cannot authorize publication.

### Local verification on the implementation branch

The frozen install, ESLint, TypeScript, 117 Vitest cases, 72 Playwright cases and both builds passed. The final Next export checked 2,802 relative links. The cross-build report found no broken destinations or indexing mismatches. All 55 pages were pending. Both strict commands exited 1 as expected. Offline drift checks flagged zero of 15 records. The production dependency audit returned no known advisories after the override.

Three local simulated mobile runs per route gave median performance 100, accessibility 100 throughout and CLS 0. Median LCP was 1.065 seconds on the homepage and 1.307 seconds on the cost page. SEO scored 69 and 66 respectively with only crawlability flagged. These runs used the export before the PostCSS override. All exported inline CSS matched byte for byte after rebuilding. Repeat on the intended host and run the full release suite after approval.

### Follow-up priorities

1. Track signed-off pages against 55 and unresolved fee records against four. Reconfirm dates at the source and review current-year metadata before the calendar changes.
2. Rehearse all 22 legacy paths on the proxy. Require zero lost URLs, broken fragments, draft leaks or sensitive request payloads. Test the five tools with synthetic data and confirm privacy and retention approvals.
3. After launch, compare indexed canonical counts, non-branded clicks and CTR by query and landing page over matched 28-day windows. Prioritize improvements to existing answers where impressions are high and CTR is low. Track aggregate outbound clicks per 1,000 sessions separately from editorial ordering.
