# HormonePanel image upgrade manifest

The source audit covered JSX image tags and picture sources, CSS background images, public image files, document and manifest icons, SEO images, and image-generation inputs. The three existing editorial slots were the home hero, the home seller-listing example, and the perimenopause comparison. The comparison art now also appears on the home hormone card. Before the upgrade there were no other JSX image components or image-backed CSS backgrounds. The former home hero background was a CSS gradient. The new gradient is the visual-frame fallback. Other pages use text-led headers, inline marks, and cards. The directory, guide index, tool index, and metabolic panel detail cards share the updated palette and surfaces.

## Art direction and delivery

Use each prompt with this common direction for Midjourney v6, Flux, or Imagen 3. Warm alabaster (#F8F7F4) studio, soft travertine, morning sunlight caustics, frosted optical glass, restrained amber and terracotta, brushed titanium and optional botanical sage. Use realistic materials, soft shadows, subtle grain, and Kodak Portra 400 warmth. For people, use observed gestures and neutral styling across genders and skin tones. Reserve the bottom quarter for the live caption. Exclude visible lettering, legible medical data, logos, watermarks, needles, and blue or pink gender coding. In Midjourney append `--v 6 --style raw --ar 4:3` or `--v 6 --style raw --ar 16:9` according to the slot. In Flux or Imagen, select the same aspect ratio in the generator.

Export sRGB AVIF and WebP as `public/images/<slot>-<width>.<format>`. Generate a master at 1920 px wide or larger. Use these crops and widths.

| Crop | 480 px | 800 px | 1200 px | 1920 px |
| --- | --- | --- | --- | --- |
| 4:3 | 480×360 | 800×600 | 1200×900 | 1920×1440 |
| 16:9 | 480×270 | 800×450 | 1200×675 | 1920×1080 |

The first production set uses five generated masters. The 1920 px variants are resampled from those masters to keep the export matrix consistent.

Target up to 150 KB per hero variant and 30 KB per card variant, following the existing asset budgets. The build picks up available widths automatically once at least one WebP is present. Rebuild or restart Vite after adding files. Unshipped images use the existing optimized artwork where available, or a gradient with inline line art. A failed image request reverts to the legacy picture when available and then to the reserved-size graphical fallback. Keep the WebP and AVIF crops identical.

## Editorial slots

| Slot | Component and crop | Generation prompt to append |
| --- | --- | --- |
| `hormone-report-review` | `src/pages/Home.tsx`, main hero, 4:3 | Over-the-shoulder editorial photograph of an adult in a natural oat-colored shirt reviewing a hormone lab report at a travertine table. One hand turns the edge of an unlettered sheet, the other rests near a frosted optical paperweight. Morning sun through reed glass crosses the upper half. Keep the person and paper centered above the caption zone. |
| `lab-listing-review` | `src/pages/Home.tsx`, `ListingReviewFigure`, 16:9 | Overhead still life of two unlettered cream laboratory listing sheets with faint graphite rules, a terracotta pencil, and a frosted glass specimen tray on warm stone. Offset the sheets slightly to suggest a side-by-side review. Place props along the upper third with soft sunlight across the paper. |
| `perimenopause-comparison` | `src/pages/Compare.tsx`, `PerimenopauseComparison`, and `src/pages/Home.tsx`, Hormone panels card, 16:9 | Two sealed, unbranded lab specimen tubes with muted amber caps on a brushed titanium rack, paired with two softly blurred report sheets. Horizontal editorial composition with the two objects balanced above center, gentle caustics across alabaster stone and warm film grain. |
| `metabolic-biomarkers` | `src/pages/Home.tsx`, Metabolic biomarkers card, 16:9 | Macro still life of three frosted optical coverslips on a travertine swatch, an amber droplet in a sealed microvial, and concentric engraved circles suggesting a biomarker assay. Shallow depth of field, one narrow sage reflection, studio sunlight across the upper half. |
| `genetic-testing` | `src/pages/Home.tsx`, Genetic testing card, 16:9 | Museum-quality brushed titanium double helix sculpture in the upper center, viewed at an oblique angle through a frosted optical glass prism. Travertine base, a slender terracotta shadow and morning caustics. Restrained scientific still life with a clear silhouette. |

## Existing optimized editorial files

Each filename below is relative to `public/assets/img/optimized/`. The slot column maps each file to its component locations and production prompt above. These are the committed fallback dimensions.

| Slot | AVIF filename | WebP filename | Dimensions |
| --- | --- | --- | --- |
| `hormone-report-review` | `hormone-report-review-v1-480.avif` | `hormone-report-review-v1-480.webp` | 480×320 |
| `hormone-report-review` | `hormone-report-review-v1-800.avif` | `hormone-report-review-v1-800.webp` | 800×533 |
| `hormone-report-review` | `hormone-report-review-v1-1200.avif` | `hormone-report-review-v1-1200.webp` | 1200×800 |
| `hormone-report-review` | `hormone-report-review-v1-1920.avif` | `hormone-report-review-v1-1920.webp` | 1920×1280 |
| `lab-listing-review` | `lab-listing-review-v1-480.avif` | `lab-listing-review-v1-480.webp` | 480×240 |
| `lab-listing-review` | `lab-listing-review-v1-800.avif` | `lab-listing-review-v1-800.webp` | 800×400 |
| `lab-listing-review` | `lab-listing-review-v1-1200.avif` | `lab-listing-review-v1-1200.webp` | 1200×600 |
| `lab-listing-review` | `lab-listing-review-v1-1920.avif` | `lab-listing-review-v1-1920.webp` | 1920×960 |
| `perimenopause-comparison` | `perimenopause-comparison-v1-480.avif` | `perimenopause-comparison-v1-480.webp` | 480×240 |
| `perimenopause-comparison` | `perimenopause-comparison-v1-800.avif` | `perimenopause-comparison-v1-800.webp` | 800×400 |
| `perimenopause-comparison` | `perimenopause-comparison-v1-1200.avif` | `perimenopause-comparison-v1-1200.webp` | 1200×600 |
| `perimenopause-comparison` | `perimenopause-comparison-v1-1920.avif` | `perimenopause-comparison-v1-1920.webp` | 1920×960 |

The legacy optimizer `scripts/optimize-images.mjs` reads `assets/img/source/hormone-report-review.png`, `assets/img/source/lab-listing-review.png`, and `assets/img/source/perimenopause-comparison.png` and writes the versioned legacy variants. Those source PNGs are ignored and absent from this checkout. Use the new delivery paths above for the replacement set.

## Brand and share assets

Use the source vector artwork for production exports to keep the brand mark crisp at small sizes. The prompts below provide slot-specific art direction for visual exploration.

| Existing path | Consumer | Dimensions | Prompt |
| --- | --- | --- | --- |
| `scripts/og-template.svg` | `scripts/gen-og.cjs` | 1200×630, 40:21 | Alabaster editorial title card with a dark sage perimeter, a single terracotta accent and open space on the left for separately typeset copy. Keep the background flat in the title region. |
| `public/og-image.png` | `index.html` and `src/lib/seo.ts`, Open Graph and Twitter | 1200×630, 40:21 | Social preview of the same editorial card, with a crisp border, high-contrast title space and minimal decoration for small feed crops. Set text in the vector source. |
| `public/favicon.svg` | `index.html` and `public/site.webmanifest` | 64×64 viewBox, 1:1 | Four simple assay bars with rounded ends, alabaster with one terracotta bar on a deep sage tile. Flat vector artwork with generous clear space. |
| `public/favicon.ico` | Browser default favicon discovery | 16×16, 32×32, 48×48 | Micro-sized version of the four-bar assay glyph. Preserve the bar spacing and square composition at 16 px. |
| `public/apple-touch-icon.png` | `index.html` and `public/site.webmanifest` | 180×180, 1:1 | Center the four assay bars in a sage home-screen tile, with broad clear space for system corner rounding. |
| `public/icon-192.png` | `public/site.webmanifest` | 192×192, 1:1 | Four crisp assay bars in a compact sage app tile. Keep the single terracotta bar distinct at launcher scale. |
| `public/icon-512.png` | `public/site.webmanifest` | 512×512, 1:1 | High-resolution export of the flat four-bar assay mark. Keep the icon geometry clear with no texture, text, or drop shadow. |
