import { mkdir, readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const source = new URL('../assets/img/source/', import.meta.url)
const output = new URL('../public/assets/img/optimized/', import.meta.url)
const revision = process.argv[2] ?? 'v1'
if (!/^v[1-9]\d*$/.test(revision)) throw new Error('Use a revision such as v1 or v2.')

const widths = [480, 800, 1200, 1920]
const images = [
  { name: 'hormone-report-review', ratio: 3 / 2, budget: 150_000 },
  { name: 'lab-listing-review', ratio: 2, budget: 30_000 },
  { name: 'perimenopause-comparison', ratio: 2, budget: 30_000 },
]
const formats = [
  { extension: 'avif', encode: (image, quality) => image.avif({ quality, effort: 6 }) },
  { extension: 'webp', encode: (image, quality) => image.webp({ quality, effort: 6 }) },
]

const requested = process.argv[3]
const selected = requested ? images.filter(({ name }) => name === requested) : images
if (!selected.length) throw new Error(`Unknown image: ${requested}`)

const variants = []
for (const { name, ratio, budget } of selected) {
  const original = await readFile(new URL(`${name}.png`, source))
  for (const width of widths) {
    const height = Math.round(width / ratio)
    for (const { extension, encode } of formats) {
      const filename = `${name}-${revision}-${width}.${extension}`
      const destination = new URL(filename, output)
      const image = sharp(original).rotate().resize(width, height, { fit: 'cover' }).toColourspace('srgb')
      let buffer
      let quality = 84
      for (; quality >= 12; quality -= 6) {
        buffer = await encode(image.clone(), quality).toBuffer()
        if (buffer.length <= budget) break
      }
      if (!buffer || buffer.length > budget) throw new Error(`${filename} exceeds ${budget} bytes.`)

      const previous = await readFile(destination).catch((error) => {
        if (error.code !== 'ENOENT') throw error
      })
      if (previous && !previous.equals(buffer)) {
        throw new Error(`${filename} already exists with different bytes. Use a new revision for changed assets.`)
      }
      variants.push({ destination, buffer, filename, width, height, budget, quality })
    }
  }
}

await mkdir(output, { recursive: true })
for (const { destination, buffer } of variants) await writeFile(destination, buffer)
console.table(variants.map(({ filename, width, height, buffer, budget, quality }) => ({
  variant: filename,
  dimensions: `${width}×${height}`,
  bytes: buffer.length,
  budget,
  quality,
})))
