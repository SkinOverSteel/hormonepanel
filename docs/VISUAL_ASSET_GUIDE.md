# HormonePanel visual asset guide

## Baseline UX audit

The referenced attachments were unavailable. This audit uses browser captures of the live Home and Compare pages and the deployed image inventory. Conversion effects below are hypotheses.

- **Hierarchy and spacing.** The desktop homepage hero headline occupies four tall lines and leaves the first decision section at the bottom of the viewport. Four task cards precede the testing categories, making blood work and genetics harder to discover. A tighter hero and category-first layout shorten the path to each topic.
- **Contrast and legibility.** The original ink and button palette is readable. The visual weak point is the tiny, muted preview metadata against a translucent layer over changing image tones. Stronger ink, larger labels, and a clear pressed state give the preview a recognizable function.
- **Trust.** Verification dates and seller sources are useful but the main methodology cue is set as a small eyebrow, with the fuller trust section much farther down. Put source and fee details beside the first actions. Keep report demos explicitly illustrative.
- **Comparison.** The perimenopause module dominates the first screen and leaves the full panel filters below it. Add a direct route to the filters while keeping seller cards, dates and fees visible.

| Existing placement | Conversion hypothesis and art brief |
| --- | --- |
| Home hero | An anonymous sheet reads as lifestyle photography without a clear lab story. Show a credible report-reading gesture and blank ruled report, with room for the example. |
| Home hormone topic | Reusing the featured perimenopause tubes makes the general category feel specific to one use case. Show a wider hormone report workflow with neutral, everyday props. |
| Home blood biomarkers topic | Reflective disks and a vial can resemble skin-care product photography. Add a recognizable sealed specimen vial and optical prism in a restrained lab still life. |
| Home genetic testing topic | The sculptural helix looks polished but tells little about how to read a genetic report. Pair a clear helix silhouette with a blank report edge and let the interface explain MTHFR. |
| Home seller-listing example | Paper and pencil alone give no traceable evidence. Keep the art abstract and let the price, required fee, collection method, date and seller link provide proof. |
| Compare perimenopause feature | The tube composition suggests lab collection but the small generic caption duplicates the topic card. Keep paired specimens here and let the live comparison supply the specifics. |

## Delivery

Export to `public/images/<slot>-<width>.<format>` in sRGB AVIF and WebP. Use the listed ratio for the original crop. Fit the principal subject above the bottom quarter, which is partially overlapped by live UI. The first build uses the existing exports, including the shared perimenopause art for the hormone topic until the optional dedicated variants are supplied.

| Aspect | 480w | 800w | 1200w | 1920w |
| --- | --- | --- | --- | --- |
| 4:3 | 480×360 | 800×600 | 1200×900 | 1920×1440 |
| 16:9 | 480×270 | 800×450 | 1200×675 | 1920×1080 |

Use 1920w or larger masters when available. Budget up to 150 KB per hero variant and 30 KB per card variant. Deploy matching AVIF and WebP crops together. Vite discovers variants at startup and build time. Supply at least one WebP per slot. Hero loading is eager with high fetch priority. Secondary pictures are lazy. Each CSS aspect box reserves space before load, with a vector fallback for absent or failed artwork.

## Prompts by slot

Prepend this direction to each brief in Midjourney v6, Flux or Imagen 3.

> Warm clinical editorial photograph in morning window light. Warm alabaster #F8F7F4 and honed travertine, frosted optical glass, restrained terracotta #B85D3B and muted clinical sage #2E7D5B, realistic shadows, subtle film warmth. Authentic styling across genders. Quiet lower quarter for HTML overlay. Exclude logos, readable report data, words, watermarks, needles, and gender-coded color schemes.

