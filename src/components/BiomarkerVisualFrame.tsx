import { useState } from 'react'

const WIDTHS = [480, 800, 1200, 1920]
const EDITORIAL_FILES = new Set(__EDITORIAL_IMAGES__)
const LEGACY_ROOT = '/assets/img/optimized'

type Motif = 'dna' | 'cell' | 'range'

type Artwork = {
  slot: string
  height: number
  alt?: string
  legacy?: { height: number; alt?: string }
}

type Props = {
  motif: Motif
  marker: string
  detail: string
  artwork?: Artwork
  sizes: string
  priority?: boolean
  wide?: boolean
  className?: string
}

function BiomarkerMotif({ motif, className }: { motif: Motif; className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {motif === 'dna' && <>
        <path d="M27 9c0 35 42 43 42 78M69 9c0 35-42 43-42 78" />
        <path d="M29 17h38M32 26h32M39 36h18M39 60h18M32 70h32M29 79h38" />
      </>}
      {motif === 'cell' && <>
        <circle cx="48" cy="48" r="35" />
        <circle cx="48" cy="48" r="27" strokeDasharray="2 4" />
        <circle cx="48" cy="48" r="15" />
        <circle cx="48" cy="48" r="5" />
        <circle cx="48" cy="13" r="3" fill="currentColor" />
        <circle cx="78" cy="65" r="3" fill="currentColor" />
      </>}
      {motif === 'range' && <>
        <path d="M13 28h70M13 48h70M13 68h70M13 23v10m0 10v10m0 10v10m70-50v10m0 10v10m0 10v10" />
        <circle cx="37" cy="28" r="4" fill="currentColor" />
        <circle cx="62" cy="48" r="4" fill="currentColor" />
        <circle cx="49" cy="68" r="4" fill="currentColor" />
      </>}
    </svg>
  )
}

function ResponsiveArt({ artwork, sizes, priority }: { artwork: Artwork; sizes: string; priority: boolean }) {
  const [failed, setFailed] = useState<'editorial' | 'legacy'>()
  const variants = (format: 'avif' | 'webp') =>
    WIDTHS.filter((width) => EDITORIAL_FILES.has(`${artwork.slot}-${width}.${format}`))
  const webp = variants('webp')
  const useEditorial = webp.length > 0 && !failed
  const legacy = artwork.legacy
  if (!useEditorial && (!legacy || failed === 'legacy')) return null

  const stem = useEditorial ? `/images/${artwork.slot}` : `${LEGACY_ROOT}/${artwork.slot}-v1`
  const srcSet = (format: 'avif' | 'webp') =>
    (useEditorial ? variants(format) : WIDTHS).map((width) => `${stem}-${width}.${format} ${width}w`).join(', ')
  const avif = srcSet('avif')
  const priorityAttribute = priority ? { fetchpriority: 'high' } : {}

  return (
    <picture key={stem} className="absolute inset-0">
      {avif && <source type="image/avif" srcSet={avif} sizes={sizes} />}
      <img
        src={`${stem}-${useEditorial ? webp[0] : 480}.webp`}
        srcSet={srcSet('webp')}
        sizes={sizes}
        width={1200}
        height={useEditorial ? artwork.height : legacy?.height}
        alt={(useEditorial ? artwork.alt : legacy?.alt) ?? ''}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        {...priorityAttribute}
        onError={() => setFailed(useEditorial ? 'editorial' : 'legacy')}
        className="h-full w-full object-cover"
      />
    </picture>
  )
}

export function BiomarkerVisualFrame({
  motif, marker, detail, artwork, sizes, priority = false, wide = false, className = '',
}: Props) {
  return (
    <figure className={`biomarker-frame relative isolate m-0 overflow-hidden rounded-3xl border border-line ${wide ? 'aspect-video' : 'aspect-[4/3]'} ${className}`}>
      <BiomarkerMotif motif={motif} className="absolute left-[33%] top-[5%] w-[34%] text-botanical" />
      {artwork && <ResponsiveArt key={artwork.slot} artwork={artwork} sizes={sizes} priority={priority} />}
      <figcaption className="biomarker-glass absolute bottom-2 left-2 right-2 flex items-center gap-2 rounded-xl border border-white/80 px-2.5 py-1.5 shadow-sm sm:bottom-3 sm:left-3 sm:right-3 sm:gap-3">
        <BiomarkerMotif motif={motif} className="size-8 shrink-0 rounded-lg bg-clinical-wash p-1 text-botanical" />
        <div className="min-w-0 text-xs leading-tight">
          <span className="block font-medium text-clinical-dark">Illustrative preview</span>
          <span className="block font-semibold text-ink">{marker}</span>
          <span className="block text-ink-soft">{detail}</span>
        </div>
      </figcaption>
    </figure>
  )
}
