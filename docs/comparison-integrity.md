# Comparison integrity review, December 2, 2026

## Baseline

Repository revision a804da2 uses React Router and Vite to prerender 22 public routes. Vercel and Netlify both build from the same npm script. The homepage already uses the proposed headline, and the glossary, tools, evidence sources, and filtered comparisons have established routes.

The public comparison HTML linked four Everlywell products to Everlywell and two Marek products to Marek. The directory marked every seller link sponsored. The catalog documented its affiliate flags as intended relationships and its URLs as plain links. There was no evidence in that record of active referral links.

The comparison click handler included the selected concern. The completeness checker put the selected concern and markers into worksheet query parameters. The menopause guide described symptom-based identification at age 45 and over, while the tools assigned a universal three-marker core set.

## Changes and decisions

- Centralized the four provider names and listing domains. Build-time dataset tests cover provider attribution, identifiers, concern and marker references, finite prices and fees, and valid past or current verification dates. The existing drift checker continues to report listing age.
- Classified the documented plain product links as unpaid and corrected the directory link attributes and disclosure language. An editor should confirm an active arrangement before marking a link paid.
- Limited seller-click properties to provider and affiliate status, suppressed request referrers, and moved new worksheet handoffs into URL fragments. Existing query links still load.
- Removed routine perimenopause marker scores, cost-per-marker rankings and missing-marker prompts across the comparison, directory and checker. Listed markers, prices and worksheet export remain available. The existing guide explains when FSH can be considered. This was an editorial guideline check. [NICE NG23, recommendations 1.3.1–1.3.6](https://www.nice.org.uk/guidance/ng23/chapter/recommendations#identifying-perimenopause-and-menopause)
- Made links embedded in comparison prose visibly underlined.

## Verification and remaining work

Lint, TypeScript, 77 tests and production prerender passed. All 22 public routes and the 404 page built. The prerendered JSON-LD parsed in 13 documents. Internal paths and static anchors resolved, and Chromium confirmed the query-dependent comparison anchor. The drift checker received HTTP 200 for all 11 product URLs, found the seven expected price strings and left four prices unknown. String matching does not verify checkout fees, eligibility or stock. Existing editorial verification dates were preserved.

Chromium testing on the production build used the deployed analytics script with its endpoint intercepted locally. The filtered comparison emitted only the provider ID and paid-link flag as event properties. Worksheet text entry and testosterone input produced zero requests during the observed interactions. Browser checks covered worksheet prefilling via fragments and legacy queries and the unscored menopause state. Mobile axe checks on /compare and /find reported zero violations for the tested WCAG A/AA rule tags. These checks cover two pages and selected interactions. Field performance, the entire tool suite’s network behavior, and full Schema.org conformance remain unmeasured.

Next, review required fees for the seven priced products. The current model treats an omitted fee as zero. Verify the seller’s terms, represent undisclosed fees explicitly, and suppress total-price and cost-per-marker comparisons when the total is unknown. Then review the other concern-specific marker scores against primary guidance before expanding the glossary.

## Required-fee review, December 2, 2026

Checked all seven priced product pages using the source URLs in the panel catalog. Prices below use the regular single-panel price for standard in-person collection. Promotions, optional mobile collection, coaching, and applicable taxes are outside this comparison. This review covered pricing only. The catalog retains its original full-listing verification dates.

| Provider | Regular price and additional testing fees | Evidence |
| --- | --- | --- |
| Quest Health | Testosterone $69 + $6 = $75. Menopause $155 + $6 = $161. | Both product pages display the physician service fee alongside the regular price. [Testosterone](https://www.questhealth.com/product/testosterone-test/15983M.html) · [Menopause](https://www.questhealth.com/product/menopause-perimenopause-assessment-test-panel/12570M.html) |
| Marek Diagnostics | Base $250. Comprehensive $495. The blood draw is included in each prebuilt panel. | The provider includes the requisition with the order and distinguishes prebuilt panels from custom orders that incur a draw charge. [Ordering and draw policy](https://marekdiagnostics.com/pages/how-it-works) |
| Labcorp OnDemand | Total testosterone $69, comprehensive testosterone $159, menopause $139. Required-fee totals remain unknown. | The product pages publish base prices. The agreement includes physician services. A separate standard draw fee could not be confirmed. [OnDemand agreement](https://patient.labcorp.com/user-agreement) |

The four unpriced Everlywell products retain unknown prices and fees. A numeric zero represents confirmed inclusion. A null represents an unconfirmed fee and suppresses totals, budget claims, price-transparency points and cost-per-marker estimates.
