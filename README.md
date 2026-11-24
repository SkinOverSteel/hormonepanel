# hormonepanel

A high-trust, evidence-graded educational companion for understanding hormone panels. It explains what markers mean, when a panel is useful
versus marketing, how collection and timing change results, and compares popular options honestly.
It sells nothing of its own, discloses every referral fee, and ranks nothing by who pays.

## What's here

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

## Tech

- React 18 + TypeScript + Vite
- React Router (client-side routing)
- Tailwind CSS

## Develop

```bash
npm install
npm run dev
```

```bash
npm run build      # typecheck + production build to dist/
npm run preview    # serve the production build
npm run typecheck  # types only
npm test           # run unit tests once (Vitest)
npm run test:watch # run unit tests in watch mode
```

Unit tests cover the pure calculators in `src/lib/` (bioavailable testosterone,
HOMA-IR / TG:HDL, assay-quality assessment) and live beside the code as
`*.test.ts`. CI (`.github/workflows/ci.yml`) runs lint, typecheck, tests, and a
production build on every push to `main` and every pull request.

The production build pre-renders public routes and generates the sitemap and robots.txt in `dist/`.
Serve extensionless URLs from the matching HTML files and use `404.html` for missing paths.

## Data & integrity

- `src/data/markers.ts` — marker glossary (illustrative reference ranges; always read against the
  range on your own report).
- `src/data/articles.ts` — Understand content as structured, graded blocks.
- `src/data/concerns.ts` — core/supporting marker sets per concern (drives the completeness checker).
- `src/data/panels.ts` — comparison/directory listings.

> **Before launch:** `src/data/panels.ts` currently holds **structural placeholders**. Prices and
> marker lists are illustrative and must be re-verified against each seller's live page. The
> `DATA_IS_PLACEHOLDER` flag renders a prominent pre-launch banner on `/compare` and `/find`; set it
> to `false` only once every row's `lastVerified` date reflects a real check.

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
`npm run images:optimize`. The script reports dimensions and byte sizes for all
AVIF and WebP variants, and fails if a variant exceeds its budget. To regenerate
only one image, pass its name after the revision, for example
`npm run images:optimize -- v1 perimenopause-comparison`.

For changed originals or encoder settings, run
`npm run images:optimize -- v2` with the next unused revision and update the
image URLs on the corresponding page to match. Commit the optimized outputs.
Vercel and Netlify serve `/assets/` with one-year immutable caching, so each
revision gets new URLs. Clean production builds use the committed variants.

Run `npm run og` to export the social preview PNG from `scripts/og-template.svg`.
