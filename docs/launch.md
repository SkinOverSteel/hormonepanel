# Launch review · December 16, 2026

## Mobile benchmark

[PR 44 on revision 72ff5a2](https://github.com/SkinOverSteel/hormonepanel/actions/runs/49890747968) ran three simulated mobile Lighthouse audits per route on the GitHub runner. The table lists all performance scores and median paint and shift measurements.

| Page | Performance | Accessibility | SEO | LCP | CLS |
| --- | --- | --- | --- | --- | --- |
| Homepage | 93, 100, 100 | 100 | 69 | 1.255 s | 0 |
| Cost | 100, 100, 100 | 100 | 66 | 1.261 s | 0 |

The homepage missed the performance target on the first run. Local results varied with CPU availability. Recheck performance on the serving host. The only SEO failure was crawlability. Keep drafts excluded from indexing and run the full release checks after clinical approval.

## Evidence for the catalog

The first-party product URLs and observation dates are in [the listing inventory](../data/listings.ts). These checks cover public listings. No purchase or address-specific checkout was performed. The seller checks below supersede the older pricing notes in [the comparison review](comparison-integrity.md).

| Source | What changed | Remaining check |
| --- | --- | --- |
| Labcorp OnDemand | [Standard sample collection](https://support.ondemand.labcorp.com/hc/en-us/articles/360043703614-Are-there-any-additional-fees-at-the-lab) and [ordering provider services](https://support.ondemand.labcorp.com/hc/en-us/articles/360044203813-How-do-I-get-a-physician-order-for-testing) are included. All six standard totals are now known. [AMH](https://www.ondemand.labcorp.com/lab-tests/amh-blood-test), [fasting glucose](https://www.ondemand.labcorp.com/lab-tests/fasting-glucose-test) and [lipids](https://www.ondemand.labcorp.com/lab-tests/cholesterol-test-lipid-panel) cover four previously unmatched markers. | [Collection sites](https://support.ondemand.labcorp.com/hc/en-us/articles/360044223353-Where-do-I-go-for-testing) are absent in HI, ME and ND. Residents may purchase and travel. The quiz requires an explicit travel choice before showing these matches. |
| Quest Health | [Testosterone](https://www.questhealth.com/product/testosterone-test/15983M.html) and [menopause](https://www.questhealth.com/product/menopause-perimenopause-assessment-test-panel/12570M.html) include a mandatory physician charge in the displayed totals. | The [seller help center](https://www.questhealth.com/help-center.html) excludes AZ, HI and PR from lab testing. The quiz always applies these exclusions, even when travel is selected. |
| Marek Diagnostics | [Base](https://marekdiagnostics.com/products/basic-male-panel-package) and [comprehensive](https://marekdiagnostics.com/products/total-health-panel-comprehensive) list fasting insulin, glucose, albumin and lipids. Both include the standard draw and exclude NY, NJ, RI and HI. | Verify the requested method against the requisition. Neither listing establishes a reported HOMA-IR result. |
| Ulta Lab Tests | The [HOMA-IR panel](https://www.ultalabtests.com/test/homa-ir-calculation-insulin-resistance-panel) supplies fasting glucose and insulin. Its current public product price and [standard draw fee](https://www.ultalabtests.com/faq) determine the displayed total. Recheck the promotional listing and collection fee before launch. | Site fees vary. The FAQ lists NY, NJ and RI. The [collection policy](https://www.ultalabtests.com/how-it-works) includes HI as well. We exclude all four from quiz matches until the seller clarifies Hawaii eligibility. |
| Everlywell | The Product and Offer records on the four listing URLs supply US list prices and stock. Those list prices now live in `data/listings.ts`. The [men’s listing](https://www.everlywell.com/products/mens-health-test/?variant=mens-health) also describes the New York exclusion. The fertility kit was out of stock. | [Shipping](https://support.everlywell.com/article/55-shipping-process-and-common-questions) and [provider review](https://support.everlywell.com/article/57-what-role-do-medical-providers-have-in-your-testing) do not establish all mandatory charges. Obtain written confirmation for each kit. Keep all four totals unknown until then. Incomplete totals surface the worksheet CTA. |

Each listing now records `feeNote` and `feeVerified`. A confirmed fee, including a verified zero, needs both. A null fee keeps `feeVerified` null and the displayed total unknown.

Run `pnpm check:drift --strict` to flag stale records, unavailable seller pages, changed price strings and changes to the four kit variants. This is a screening tool. Review the live page and linked policies before advancing the dates or clearing an exclusion. A zero fee requires positive evidence. Recheck referral relationships before enabling sponsored links. No active commission arrangement is recorded.

## Clinical review

Review the full rendered pages, including decision rows, new planning text, FAQs, methods, populations and units. The ten legacy article bodies have a separate verbatim regression test. Five supplemental references appear below the cortisol guide. Have the reviewer check their relevance to the original claims. The [source registry](../data/sources.ts) retains the distinction between migrated and supplemental citations.

The HOMA-IR reference row uses [Schrank et al. (2024)](https://doi.org/10.20945/2359-4292-2023-0483). The investigators estimated a 95% interval for 21,684 selected adults aged 20–60 in Rio de Janeiro, using an electrochemiluminescence insulin assay. The [EPIRCE analysis](https://doi.org/10.1186/1472-6823-13-47) provides context on age and sex. Verify the population label and limitations during clinical review. No universal diagnostic cutoff is proposed. The seller describes the two inputs and how to calculate the index. Avoid promising a separately reported result.

Record the clinician’s verified name, credentials, reviewed revision, page list and date. Document any exceptions. Enter the clinician in data/reviewers.ts and use the corresponding ID in the approved pages. Commit the reviewed files with the reviewer and page fingerprint trailers described in the README. The Git commit date supplies the displayed review date, so record approval on the actual review date. The build compares shared data and rendering inputs to the reviewed revision. Follow the [review and migration checklist](publication.md) before recording reapproval.

## Serving the reviewed export

The optional server mode targets a single Node 24 host with a persistent local volume. Existing Vercel and Netlify targets still serve the legacy build. A static host alone cannot run the two POST endpoints. Do not store SQLite files on an ephemeral filesystem, in the checkout or on a public mount.

1. Follow the [release build procedure](publication.md#verified-release). Keep both original exports, the manifest, a trusted digest from the approved run and the matching full-history checkout. Set HP_RELEASE_SHA256 from that trusted record and run `pnpm release:verify` before starting. Rebuilding requires a new release check.
2. Provision a service account and an encrypted persistent volume. Give only the service account access to the database directory, mode 0700. Set HP_EMAIL_DB and HP_METRICS_DB to distinct absolute filenames inside it, mode 0600. Approve the retention period and set HP_RETENTION_DAYS to the number of UTC calendar days to retain including today. There is no production fallback. The service removes older rows on startup and hourly. Preview mode does not purge records. Use synthetic data and distinct paths for testing.
3. Run `pnpm start` under a supervisor. It repeats artifact and publication checks before opening storage. It listens on 127.0.0.1 using PORT or 3000. Configure a local HTTPS reverse proxy for hormonepanel.com. Replace X-Real-IP with the trusted client IP, discard any incoming value and preserve Origin. Disable body logging, analytics injection, HTML rewriting and caching for /api/quiz-email and /api/events. Keep the legacy tools and other unmigrated URLs routed to the current site. Preserve the generated content security policy and avoid adding a second conflicting policy.
4. Confirm a foreign origin receives 403 and a valid same-origin synthetic submission receives 204. Check `pnpm metrics` with both paths. Verify persistence through a service restart. Test a restore of both databases before accepting traffic. Rate limits use per-process, one-minute windows of ten email requests and 240 event requests per client address. Review these starting limits against actual traffic and shared networks.
5. Restrict database and backup access. Use SQLite online backups, encrypt them, apply the approved retention schedule and honor deletion requests after any restore. For an authorized erasure, use a bound parameter with `DELETE FROM access WHERE email = ?` and secure deletion enabled. Aggregate metrics contain no email identifier. The gate supplies access only. It sends no messages and grants no marketing permission.

For rollback, switch the proxy to the previous site, stop collection and preserve the private databases for reconciliation under the approved retention policy. Never publish a review archive or connect it to live data.

### Snapshot and restore rehearsal

With the service's HP_EMAIL_DB, HP_METRICS_DB and approved HP_RETENTION_DAYS set, run `pnpm backup /absolute/private/path/new-snapshot`. The parent must already exist outside the repository with mode 0700 on encrypted storage. The command requires a new destination, copies each live database through SQLite's online backup API and checks the resulting tables and database integrity. The two stores are copied independently. Use only a completed snapshot with a successful exit status. Files are private, but SQLite does not encrypt them. Apply the approved backup expiration and deletion policy separately.

To rehearse recovery, set HP_EMAIL_DB and HP_METRICS_DB for the command to the snapshot's email.sqlite and metrics.sqlite. Run the same command into a fresh private recovery directory. Keep the original service files intact. With collection stopped, reconcile erasures and retention on the recovered copy, verify aggregate totals and point the service at the recovered files. Check a restart with synthetic records on staging before repeating this procedure on a production volume.
