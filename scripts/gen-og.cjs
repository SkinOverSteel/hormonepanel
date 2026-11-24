// Export the SVG artwork as a PNG for social crawlers.
const { resolve } = require('node:path')
const sharp = require('sharp')

sharp(resolve(__dirname, 'og-template.svg'))
  .png({ palette: true, colours: 96, dither: 0 })
  .toFile(resolve(__dirname, '../public/og-image.png'))
  .then(({ width, height, size }) => console.log(`gen-og: ${width}×${height}, ${size} bytes`))
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
