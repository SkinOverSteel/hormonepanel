# hormonepanel

A high-trust, evidence-graded educational companion for understanding hormone panels. It explains what markers mean, when a panel is useful
versus marketing, how collection and timing change results, and compares popular options honestly.
It sells nothing of its own, discloses every referral fee, and ranks nothing by who pays.

## Phase 1 review

Use Node 24 and the pnpm version pinned in package.json. Run `pnpm install --frozen-lockfile` on a fresh checkout.

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the Next.js 15 App Router development server |
| `pnpm build` | Check MDX, generate static pages, and remove framework scripts from the HTML in `out/` |
| `pnpm preview` | Serve the finished static export locally |
| `pnpm lint`, `pnpm typecheck`, `pnpm test` | Run ESLint, strict TypeScript and Vitest across both apps |
| `pnpm test:browser` | Check the export with Playwright after building. Install Chromium with `pnpm exec playwright install chromium` if needed. |
| `pnpm legacy:dev`, `pnpm legacy:build` | Run or prerender the existing Vite site to `dist/` |

The new homepage is a noindex draft. Vercel and Netlify still target the existing site in `dist/`. Links to routes awaiting migration point to the live domain through `lib/paths.ts`. The ten source articles remain in `src/data/articles.ts`.

### Static rendering

The shared layout and Tailwind tokens live in `app/`. The clinical template in `components/ClinicalPage.tsx` renders the decision, offer, MDX, intervals, FAQ, review credit and related links. JSON-LD uses the same records. Measure browser requests against the final export. The Next CLI reports framework bundle sizes before `scripts/static-html.ts` removes hydration and script preloads. The homepage alone loads a small local search script. Search terms stay in the browser.

### Publication checks

Keep unpublished layout samples under `drafts/`. The draft schema requires a null reviewer and the page is explicitly excluded from indexing. Place reviewed MDX in `content/**/*.mdx`. The build validates frontmatter and compiles every MDX file. It checks the CTA against the actual listing date, requires verification within 90 days, and checks the decision, links, FAQ, reviewer and referenced markers. Put prices and required fees in `data/listings.ts`, sellers in `data/providers.ts`, state exclusions in `data/offers.ts`, and cited intervals with their population in `data/ranges.ts`.

Record a clinical reviewer in `data/reviewers.ts` after verifying their name and credentials. The latest commit touching the reviewed MDX must include a `Clinical-Review: reviewer-id` Git trailer documenting the actual review. The build reads the commit date and fails on uncommitted content edits or missing attribution. Preserve Git history in the build environment. A catalog check does not count as clinical review.

### Outstanding evidence

- Obtain clinical reviewer credentials and sign-off. No reviewer is attributed in the draft.
- Obtain cited intervals for the 22 glossary markers. Illustrative ranges remain confined to the existing site.
- Confirm standard draw fees for the three Labcorp listings and prices and required fees for the four Everlywell listings. A null component suppresses the entire total. Zero means a verified inclusion.
- Confirm state restrictions where the catalog is silent. Only four listings document exclusions. Recheck all seller terms and referral status before launch.

## Existing production site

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
