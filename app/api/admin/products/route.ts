// app/api/admin/products/route.ts — Crea un producto nuevo (admin). Protegido.
import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { arsToCentavos } from '@/lib/utils/currency'
import { slugify, parseMeasure, plazaFor, normalizeMeasure } from '@/lib/catalog/measure'
import { guardAdmin } from '@/lib/admin/guard'

export const runtime = 'nodejs'

const VariantIn = z.object({
  measure: z.string().min(1).max(30),
  plaza: z.string().max(20).optional().default(''),
  priceARS: z.number().min(0).max(50_000_000),
  priceListARS: z.number().min(0).max(80_000_000).nullable().optional(),
  stock: z.number().int().min(0).max(9999).default(0),
})

const CreateSchema = z.object({
  name: z.string().min(2).max(120),
  categorySlug: z.string().min(1).max(40),
  subtitle: z.string().max(200).optional().default(''),
  description: z.string().max(4000).optional().default(''),
  line: z.string().max(30).nullable().optional(),
  springType: z.string().max(30).nullable().optional(),
  height: z.number().int().min(0).max(100).optional().default(25),
  warranty: z.number().int().min(0).max(20).optional().default(5),
  isActive: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
  isBestSeller: z.boolean().optional().default(false),
  bajoPedido: z.boolean().optional().default(false),
  badge: z.string().max(20).nullable().optional(),
  images: z.array(z.string().max(600)).max(12).optional().default([]),
  variants: z.array(VariantIn).min(1).max(20),
})

export async function POST(req: NextRequest) {
  const denied = await guardAdmin(req)
  if (denied) return denied

  let data: z.infer<typeof CreateSchema>
  try {
    data = CreateSchema.parse(await req.json())
  } catch {
    return NextResponse.json(
      { error: 'Faltan datos o son inválidos. Revisá el nombre, la categoría y al menos una medida con precio.' },
      { status: 400 },
    )
  }

  // Medidas únicas dentro del producto (constraint @@unique([productId, dimensions])).
  const measures = data.variants.map((v) => normalizeMeasure(v.measure))
  if (new Set(measures).size !== measures.length) {
    return NextResponse.json({ error: 'Hay medidas repetidas. Cada medida debe ser única.' }, { status: 400 })
  }

  const cat = await prisma.category.findUnique({ where: { slug: data.categorySlug } })
  if (!cat) return NextResponse.json({ error: 'La categoría elegida no existe.' }, { status: 400 })

  // Slug único.
  const base = slugify(data.name) || 'producto'
  let slug = base
  for (let i = 2; await prisma.product.findUnique({ where: { slug } }); i++) slug = `${base}-${i}`

  const priceCents = data.variants.map((v) => arsToCentavos(v.priceARS))
  const minPrice = Math.min(...priceCents)
  const listCents = data.variants.map((v) => (v.priceListARS ? arsToCentavos(v.priceListARS) : arsToCentavos(v.priceARS)))
  const minList = Math.min(...listCents)
  const discount = minList > minPrice ? Math.min(99, Math.round((1 - minPrice / minList) * 100)) : 0

  try {
    const product = await prisma.product.create({
      data: {
        name: data.name,
        slug,
        sku: slug,
        subtitle: data.subtitle,
        description: data.description,
        category: cat.slug,
        categoryId: cat.id,
        brand: 'Piero',
        line: data.line || null,
        springType: data.springType || null,
        height: data.height,
        warranty: data.warranty,
        price: minPrice,
        originalPrice: minList > minPrice ? minList : null,
        discount,
        isActive: data.isActive,
        isFeatured: data.isFeatured,
        isBestSeller: data.isBestSeller,
        bajoPedido: data.bajoPedido,
        inStock: !data.bajoPedido,
        isPremium: data.line === 'premium' || data.line === 'ultra',
        badge: data.badge || null,
        images: data.images,
        image: data.images[0] ?? null,
        metaTitle: `${data.name} Piero — Azul Colchones`,
        metaDescription: (data.description || data.name).slice(0, 160),
        variants: {
          create: data.variants.map((v) => {
            const measure = normalizeMeasure(v.measure)
            const { length, width } = parseMeasure(measure)
            const pl = v.priceListARS ? arsToCentavos(v.priceListARS) : null
            const plaza = v.plaza || plazaFor(measure)
            return {
              sku: `${slug}-${slugify(measure)}`,
              size: plaza,
              dimensions: measure,
              measure,
              plaza,
              width,
              length,
              height: data.height,
              price: arsToCentavos(v.priceARS),
              priceList: pl,
              originalPrice: pl,
              stock: v.stock,
              inStock: v.stock > 0 && !data.bajoPedido,
              available: true,
              isActive: true,
            }
          }),
        },
      },
      select: { id: true },
    })

    revalidatePath('/')
    revalidatePath('/catalogo')
    revalidatePath('/lista-precios')

    return NextResponse.json({ ok: true, id: product.id })
  } catch (e) {
    console.error('[admin] crear producto', e)
    return NextResponse.json({ error: 'No se pudo crear el producto. Intentá de nuevo.' }, { status: 500 })
  }
}
