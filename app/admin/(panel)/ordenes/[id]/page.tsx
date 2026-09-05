// app/admin/(panel)/ordenes/[id]/page.tsx — Detalle de un pedido (admin).
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, MessageCircle, Mail, Phone, MapPin } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import { formatARS } from '@/lib/utils/currency'
import { orderStatusMeta, paymentMeta } from '../_status'
import OrderStatusForm from './OrderStatusForm'

export const dynamic = 'force-dynamic'

function fmtDate(d: Date) {
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}

function waLink(phone: string | null): string | null {
  if (!phone) return null
  const clean = phone.replace(/[^0-9]/g, '')
  if (!clean) return null
  return `https://wa.me/${clean.startsWith('54') ? clean : `54${clean}`}`
}

const ADDR_LABELS: Record<string, string> = {
  street: 'Calle',
  address: 'Dirección',
  direccion: 'Dirección',
  number: 'Número',
  numero: 'Número',
  floor: 'Piso',
  piso: 'Piso',
  apartment: 'Depto',
  depto: 'Depto',
  city: 'Ciudad',
  ciudad: 'Ciudad',
  province: 'Provincia',
  provincia: 'Provincia',
  state: 'Provincia',
  zip: 'Código postal',
  cp: 'Código postal',
  postalCode: 'Código postal',
  notes: 'Notas',
  notas: 'Notas',
}

function addressRows(addr: unknown): { label: string; value: string }[] {
  if (!addr || typeof addr !== 'object') return []
  return Object.entries(addr as Record<string, unknown>)
    .filter(([, v]) => (typeof v === 'string' || typeof v === 'number') && String(v).trim() !== '')
    .map(([k, v]) => ({ label: ADDR_LABELS[k] ?? k, value: String(v) }))
}

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { include: { product: { select: { name: true } } } } },
  })
  if (!order) notFound()

  const pay = paymentMeta(order.paymentStatus)
  const st = orderStatusMeta(order.status)
  const wa = waLink(order.customerPhone)
  const addr = addressRows(order.shippingAddress)

  const card = 'rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6'

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link href="/admin/ordenes" className="inline-flex items-center gap-1.5 text-base text-zinc-400 hover:text-white">
        <ArrowLeft className="h-5 w-5" /> Volver a pedidos
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-mono text-2xl font-black">{order.orderNumber}</h1>
          <p className="mt-1 text-base text-zinc-400">{fmtDate(order.createdAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className={`rounded-full px-3 py-1.5 text-sm font-bold ${pay.badge}`}>Pago: {pay.label}</span>
          <span className={`rounded-full px-3 py-1.5 text-sm font-bold ${st.badge}`}>Envío: {st.label}</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Cliente */}
        <section className={card}>
          <h2 className="mb-4 text-xl font-bold">Cliente</h2>
          <p className="text-lg font-semibold text-white">{order.customerName}</p>
          <div className="mt-3 space-y-2 text-base">
            <p className="flex items-center gap-2 text-zinc-300">
              <Mail className="h-5 w-5 text-zinc-500" /> {order.customerEmail}
            </p>
            {order.customerPhone && (
              <p className="flex items-center gap-2 text-zinc-300">
                <Phone className="h-5 w-5 text-zinc-500" /> {order.customerPhone}
              </p>
            )}
          </div>
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-base font-bold text-white hover:bg-green-500"
            >
              <MessageCircle className="h-5 w-5" /> Escribir por WhatsApp
            </a>
          )}
        </section>

        {/* Envío */}
        <section className={card}>
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
            <MapPin className="h-5 w-5 text-zinc-500" /> Envío
          </h2>
          {addr.length === 0 ? (
            <p className="text-base text-zinc-500">Sin dirección cargada.</p>
          ) : (
            <dl className="space-y-1.5 text-base">
              {addr.map((r) => (
                <div key={r.label} className="flex gap-2">
                  <dt className="shrink-0 text-zinc-500">{r.label}:</dt>
                  <dd className="text-zinc-200">{r.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      </div>

      {/* Items */}
      <section className={card}>
        <h2 className="mb-4 text-xl font-bold">Productos del pedido</h2>
        <ul className="divide-y divide-zinc-800">
          {order.items.map((it) => (
            <li key={it.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="text-base font-medium text-white">{it.product?.name ?? 'Producto'}</p>
                <p className="text-sm text-zinc-500">
                  {it.size ? `${it.size} · ` : ''}
                  {it.quantity} × {formatARS(it.price)}
                </p>
              </div>
              <span className="shrink-0 text-base font-bold">{formatARS(it.price * it.quantity)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 space-y-1.5 border-t border-zinc-800 pt-4 text-base">
          <Row label="Subtotal" value={formatARS(order.subtotal)} />
          {order.discount > 0 && <Row label="Descuento" value={`- ${formatARS(order.discount)}`} />}
          <Row label="Envío" value={order.shipping > 0 ? formatARS(order.shipping) : 'Gratis'} />
          <div className="flex items-center justify-between pt-2 text-xl font-black">
            <span>Total</span>
            <span>{formatARS(order.total)}</span>
          </div>
        </div>
      </section>

      {/* Estado del envío */}
      <section className={card}>
        <OrderStatusForm
          orderId={order.id}
          initialStatus={order.status}
          initialTracking={order.trackingNumber ?? ''}
          initialCarrier={order.carrier ?? ''}
        />
      </section>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-zinc-300">
      <span className="text-zinc-500">{label}</span>
      <span>{value}</span>
    </div>
  )
}
