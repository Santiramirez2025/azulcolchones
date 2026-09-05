// app/api/admin/products/[id]/route.ts — Actualiza un producto (admin). Protegido.
// Soporta alta/edición/baja de medidas (variantes) y arregla el "precio sugerido" vacío.
import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { arsToCentavos } from '@/lib/utils/currency'
import { slugify, parseMeasure, plazaFor, normalizeMeasure } from '@/lib/catalog/measure'
import { guardAdmin } from '@/lib/admin/guard'

export const runtime = 'nodejs'

const VariantIn = z.object({
  id: z.string().optional(),
  measure: z.string().min(1).max(30),
  plaza: z.string().max(20).optional().default(''),
  // Sin .int(): los precios en pesos pueden tener decimales (el PVP ×1,30 no da
  // múltiplos de 100). arsToCentavos() redondea al guardar, así que es seguro.
  priceARS: z.number().min(0).max(50_000_000),
  priceListARS: z.number().min(0).max(80_000_000).nullable().optional(),
  stock: z.number().int().min(0).max(9999),
  available: z.boolean(),
})

const Schema = z.object({
  name: z.string().min(1).max(120),
  subtitle: z.string().max(200).optional().default(''),
  description: z.string().max(4000).optional().default(''),
  line: z.string().max(30).nullable().optional(),
  springType: z.string().max(30).nullable().optional(),
  height: z.number().int().min(0).max(100).optional(),
  warranty: z.number().int().min(0).max(20),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
  isBestSeller: z.boolean(),
  bajoPedido: z.boolean(),
  images: z.array(z.string().max(600)).max(12),
  variants: z.array(VariantIn).min(1).max(20),
})

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const denied = await guardAdmin(req)
  if (denied) return denied

  const { id } = await ctx.params

  let data: z.infer<typeof Schema>
  try {
    data = Schema.parse(await req.json())
  } catch {
    return NextResponse.json({ error: 'Datos inválidos. Revisá los campos y las medidas.' }, { status: 400 })
  }

  const measures = data.variants.map((v) => normalizeMeasure(v.measure))
  if (new Set(measures).size !== measures.length) {
    return NextResponse.json({ error: 'Hay medidas repetidas. Cada medida debe ser única.' }, { status: 400 })
  }

  const existing = await prisma.product.findUnique({
    where: { id },
    select: {
      id: true,
      slug: true,
      height: true,
      variants: { select: { id: true, _count: { select: { orderItems: true } } } },
    },
  })
  if (!existing) return NextResponse.json({ error: 'Producto no encontrado.' }, { status: 404 })

  const slug = existing.slug
  const height = data.height ?? existing.height
  const existingIds = new Set(existing.variants.map((v) => v.id))
  const incomingIds = new Set(data.variants.filter((v) => v.id && existingIds.has(v.id)).map((v) => v.id as string))
  const toRemove = existing.variants.filter((v) => !incomingIds.has(v.id))

  const priceCents = data.variants.map((v) => arsToCentavos(v.priceARS))
  const minPrice = Math.min(...priceCents)
  const listCents = data.variants.map((v) => (v.priceListARS ? arsToCentavos(v.priceListARS) : arsToCentavos(v.priceARS)))
  const minList = Math.min(...listCents)
  const discount = minList > minPrice ? Math.min(99, Math.round((1 - minPrice / minList) * 100)) : 0

  try {
    await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          name: data.name,
          subtitle: data.subtitle,
          description: data.description,
          line: data.line || null,
          springType: data.springType || null,
          height,
          warranty: data.warranty,
          isActive: data.isActive,
          isFeatured: data.isFeatured,
          isBestSeller: data.isBestSeller,
          bajoPedido: data.bajoPedido,
          images: data.images,
          image: data.images[0] ?? null,
          price: minPrice,
          originalPrice: minList > minPrice ? minList : null,
          discount,
          inStock: !data.bajoPedido,
        },
      })

      // Bajas: si la medida tiene ventas asociadas no se puede borrar (FK) → se desactiva.
      for (const r of toRemove) {
        if (r._count.orderItems > 0) {
          await tx.productVariant.update({ where: { id: r.id }, data: { isActive: false, available: false } })
        } else {
          await tx.productVariant.delete({ where: { id: r.id } })
        }
      }

      // Altas y ediciones.
      for (const v of data.variants) {
        const measure = normalizeMeasure(v.measure)
        const { length, width } = parseMeasure(measure)
        const pl = v.priceListARS ? arsToCentavos(v.priceListARS) : null
        const plaza = v.plaza || plazaFor(measure)
        const vdata = {
          sku: `${slug}-${slugify(measure)}`,
          size: plaza,
          dimensions: measure,
          measure,
          plaza,
          width,
          length,
          height,
          price: arsToCentavos(v.priceARS),
          priceList: pl,
          originalPrice: pl,
          stock: v.stock,
          available: v.available,
          inStock: v.available && v.stock > 0,
          isActive: true,
        }
        if (v.id && existingIds.has(v.id)) {
          await tx.productVariant.update({ where: { id: v.id }, data: vdata })
        } else {
          await tx.productVariant.create({ data: { ...vdata, productId: id } })
        }
      }
    })

    revalidatePath('/')
    revalidatePath('/catalogo')
    revalidatePath('/lista-precios')
    revalidatePath('/producto/[slug]', 'page')

    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('[admin] editar producto', e)
    return NextResponse.json({ error: 'No se pudo guardar. Intentá de nuevo.' }, { status: 500 })
  }
}
