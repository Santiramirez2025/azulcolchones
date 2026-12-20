import { connection } from 'next/server'
// app/lista-precios/page.tsx — Lista de precios DB-driven (misma fuente que el catálogo).
import type { Metadata } from 'next'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { centavosToARS, formatARS } from '@/lib/utils/currency'
import { TEXTO_CUOTAS } from '@/lib/utils/pricing'
import { Button, WhatsAppButton } from '@/components/ds'

export const revalidate = 3600

const SITE = 'https://azulcolchones.com'

export const metadata: Metadata = {
  title: 'Lista de precios Piero | Azul Colchones Villa María',
  description:
    'Lista de precios completa de colchones, sommiers, almohadas y protectores Piero. Precio directo de fábrica, hasta 12 cuotas con tarjeta. Distribuidor oficial en Villa María.',
  alternates: { canonical: `${SITE}/lista-precios` },
}

const CATEGORY_ORDER = ['colchones', 'sommiers', 'protectores', 'almohadas'] as const

// PROVISORIO: en la lista de precios, la categoría Combos muestra solo estos 3
// (mismo criterio que home y catálogo). Para mostrar todos, borrar el filtro de abajo.
const COMBOS_LISTA = ['Combo Foam 1 plaza', 'Combo Foam 2 plazas', 'Combo Smart Tech Queen']

async function getData() {
  const categories = await prisma.category.findMany({
    orderBy: { order: 'asc' },
    include: {
      products: {
        where: { isActive: true },
        orderBy: [{ isBestSeller: 'desc' }, { price: 'asc' }],
        include: {
          variants: {
            where: { isActive: true },
            orderBy: [{ isDefault: 'desc' }, { price: 'asc' }],
          },
        },
      },
    },
  })
  return categories
    .map((c) =>
      c.slug === 'combos'
        ? { ...c, products: c.products.filter((p) => COMBOS_LISTA.includes(p.name)) }
        : c,
    )
    .filter((c) => c.products.length > 0)
    .sort(
      (a, b) =>
        CATEGORY_ORDER.indexOf(a.slug as (typeof CATEGORY_ORDER)[number]) -
        CATEGORY_ORDER.indexOf(b.slug as (typeof CATEGORY_ORDER)[number]),
    )
}

export default async function ListaPreciosPage() {
  if (!process.env.DATABASE_URL) await connection()

  const categories = await getData()
  const totalProducts = categories.reduce((s, c) => s + c.products.length, 0)

  return (
    <main className="min-h-screen bg-white text-ink">
      {/* Header */}
      <header className="border-b border-line bg-surface-soft px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl text-center">
          <span className="inline-block rounded-full bg-brand-soft px-3 py-1 text-xs font-bold uppercase tracking-wide text-brand-ink">
            Distribuidor oficial Piero
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Lista de precios</h1>
          <p className="mx-auto mt-3 max-w-2xl text-ink-muted">
            Precio directo de fábrica · hasta 12 cuotas con tarjeta · entrega con stock en Villa
            María y Villa Nueva. {totalProducts} productos.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button href="/catalogo" size="md">Ver catálogo con fotos</Button>
            <WhatsAppButton size="md" message="Hola! Quiero consultar por la lista de precios">Consultar por WhatsApp</WhatsAppButton>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        {categories.map((cat) => (
          <section key={cat.id} className="mb-12">
            <div className="mb-4 flex items-center gap-2 border-b border-line pb-2">
              <span className="text-2xl">{cat.emoji}</span>
              <h2 className="font-display text-xl font-bold sm:text-2xl">{cat.name}</h2>
              <span className="ml-auto text-sm text-ink-subtle">{cat.products.length} modelos</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {cat.products.map((p) => {
                const min = p.variants.length ? Math.min(...p.variants.map((v) => v.price)) : p.price
                return (
                  <div key={p.id} className="overflow-hidden rounded-xl2 border border-line bg-surface shadow-card">
                    <div className="flex items-center justify-between gap-2 border-b border-line bg-surface-soft px-4 py-3">
                      <div className="min-w-0">
                        <Link href={`/producto/${p.slug}`} className="block truncate font-semibold text-ink hover:text-brand">
                          {p.name}
                        </Link>
                        {p.subtitle && <p className="truncate text-xs text-ink-subtle">{p.subtitle}</p>}
                      </div>
                      {p.bajoPedido ? (
                        <span className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">Bajo pedido</span>
                      ) : p.isBestSeller ? (
                        <span className="shrink-0 rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand-ink">Más vendido</span>
                      ) : null}
                    </div>

                    <table className="w-full text-sm">
                      <tbody>
                        {p.variants.map((v) => (
                          <tr key={v.id} className="border-t border-line">
                            <td className="px-4 py-2.5 text-ink-muted">
                              {v.measure ?? v.dimensions}
                              {v.plaza && <span className="ml-1 text-xs text-ink-subtle">· {v.plaza}</span>}
                            </td>
                            <td className="px-4 py-2.5 text-right font-semibold text-ink tabular-nums">
                              {formatARS(centavosToARS(v.price))}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    <p className="border-t border-line px-4 py-2.5 text-xs text-ink-subtle">
                      Desde {formatARS(centavosToARS(min))} · {TEXTO_CUOTAS.toLowerCase()}
                    </p>
                  </div>
                )
              })}
            </div>
          </section>
        ))}

        <p className="mt-8 text-center text-xs text-ink-subtle">
          Precios de lista Exclusivos Piero. Sujetos a modificación sin previo aviso. Consultá
          disponibilidad por WhatsApp: +54 9 3534 09-6566.
        </p>
      </div>
    </main>
  )
}
