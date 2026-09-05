// app/admin/(panel)/page.tsx — Inicio del panel: analíticas REALES de la DB.
// Diseño senior-friendly: números grandes, lenguaje simple, colores claros.
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { formatARS } from '@/lib/utils/currency'
import {
  ShoppingBag,
  Users,
  DollarSign,
  Receipt,
  TrendingUp,
  TrendingDown,
  Package,
  ArrowRight,
} from 'lucide-react'

export const dynamic = 'force-dynamic'

async function getStats() {
  const now = new Date()
  const startMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const startPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)

  const [
    revMonth,
    revPrev,
    ordersByStatus,
    leadsMonth,
    topItems,
    recentOrders,
    activeProducts,
  ] = await Promise.all([
    // Ventas pagadas de ESTE mes (total en pesos) + cantidad
    prisma.order.aggregate({
      where: { paymentStatus: 'paid', createdAt: { gte: startMonth } },
      _sum: { total: true },
      _count: true,
    }),
    // Ventas pagadas del mes ANTERIOR (para comparar)
    prisma.order.aggregate({
      where: { paymentStatus: 'paid', createdAt: { gte: startPrevMonth, lt: startMonth } },
      _sum: { total: true },
    }),
    // Pedidos de este mes agrupados por estado de pago
    prisma.order.groupBy({
      by: ['paymentStatus'],
      where: { createdAt: { gte: startMonth } },
      _count: true,
    }),
    // Consultas (leads) de este mes
    prisma.lead.count({ where: { createdAt: { gte: startMonth } } }),
    // Productos más vendidos (histórico, solo pedidos pagados)
    prisma.orderItem.groupBy({
      by: ['productId'],
      where: { order: { paymentStatus: 'paid' } },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    }),
    // Últimos pedidos
    prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 6,
      select: {
        id: true,
        orderNumber: true,
        customerName: true,
        total: true,
        paymentStatus: true,
        createdAt: true,
      },
    }),
    prisma.product.count({ where: { isActive: true } }),
  ])

  const ids = topItems.map((t) => t.productId)
  const prods = ids.length
    ? await prisma.product.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } })
    : []
  const nameById = new Map(prods.map((p) => [p.id, p.name]))
  const topProducts = topItems.map((t) => ({
    name: nameById.get(t.productId) ?? 'Producto',
    qty: t._sum.quantity ?? 0,
  }))

  const revenueMonth = revMonth._sum.total ?? 0
  const paidCountMonth = revMonth._count
  const revenuePrev = revPrev._sum.total ?? 0
  const statusCount = (s: string) =>
    ordersByStatus.find((o) => o.paymentStatus === s)?._count ?? 0

  return {
    revenueMonth,
    paidCountMonth,
    revenuePrev,
    ticket: paidCountMonth > 0 ? Math.round(revenueMonth / paidCountMonth) : 0,
    paidMonth: statusCount('paid'),
    pendingMonth: statusCount('pending'),
    ordersMonthTotal: ordersByStatus.reduce((s, o) => s + o._count, 0),
    leadsMonth,
    topProducts,
    recentOrders,
    activeProducts,
  }
}

function pctChange(current: number, prev: number): number | null {
  if (prev <= 0) return null
  return Math.round(((current - prev) / prev) * 100)
}

const MONTH = new Intl.DateTimeFormat('es-AR', { month: 'long' }).format(new Date())

