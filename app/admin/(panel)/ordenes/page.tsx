// app/admin/(panel)/ordenes/page.tsx — Lista de pedidos (ventas).
import Link from 'next/link'
import { Search, ChevronRight } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import { formatARS } from '@/lib/utils/currency'
import { orderStatusMeta, paymentMeta } from './_status'
import type { Prisma } from '@prisma/client'

export const dynamic = 'force-dynamic'

// order.total / subtotal / orderItem.price se guardan en PESOS en el checkout.

function fmtDate(d: Date) {
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}

export default async function OrdenesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const q = ((await searchParams).q ?? '').trim()

  const where: Prisma.OrderWhereInput = q
    ? {
        OR: [
          { orderNumber: { contains: q, mode: 'insensitive' } },
          { customerName: { contains: q, mode: 'insensitive' } },
          { customerEmail: { contains: q, mode: 'insensitive' } },
        ],
      }
    : {}

  let orders
  let paidCount = 0
  try {
    ;[orders, paidCount] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: 100,
        include: { items: { include: { product: { select: { name: true } } } } },
      }),
      prisma.order.count({ where: { paymentStatus: 'paid' } }),
    ])
  } catch {
    return <p className="text-lg text-zinc-400">No se pudieron cargar los pedidos. Reintentá.</p>
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-3xl font-black">Pedidos</h1>
        <p className="text-base text-zinc-400">
          {orders.length} mostrados · <span className="font-semibold text-emerald-400">{paidCount} pagados</span>
        </p>
      </div>

      <form action="/admin/ordenes" method="get" className="mb-5">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-500" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Buscar por cliente o N° de pedido…"
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 py-2.5 pl-11 pr-3 text-base text-white outline-none focus:border-blue-500"
          />
        </div>
      </form>

      {orders.length === 0 ? (
        <p className="rounded-2xl border border-zinc-800 bg-zinc-900/40 px-4 py-10 text-center text-base text-zinc-500">
          {q ? 'No hay pedidos que coincidan.' : 'Todavía no hay pedidos.'}
        </p>
      ) : (
        <div className="space-y-2.5">
          {orders.map((o) => {
            const totalItems = o.items.reduce((n, it) => n + it.quantity, 0)
            const pay = paymentMeta(o.paymentStatus)
            const st = orderStatusMeta(o.status)
            return (
              <Link
                key={o.id}
                href={`/admin/ordenes/${o.id}`}
                className="flex items-center gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4 hover:border-zinc-700 hover:bg-zinc-900"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-bold text-white">{o.customerName}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${pay.badge}`}>{pay.label}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${st.badge}`}>{st.label}</span>
                  </div>
                  <p className="mt-0.5 text-sm text-zinc-500">
                    <span className="font-mono">{o.orderNumber}</span> · {fmtDate(o.createdAt)} · {totalItems}{' '}
                    {totalItems === 1 ? 'artículo' : 'artículos'}
                  </p>
                </div>
                <span className="shrink-0 text-lg font-black">{formatARS(o.total)}</span>
                <ChevronRight className="h-6 w-6 shrink-0 text-zinc-600" />
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
