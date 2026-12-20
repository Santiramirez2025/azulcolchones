import { getCatalogProducts } from '@/lib/api/products'

const site = 'https://www.azulcolchones.com'
export const dynamic = 'force-dynamic'

function xml(value: string) {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}

function imageUrl(value?: string | null) {
  if (!value) return null
  try {
    const url = new URL(value, site)
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null
  } catch {
    return null
  }
}

export async function GET() {
  const products = await getCatalogProducts()
  const items = products.flatMap(product => {
    const image = [product.image, ...product.images].map(imageUrl).find(Boolean)
    if (!image) return []
    const description = product.description.replace(/<[^>]*>/g, '').trim() || product.subtitle || product.name
    const url = new URL('/producto/' + encodeURIComponent(product.slug), site)
    const variants = product.variants.length ? product.variants : [null]

    return variants.flatMap(variant => {
      const price = variant?.price ?? product.price
      if (!Number.isFinite(price) || price <= 0 || (variant && !variant.available)) return []
      const id = variant?.sku ?? product.sku ?? product.id
      const title = variant ? product.name + ' ' + (variant.measure ?? variant.dimensions) : product.name
      const link = new URL(url)
      if (variant) link.searchParams.set('variant', variant.sku)
      const inStock = product.inStock && (variant?.stock ?? product.stock) > 0
      const group = product.variants.length > 1 && variant
        ? '<g:item_group_id>' + xml(product.id) + '</g:item_group_id><g:size>' + xml(variant.measure ?? variant.dimensions) + '</g:size>'
        : ''

      return `<item>
  <g:id>${xml(id)}</g:id>
  <g:title>${xml(title.slice(0, 150))}</g:title>
  <g:description>${xml(description.slice(0, 5000))}</g:description>
  <g:link>${xml(link.href)}</g:link>
  <g:image_link>${xml(image)}</g:image_link>
  <g:availability>${inStock ? 'in_stock' : 'out_of_stock'}</g:availability>
  <g:price>${(price / 100).toFixed(2)} ARS</g:price>
  <g:brand>${xml(product.brand)}</g:brand>
  <g:condition>new</g:condition>
  ${group}
</item>`
    })
  })

  if (!items.length) return new Response('Catálogo no disponible', { status: 503 })

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel><title>Azul Colchones</title><link>${site}</link><description>Catálogo Azul Colchones</description>
${items.join('\n')}
</channel></rss>`, {
    headers: { 'Content-Type': 'application/rss+xml; charset=UTF-8', 'Cache-Control': 'public, s-maxage=300' },
  })
}
