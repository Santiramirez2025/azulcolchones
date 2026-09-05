// app/meta-feed/route.ts — Feed de catálogo de productos para Meta (Commerce Manager)
// y Google Merchant. Formato RSS 2.0 con namespace g:. Una entrada por MEDIDA
// (variante), con el precio REAL de la DB → Meta Ads siempre sincronizado.
// Cargar la URL https://www.azulcolchones.com/meta-feed como "Data Source" (feed
// programado) en Meta Commerce Manager → Catálogo.
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

const SITE = 'https://www.azulcolchones.com'

function xmlEscape(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function absoluteImage(img: string | null | undefined): string | null {
  if (!img) return null
  if (img.startsWith('http')) return img
  return `${SITE}${img.startsWith('/') ? '' : '/'}${img}`
}

export async function GET() {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: {
      categoryRel: true,
      variants: { where: { isActive: true }, orderBy: { price: 'asc' } },
    },
    orderBy: { name: 'asc' },
  })

  const items: string[] = []

  for (const p of products) {
    const image = absoluteImage(p.image ?? (Array.isArray(p.images) ? p.images[0] : null))
    if (!image) continue // Meta exige imagen
    const link = `${SITE}/producto/${p.slug}`
    const description = xmlEscape((p.description || p.subtitle || p.name).slice(0, 5000))
    const brand = xmlEscape(p.brand || 'Piero')
    const productType = xmlEscape(p.categoryRel?.name || p.category || 'Colchones')
    // "in stock"/"out of stock" son válidos en Meta Y Google (bajo pedido = disponible).
    const availability = p.inStock === false ? 'out of stock' : 'in stock'

    // 1 ítem por PRODUCTO. El id = slug (mismo que usa el pixel) para sobreescribir
    // los ítems viejos, sin duplicar. Precio "desde" = la medida más barata (contado).
    const minPrice = p.variants.length ? Math.min(...p.variants.map((v) => v.price)) : p.price
    const priceArs = (minPrice / 100).toFixed(2)
    const title = xmlEscape(p.name)

    items.push(
      `    <item>
      <g:id>${xmlEscape(p.slug)}</g:id>
      <g:title>${title}</g:title>
      <g:description>${description}</g:description>
      <g:link>${link}</g:link>
      <g:image_link>${xmlEscape(image)}</g:image_link>
      <g:availability>${availability}</g:availability>
      <g:condition>new</g:condition>
      <g:brand>${brand}</g:brand>
      <g:price>${priceArs} ARS</g:price>
      <g:product_type>${productType}</g:product_type>
      <g:google_product_category>2696</g:google_product_category>
      <g:identifier_exists>no</g:identifier_exists>
    </item>`,
    )
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Azul Colchones — Catálogo Piero</title>
    <link>${SITE}</link>
    <description>Colchones, sommiers y accesorios Piero. Distribuidor oficial en Villa María.</description>
${items.join('\n')}
  </channel>
</rss>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
