import { useCallback, useState } from 'react'
import { MARKER_PREVIEWS, type GenomicMarkerPreview, type MarkerPreviewId } from '../data/homepage'

const WIDTHS = [480, 800, 1200, 1920]
const EDITORIAL_FILES = new Set(__EDITORIAL_IMAGES__)
const LEGACY_ROOT = '/assets/img/optimized'

type Motif = 'dna' | 'blood' | 'rhythm'

type Artwork = {
  slot: string
  height: number
  fallbackSlot?: string
  alt?: string
  legacy?: { height: number; alt?: string }
}

type Props = {
  motif: Motif
  example: MarkerPreviewId
  artwork?: Artwork
  sizes?: string
  priority?: boolean
  wide?: boolean
  className?: string
}

function BiomarkerMotif({ motif, className }: { motif: Motif; className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {motif === 'dna' && <>
        <path d="M26 9c0 34 44 44 44 78M70 9c0 34-44 44-44 78M27 17h42M31 28h34M39 39h18M39 57h18M31 68h34M27 79h42" />
        <path d="M12 17v62M84 17v62M8 27h8m-8 21h8M8 69h8m64-42h8m-8 21h8m-8 21h8" strokeDasharray="2 4" />
      </>}
      {motif === 'blood' && <>
        <path d="M40 9C32 24 20 33 20 48a20 20 0 0 0 40 0C60 33 48 24 40 9Z" />
        <path d="M28 47a12 12 0 0 0 8 12M59 47l25 12-11 24-35 3 9-21m12-18 1 26 24-14M38 86l22-13 13 10" />
      </>}
      {motif === 'rhythm' && <>
        <path d="M8 48h80M17 19v58M34 19v58M51 19v58M68 19v58M85 19v58" strokeDasharray="2 5" />
        <path d="M8 58c10 0 12-7 16-15s9-17 16-17c14 0 10 42 25 42 10 0 14-12 23-12" />
        <circle cx="40" cy="26" r="3" fill="currentColor" />
      </>}
    </svg>
  )
}

function ResponsiveArt({ artwork, sizes, priority }: { artwork: Artwork; sizes: string; priority: boolean }) {
  const [failed, setFailed] = useState<'editorial' | 'legacy'>()
  const [loadedStem, setLoadedStem] = useState<string>()
  const available = (slot: string, format: 'avif' | 'webp') =>
    WIDTHS.filter((width) => EDITORIAL_FILES.has(`${slot}-${width}.${format}`))
  const slot = artwork.fallbackSlot && available(artwork.slot, 'webp').length === 0
    ? artwork.fallbackSlot
    : artwork.slot
  const variants = (format: 'avif' | 'webp') => available(slot, format)
  const webp = variants('webp')
  const useEditorial = webp.length > 0 && !failed
  const legacy = artwork.legacy

  const stem = useEditorial ? `/images/${slot}` : `${LEGACY_ROOT}/${artwork.fallbackSlot ?? artwork.slot}-v1`
  const srcSet = (format: 'avif' | 'webp') =>
    (useEditorial ? variants(format) : WIDTHS).map((width) => `${stem}-${width}.${format} ${width}w`).join(', ')
  const avif = srcSet('avif')

  // A cached image can finish before React hydrates the prerendered markup.
  const inspectImage = useCallback((img: HTMLImageElement | null) => {
    if (!img?.complete || !img.currentSrc) return
    if (img.naturalWidth) setLoadedStem(stem)
    else setFailed(useEditorial ? 'editorial' : 'legacy')
  }, [stem, useEditorial])

  if (!useEditorial && (!legacy || failed === 'legacy')) return null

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
        fetchPriority={priority ? 'high' : undefined}
        ref={inspectImage}
        onLoad={() => setLoadedStem(stem)}
        onError={() => {
          setLoadedStem(undefined)
          setFailed(useEditorial ? 'editorial' : 'legacy')
        }}
        className={`h-full w-full object-cover ${loadedStem === stem ? '' : 'opacity-0'}`}
      />
    </picture>
  )
}

