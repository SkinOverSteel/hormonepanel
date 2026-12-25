import { describe, expect, it } from 'vitest'
import { findVariant } from '../scripts/seller-page.mjs'

const base = 'https://www.everlywell.com/products/mens-health-test/'
const url = base + '?variant=testosterone'
const inStock = 'https://schema.org/InStock'
const metadata = (sku: string, price: number) =>
  '<script type="application/ld+json">' +
  JSON.stringify({ '@graph': [{ '@type': 'Product', sku, offers: { url: base, price, priceCurrency: 'USD', availability: inStock } }] }) +
  '</script>'
const option = (sku: string, price: string) =>
  `<label><input type="radio" value="${sku}"><span data-slot="price-value">${price}</span></label>`
const button = (sku: string, attrs = '', label = 'Add to cart') =>
  `<button data-add-slug="${sku}" ${attrs}><span>${label}</span></button>`
const other = metadata('mens-health-test', 249) + option('mens-health-test', '$249')

describe('seller page offers', () => {
  it('reads the selected test when metadata covers only another one', () => {
    const html = other + option('testosterone-test', '$69') + button('testosterone-test')
    expect(findVariant(html, url)).toEqual({ price: 69, priceCurrency: 'USD', availability: inStock })
  })

  it('prefers metadata for the exact variant', () => {
    const html = metadata('testosterone-test', 79) + option('testosterone-test', '$69') + button('testosterone-test')
    expect(findVariant(html, url)?.price).toBe(79)
  })

  it('never borrows the price or stock of another test or a related product card', () => {
    expect(findVariant(other + button('mens-health-test'), url)).toBeUndefined()
    const card = '<article data-slot="product-card">' + option('testosterone-test', '$69') + button('testosterone-test') + '</article>'
    expect(findVariant(other + card, url)).toBeUndefined()
    expect(findVariant(option('testosterone-test', '$69') + card, url)?.availability).toBeUndefined()
  })

  it.each([
    ['missing', ''],
    ['disabled', button('testosterone-test', 'disabled')],
    ['aria-disabled', button('testosterone-test', 'aria-disabled="true"')],
    ['relabelled', button('testosterone-test', '', 'Notify me')],
  ])('does not report stock when the buy button is %s', (_, html) => {
    const offer = findVariant(option('testosterone-test', '$69') + html, url)
    expect(offer?.price).toBe(69)
    expect(offer?.availability).toBeUndefined()
  })

  it('reports nothing when prices conflict or no variant is named', () => {
    const html = option('testosterone-test', '$69') + option('testosterone-test', '$79') + button('testosterone-test')
    expect(findVariant(html, url)).toBeUndefined()
    expect(findVariant(option('testosterone-test', '$69'), base)).toBeUndefined()
  })
})
