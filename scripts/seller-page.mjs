import { parse } from 'parse5'

const variantSku = (url) => {
  const variant = new URL(url).searchParams.get('variant')
  return variant && variant + '-test'
}

// Sellers may wrap products in @graph or list them as variants of one product.
function findMetadata(html, url) {
  const base = url.split('?')[0]
  const sku = variantSku(url)
  for (const match of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let data
    try {
      data = JSON.parse(match[1])
    } catch {
      continue
    }
    for (const item of data?.['@graph'] ?? [data]) {
      for (const product of item?.hasVariant ?? [item]) {
        // A page's default variant can omit the query. Require its SKU to name that variant.
        const isDefault = product?.offers?.url === base && product.sku === sku
        if (product?.offers?.url === url || isDefault) return product.offers
      }
    }
  }
}

const attr = (node, name) => node.attrs?.find((a) => a.name === name)?.value
const text = (node) => node.value ?? (node.childNodes ?? []).map(text).join('')
function* walk(node, inCard = false) {
  yield { node, inCard }
  // Related products use cards. They say nothing about this page's own offer.
  const card = inCard || attr(node, 'data-slot') === 'product-card'
  for (const child of node.childNodes ?? []) yield* walk(child, card)
}

// Everlywell sells several tests on one page and describes only one in its metadata.
// Its product selector and buy buttons name each test by SKU.
function findSelection(html, url) {
  const sku = variantSku(url)
  if (!sku) return
  const prices = new Set()
  let buyable = false
  for (const { node, inCard } of walk(parse(html))) {
    if (inCard) continue
    if (node.tagName === 'label') {
      const parts = [...walk(node)].map((item) => item.node)
      if (!parts.some((n) => n.tagName === 'input' && attr(n, 'value') === sku)) continue
      for (const n of parts) if (attr(n, 'data-slot') === 'price-value') prices.add(text(n).trim())
    }
    if (
      node.tagName === 'button' &&
      attr(node, 'data-add-slug') === sku &&
      attr(node, 'disabled') === undefined &&
      attr(node, 'aria-disabled') !== 'true' &&
      /^add to cart$/i.test(text(node).trim())
    )
      buyable = true
  }
  // Conflicting or unusual prices need a person to look.
  const price = prices.size === 1 && [...prices][0].match(/^\$(\d+(?:\.\d{2})?)$/)?.[1]
  if (!price) return
  return {
    price: Number(price),
    priceCurrency: 'USD',
    availability: buyable ? 'https://schema.org/InStock' : undefined,
  }
}

export const findVariant = (html, url) => findMetadata(html, url) ?? findSelection(html, url)
