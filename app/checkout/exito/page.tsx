// app/checkout/exito/page.tsx — Back URL de éxito. Reconcilia el pago (fallback del webhook).
import Link from 'next/link'
import type { Metadata } from 'next'
import { prisma } from '@/lib/prisma'
import { confirmPaymentById } from '@/lib/mercadopago/orders'
import { formatARS } from '@/lib/utils/currency'
import ClearCartOnMount from '@/components/cart/ClearCartOnMount'
import PurchaseTracker from '@/components/checkout/PurchaseTracker'

export const metadata: Metadata = {
  title: 'Compra confirmada | Azul Colchones',
  robots: { index: false, follow: false },
}

type SP = Promise<{
  payment_id?: string
  collection_id?: string
  status?: string
  external_reference?: string
}>

export default async function CheckoutSuccessPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams
  const paymentId = sp.payment_id || sp.collection_id

  // Reconciliación idempotente (por si el webhook aún no llegó)
  if (paymentId) {
    await confirmPaymentById(paymentId).catch(() => {})
  }

  const order = sp.external_reference
    ? await prisma.order.findUnique({
        where: { id: sp.external_reference },
        include: { items: { include: { product: true } } },
      })
    : null

  const paid = order?.paymentStatus === 'paid'

  return (
    <main className="min-h-screen bg-surface-soft flex items-center justify-center px-4 py-12 sm:py-16">
      {paid && <ClearCartOnMount />}
      {paid && order && (
        <PurchaseTracker
          value={order.total}
          orderId={order.id}
          contents={order.items.map((it) => ({
            id: it.product?.slug ?? it.productId,
            quantity: it.quantity,
            item_price: it.price,
          }))}
        />
      )}
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Banner de estado estilo Mercado Pago */}
        <div className={`px-6 py-8 text-center ${paid ? 'bg-[#00A650]' : 'bg-[#F5A623]'}`}>
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-white/25 text-4xl text-white">
            {paid ? '✓' : '🕓'}
          </div>
          <h1 className="text-2xl font-black text-white">
            {paid ? '¡Pago aprobado!' : 'Estamos confirmando tu pago'}
          </h1>
          <p className="mt-1 text-sm text-white/90">
            {paid ? 'Gracias por tu compra en Azul Colchones' : 'Apenas se acredite, te avisamos'}
          </p>
        </div>

        {/* Cuerpo del recibo */}
        <div className="p-6 text-[#333333]">
          <p className="text-center text-sm text-[#737373]">
            {paid
              ? 'Te enviamos un email con el detalle de tu compra.'
              : 'Te llega el email de confirmación en cuanto se acredite.'}
          </p>

          {order && (
            <div className="mt-5 rounded-xl border border-[#E6E6E6] bg-[#F7F7F7] p-4">
              <p className="text-sm text-[#737373]">
                Pedido <span className="font-mono font-bold text-[#333333]">#{order.orderNumber}</span>
              </p>
              <ul className="mt-3 space-y-1.5 text-sm">
                {order.items.map((it) => (
                  <li key={it.id} className="flex justify-between gap-3">
                    <span className="text-[#333333]">
                      {it.product?.name}
                      {it.size ? ` · ${it.size}` : ''} × {it.quantity}
                    </span>
                    <span className="font-semibold text-[#333333]">{formatARS(it.price * it.quantity)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex justify-between border-t border-[#E6E6E6] pt-3 text-base font-black text-[#333333]">
                <span>Total</span>
                <span>{formatARS(order.total)}</span>
              </div>
            </div>
          )}

          {/* Sello Mercado Pago */}
          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-[#737373]">
            <svg className="h-4 w-4 text-[#009EE3]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <rect x="5" y="11" width="14" height="9" rx="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M8 11V8a4 4 0 018 0v3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Pago procesado de forma segura por</span>
            <span className="font-bold text-[#009EE3]">Mercado Pago</span>
          </div>

          <p className="mt-4 rounded-xl bg-[#009EE3]/10 p-3 text-center text-xs text-[#333333]">
            📦 Coordinamos la entrega por WhatsApp. Entrega inmediata con stock en Villa María y Villa
            Nueva; sin stock, 24-72 hs.
          </p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/catalogo"
              className="flex-1 rounded-xl bg-[#3483FA] px-5 py-3 text-center font-bold text-white transition-colors hover:bg-[#2968c8]"
            >
              Seguir comprando
            </Link>
            <a
              href="https://wa.me/5493534096566"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 rounded-xl bg-[#00A650] px-5 py-3 text-center font-bold text-white transition-all hover:brightness-95"
            >
              Escribinos por WhatsApp
            </a>
          </div>
        </div>
      </div>
    </main>
  )
}