export default async function AdminDashboard() {
  let s: Awaited<ReturnType<typeof getStats>> | null = null
  try {
    s = await getStats()
  } catch {
    s = null
  }

  if (!s) {
    return (
      <div className="rounded-2xl border border-red-900/50 bg-red-950/20 p-6 text-lg text-red-200">
        No se pudieron cargar los datos. Revisá la conexión e intentá de nuevo en un momento.
      </div>
    )
  }

  const trend = pctChange(s.revenueMonth, s.revenuePrev)

  const cards = [
    {
      label: `Ventas de ${MONTH}`,
      value: formatARS(s.revenueMonth),
      sub: `${s.paidCountMonth} ${s.paidCountMonth === 1 ? 'venta pagada' : 'ventas pagadas'}`,
      icon: DollarSign,
      accent: 'text-emerald-400',
      ring: 'border-emerald-500/20',
    },
    {
      label: 'Pedidos pagados',
      value: s.paidMonth,
      sub: `${s.pendingMonth} pendientes de pago`,
      icon: ShoppingBag,
      accent: 'text-blue-400',
      ring: 'border-blue-500/20',
      href: '/admin/ordenes',
    },
    {
      label: 'Consultas del mes',
      value: s.leadsMonth,
      sub: 'personas que dejaron sus datos',
      icon: Users,
      accent: 'text-amber-400',
      ring: 'border-amber-500/20',
      href: '/admin/leads',
    },
    {
      label: 'Ticket promedio',
      value: s.ticket > 0 ? formatARS(s.ticket) : '—',
      sub: 'por venta pagada este mes',
      icon: Receipt,
      accent: 'text-violet-400',
      ring: 'border-violet-500/20',
    },
  ]

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-2 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black sm:text-4xl">Resumen de tu negocio</h1>
          <p className="mt-1 text-base capitalize text-zinc-400">{MONTH}</p>
        </div>
        <Link
          href="/admin/productos"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-base font-bold text-white hover:bg-blue-500"
        >
          <Package className="h-5 w-5" /> Ver productos
        </Link>
      </div>

      {/* Tarjetas de métricas */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon
          const inner = (
            <div
              className={`h-full rounded-2xl border ${c.ring} bg-zinc-900/60 p-5 transition-colors hover:bg-zinc-900 sm:p-6`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-zinc-400 sm:text-base">{c.label}</span>
                <Icon className={`h-7 w-7 ${c.accent}`} />
              </div>
              <p className="mt-3 text-3xl font-black leading-none sm:text-4xl">{c.value}</p>
              <p className="mt-2 text-sm text-zinc-500">{c.sub}</p>
              {c.label.startsWith('Ventas') && trend !== null && (
                <p
                  className={`mt-2 inline-flex items-center gap-1 text-sm font-bold ${
                    trend >= 0 ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {trend >= 0 ? (
                    <TrendingUp className="h-4 w-4" />
                  ) : (
                    <TrendingDown className="h-4 w-4" />
                  )}
                  {trend >= 0 ? '+' : ''}
                  {trend}% vs. mes anterior
                </p>
              )}
            </div>
          )
          return c.href ? (
            <Link key={c.label} href={c.href} className="block">
              {inner}
            </Link>
          ) : (
            <div key={c.label}>{inner}</div>
          )
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Productos más vendidos */}
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6">
          <h2 className="mb-4 text-xl font-bold">Productos más vendidos</h2>
          {s.topProducts.length === 0 ? (
            <p className="py-6 text-base text-zinc-500">
              Todavía no hay ventas registradas. Cuando vendas, acá vas a ver el ranking.
            </p>
          ) : (
            <ol className="space-y-2.5">
              {s.topProducts.map((p, i) => (
                <li
                  key={p.name + i}
                  className="flex items-center gap-4 rounded-xl bg-zinc-900/60 px-4 py-3"
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-base font-black ${
                      i === 0 ? 'bg-amber-500 text-black' : 'bg-zinc-800 text-zinc-300'
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-base font-medium">{p.name}</span>
                  <span className="shrink-0 text-base font-bold text-emerald-400">
                    {p.qty} vendidos
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* Últimos pedidos */}
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold">Últimos pedidos</h2>
            <Link
              href="/admin/ordenes"
              className="inline-flex items-center gap-1 text-sm font-bold text-blue-400 hover:text-blue-300"
            >
              Ver todos <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {s.recentOrders.length === 0 ? (
            <p className="py-6 text-base text-zinc-500">Todavía no hay pedidos.</p>
          ) : (
            <ul className="space-y-2.5">
              {s.recentOrders.map((o) => (
                <li
                  key={o.id}
                  className="flex items-center gap-3 rounded-xl bg-zinc-900/60 px-4 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-base font-medium">{o.customerName}</p>
                    <p className="font-mono text-xs text-zinc-500">{o.orderNumber}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                      o.paymentStatus === 'paid'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : o.paymentStatus === 'pending'
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'bg-red-500/15 text-red-300'
                    }`}
                  >
                    {o.paymentStatus === 'paid'
                      ? 'Pagado'
                      : o.paymentStatus === 'pending'
                        ? 'Pendiente'
                        : 'Cancelado'}
                  </span>
                  <span className="w-24 shrink-0 text-right text-base font-bold">
                    {formatARS(o.total)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
