// app/api/search-suggestions/route.ts — Índice liviano de productos para el
// autocompletado del buscador del header. Se baja UNA vez y se filtra local
// (instantáneo, sin llamada por tecla). Fuente única: la DB.
import { prisma } from '@/lib/prisma'

export const revalidate = 3600

// Mismos 3 combos que muestra el catálogo (los otros están ocultos).
const COMBOS_VISIBLES = ['Combo Foam 1 plaza', 'Combo Foam 2 plazas', 'Combo Smart Tech Queen']

export async function GET() {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    select: { name: true, slug: true, image: true, images: true, category: true, price: true },
    orderBy: { name: 'asc' },
  })

  const data = products
    .filter((p) => (p.category || '').toLowerCase() !== 'combos' || COMBOS_VISIBLES.includes(p.name))
    .map((p) => ({
      name: p.name,
      slug: p.slug,
      image: p.image || (Array.isArray(p.images) ? (p.images[0] as string) : null),
      category: p.category,
      price: Math.round(p.price / 100), // centavos → pesos
    }))

  return Response.json(data, {
    headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
  })
}