function GenomicReadout({ preview }: { preview: GenomicMarkerPreview }) {
  const [focused, setFocused] = useState(false)
  const labels = ['Report entry', 'Interpretation']
  const descriptions = [preview.reportCopy, preview.interpretationCopy]
  const badgeLabels = ['Gene identifier', 'Context required']
  const active = Number(focused)
  return (
    <>
      <div role="group" aria-label={`${preview.name} example views`} className="mt-2 grid grid-cols-2 gap-1.5">
        {labels.map((label, index) => (
          <button
            key={label}
            type="button"
            aria-pressed={active === index}
            onClick={() => setFocused(index === 1)}
            className="min-h-11 rounded-lg border border-control px-1.5 py-1 text-xs font-semibold text-ink hover:bg-paper aria-pressed:border-clinical-dark aria-pressed:bg-clinical-dark aria-pressed:text-white"
          >
            {label}
          </button>
        ))}
      </div>
      <div aria-hidden="true" className="mt-3">
        <div className="grid justify-items-start">
          {badgeLabels.map((label, index) => (
            <span key={label} className={`col-start-1 row-start-1 rounded-full border border-clinical-dark bg-clinical-wash px-2 py-1 text-xs font-semibold text-clinical-dark ${index === active ? '' : 'invisible'}`}>
              {label}
            </span>
          ))}
        </div>
        <div className="mt-1.5 grid text-xs leading-relaxed text-ink">
          {descriptions.map((description, index) => (
            <p key={description} className={`col-start-1 row-start-1 ${index === active ? '' : 'invisible'}`}>
              {description}
            </p>
          ))}
        </div>
      </div>
      <p role="status" className="sr-only">
        {badgeLabels[active]}. {descriptions[active]}
      </p>
    </>
  )
}

function ExampleReadout({ example }: Pick<Props, 'example'>) {
  const preview = MARKER_PREVIEWS[example]

  if (preview.kind === 'genomic') {
    return <GenomicReadout preview={preview} />
  }

  return (
    <>
      <div
        role="img"
        aria-label={preview.rangeAriaLabel}
        className="mt-3"
      >
        <svg aria-hidden="true" viewBox="0 0 200 18" preserveAspectRatio="none" className="block h-4 w-full">
          <rect x="1" y="4" width="198" height="10" rx="5" className="fill-card stroke-control" strokeWidth="1.5" />
          <rect x="39" y="4" width="115" height="10" rx="5" className="fill-botanical/35" />
          <rect x="91" y="4" width="43" height="10" rx="5" className="fill-botanical" />
          <line x1="72" x2="72" y1="1" y2="17" className="stroke-ink" strokeWidth="2.5" />
        </svg>
        <div className="mt-1.5 flex justify-between gap-2 text-[11px] font-medium text-ink-muted">
          <span>Lab reference range</span>
          <span>Narrower target</span>
        </div>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-ink">{preview.note}</p>
      <p className="mt-1 text-xs leading-relaxed text-ink-soft">{preview.labCopy}</p>
      <p className="text-xs leading-relaxed text-ink-soft">{preview.targetCopy}</p>
    </>
  )
}

export function BiomarkerShowcaseCard({
  motif, example, artwork, sizes = '100vw', priority = false, wide = false, className = '',
}: Props) {
  return (
    <figure className={`m-0 min-w-0 ${className}`}>
      <div className={`biomarker-frame relative isolate overflow-hidden rounded-3xl border border-line ${wide ? 'aspect-video' : 'aspect-4/3'}`}>
        <BiomarkerMotif motif={motif} className="absolute left-[33%] top-[5%] w-[34%] text-clinical-dark" />
        {artwork && <ResponsiveArt key={artwork.slot} artwork={artwork} sizes={sizes} priority={priority} />}
      </div>
      <figcaption className="biomarker-glass relative mx-2 -mt-10 rounded-2xl border border-control/50 p-3 shadow-xs sm:mx-3">
        <div className="flex items-center gap-2.5">
          <BiomarkerMotif motif={motif} className="size-9 shrink-0 rounded-lg bg-clinical-wash p-1 text-clinical-dark" />
          <div className="min-w-0">
            <span className="block text-xs font-medium text-clinical-dark">Illustrative example</span>
            <span className="block text-sm font-semibold text-ink">{MARKER_PREVIEWS[example].name}</span>
          </div>
        </div>
        <ExampleReadout key={example} example={example} />
      </figcaption>
    </figure>
  )
}