| Placement and export slot | Aspect | Prompt to append |
| --- | --- | --- |
| Home hero · `hormone-report-review` | 4:3 | Candid over-the-shoulder view of an adult in an oat shirt at a sunlit table, hands naturally opening a ruled but unlettered lab report. Subject and report filling the upper middle, optical paperweight and terracotta pencil near top right. |
| Home hormone topic · `hormone-panel-overview` | 16:9 | A pair of adults' hands reviewing two blank lab report sheets at a stone table, one hand turns a page while the other points to a faint graphite row. Natural neutral sleeves, soft green reflections, no readable data. |
| Home blood topic · `metabolic-biomarkers` | 16:9 | Macro editorial of a sealed sample vial and a frosted optical prism, subtle amber fluid and engraved rings on stone, geometric morning refractions, clinical lab-prop scale. |
| Home genetics topic · `genetic-testing` | 16:9 | Brushed titanium double helix viewed obliquely through a frosted glass prism on travertine, visible complete helix silhouette above center and a subtle blank paper edge in the background. |
| Home trust listing · `lab-listing-review` | 16:9 | Top-down pair of lightly ruled, unlettered listing sheets and a terracotta pencil beside a frosted glass paperweight, slight alignment offset to evoke side-by-side checking. |
| Compare feature · `perimenopause-comparison` | 16:9 | Two sealed unbranded specimens with amber caps in a brushed titanium rack and two unlettered report sheets, framed as a paired comparison with a gentle morning caustic across the upper edge. |

In Midjourney append `--v 6 --style raw --ar 4:3` or `--v 6 --style raw --ar 16:9`. In Flux and Imagen set the matching aspect ratio in the generator. Use resize and crop for the delivery matrix.

The readouts compare schematic intervals without numeric reference values. The narrow interval represents a hypothetical target, with no universal optimal range implied. The genomic badge switches between a report entry and its interpretive context. Keep these UI elements in code so the positions, labels and controls remain accessible and editable.

## Sitewide route inventory

| Route or template | Visual treatment |
| --- | --- |
| Home and Compare | The six placements above. Comparison results, side-by-side rows and assay details use typography and seller data. |
| Understand | Two report examples with endocrine rhythm and DNA blueprint illustrations. Guide and marker cards prioritize evidence, caveats and links. |
| Metabolic | One ApoB example with a droplet-and-prism illustration. Panel groupings stay text-led and share the site card layout. |
| Find | Text-only listing cards surface score, seller, assay, affiliate status and the seller link. A seller photo could imply an endorsement. |
| Article routes | Shared evidence, contents, citation and related-link surfaces. Article prose, publisher links and clinical context stay visible. |
| Methodology and FAQ | Evidence grades and expandable answers use the shared travertine palette. Visible FAQ answers and metadata use the same source. |
| Tools index and five tools | Text-first cards and controls. The printable worksheet uses wrapping cells for user-entered values. |
| 404 | Text-first recovery links on travertine. |
| Browser and social metadata | Favicon, app icons and social preview artwork are outside the document flow. Their sizes are listed in the root image manifest. |

No additional inline photos appeared outside Home and Compare before this pass. The new report examples are complete with code-rendered art. Optional replacement photography can be supplied at the slots below. Every added slot uses 16:9 and the four 16:9 export dimensions in the delivery table.

| Placement and optional slot | Loading | Prompt to append to the shared direction |
| --- | --- | --- |
| Understand hormone example · `hormone-reference-intervals` | lazy | Overhead unlettered hormone lab form with two faint parallel graphite bands, a transparent optical ruler and one human hand turning the top edge. Travertine, frosted glass and soft morning caustics. |
| Understand genetics example · `genetic-report-reading` | lazy | A blank folded report beside a brushed titanium helix and frosted glass prism, both arranged as reference objects on soft travertine. Leave the central helix readable and the lower quarter quiet. |
| Metabolic ApoB example · `blood-marker-interpretation` | lazy | A sealed amber sample vial and optically clear lab prism standing on frosted glass. Subtle red-brown and sage reflections, restrained clinical props and morning sunlight caustics. |

Home's primary image is the only eager, high-priority raster. All other showcase pictures are lazy. Reserved aspect boxes stay in flow for every slot. Images layer over the SVG only after successful decode/load confirmation, with legacy artwork tried when available. Both label and result states share a grid footprint sized to the taller state, including where text wraps on phones. The same illustrative controls continue to work when there is no raster asset.
