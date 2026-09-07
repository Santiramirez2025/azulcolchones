// app/producto/[slug]/components/ProductInfo.tsx — Buy box (Light premium).
// CTA principal = Reservar por WhatsApp, ahora como <a href="wa.me/..."> para que
// BehaviorTracker capture la conversión (antes era <button> con window.open → no
// se trackeaba en /panel). Precios en PESOS (el server ya convirtió centavos).
'use client'

import { useState } from 'react'
import { Star, Heart, Share2, Plus, Minus, Check, Truck, Shield, RotateCcw } from 'lucide-react'
import { formatARS } from '@/lib/utils/currency'
import { TEXTO_CUOTAS } from '@/lib/utils/pricing'
import { Badge } from '@/components/ds'
import type { ProductWithRelations, StockInfo } from '@/lib/types/product'
import type { ProductVariant } from '@prisma/client'

const WHATSAPP_NUMBER = '5493534096566'

function buildWhatsAppMessage(p: {
  name: string
  subtitle?: string | null
  price: number
  variant?: string
  quantity: number
  slug: string
  selectedPayment?: string
}): string {
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://azulcolchones.com'
  const productUrl = `${baseUrl}/producto/${p.slug}`
  const paymentInfo = p.selectedPayment ? `\n💳 Forma de pago: *${p.selectedPayment}*` : ''
  const message = `¡Hola! 👋 Quiero consultar por:

🛏️ *${p.name}*
${p.subtitle ? `📝 ${p.subtitle}\n` : ''}📏 Medida: *${p.variant || 'A confirmar'}*
📦 Cantidad: *${p.quantity}*
💰 Precio: *${formatARS(p.price)}*${paymentInfo}

🔗 ${productUrl}

¿Me confirmás disponibilidad y plazo de entrega?`
  return encodeURIComponent(message)
}

interface CuotaOption {
  cuotas: number
  precioTotal: number
  precioCuota: number
  recargo: number
  recargoPercentage: string
  formatted: { precioTotal: string; precioCuota: string; recargo: string }
}

interface ProductInfoProps {
  product: ProductWithRelations
  averageRatings: any
  currentPrice: number
  basePrice: number
  originalPrice?: number
  savings: number
  stockInfo: StockInfo
  variants: ProductVariant[]
  selectedVariant: ProductVariant | null
  setSelectedVariant: (variant: ProductVariant) => void
  quantity: number
  setQuantity: (quantity: number) => void
  isOutOfStock: boolean
  handleAddToCart: () => void
  isFavorite: boolean
  setIsFavorite: (favorite: boolean) => void
  handleShare: (platform?: string) => void
  showShareMenu: boolean
  features: string[]
  setActiveTab: (tab: string) => void
  todasLasCuotas: CuotaOption[]
  selectedCuotas: number | null
  onCuotasChange: (cuotas: number | null) => void
}

function WaIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.71.306 1.263.489 1.694.625.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.002-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  )
}

export default function ProductInfo({
  product,
  currentPrice,
  basePrice,
  originalPrice,
  savings,
  stockInfo,
  variants,
  selectedVariant,
  setSelectedVariant,
  quantity,
  setQuantity,
  isOutOfStock,
  isFavorite,
  setIsFavorite,
  handleShare,
  features,
  setActiveTab,
}: ProductInfoProps) {
  const [showAllFeatures, setShowAllFeatures] = useState(false)
  const currentStock = selectedVariant?.stock ?? stockInfo.quantity ?? 0

  const paymentText = `Contado ${formatARS(basePrice)} · ${TEXTO_CUOTAS}`
  const waMessage = buildWhatsAppMessage({
    name: product.name,
    subtitle: product.subtitle,
    price: currentPrice * quantity,
    variant: selectedVariant?.size,
    quantity,
    slug: product.slug,
    selectedPayment: paymentText,
  })
  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${waMessage}`

  const onReserveClick = () => {
    if (typeof window !== 'undefined' && (window as any).gtag) {
      ;(window as any).gtag('event', 'reserve_whatsapp', {
        event_category: 'engagement',
        event_label: product.name,
        value: currentPrice * quantity,
        currency: 'ARS',
      })
    }
  }

  const discountPercent = originalPrice && originalPrice > basePrice ? Math.round(((originalPrice - basePrice) / originalPrice) * 100) : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {product.isBestSeller && <Badge tone="brand">Más vendido</Badge>}
          {product.isNew && <Badge tone="new">Nuevo</Badge>}
          {savings > 0 && <Badge tone="sale">Ahorrás {formatARS(savings)}</Badge>}
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-ink leading-tight">{product.name}</h1>
        {product.subtitle && <p className="text-lg text-ink-muted leading-relaxed">{product.subtitle}</p>}

        {product.rating > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className={`w-4 h-4 ${s <= Math.round(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-line-strong'}`} />
                ))}
              </div>
              <span className="text-sm font-semibold text-ink">{product.rating.toFixed(1)}</span>
            </div>
            {product.reviews && product.reviews.length > 0 && (
              <button onClick={() => setActiveTab('reviews')} className="text-sm text-brand hover:text-brand-strong underline">
                ({product.reviews.length} opiniones)
              </button>
            )}
          </div>
        )}
      </div>

      {/* Precio */}
      <div className="rounded-xl2 border border-line bg-surface-soft p-5 sm:p-6">
        {originalPrice && originalPrice > basePrice && (
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg text-ink-subtle line-through">{formatARS(originalPrice)}</span>
            <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-bold text-red-700">−{discountPercent}%</span>
          </div>
        )}
        <div className="flex items-baseline gap-2">
          <span className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-ink tabular-nums">{formatARS(basePrice)}</span>
          <span className="text-sm font-medium text-ink-muted">de contado</span>
        </div>
        <div className="mt-4 flex items-start gap-3 rounded-xl bg-white border border-line p-3">
          <span className="text-xl">💳</span>
          <div>
            <p className="text-sm font-semibold text-ink">{TEXTO_CUOTAS}</p>
            <p className="text-xs text-ink-subtle mt-0.5">El interés lo define Mercado Pago en el checkout.</p>
          </div>
        </div>
      </div>

      {/* Medida */}
      {variants && variants.length > 0 && (
        <div className="space-y-2.5">
          <label className="text-sm font-bold text-ink">Elegí la medida</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {variants.map((variant) => {
              const disabled = !variant.stock || variant.stock === 0
              const active = selectedVariant?.id === variant.id
              return (
                <button
                  key={variant.id}
                  onClick={() => setSelectedVariant(variant)}
                  disabled={disabled}
                  className={`min-h-[52px] rounded-xl border-2 px-3 py-2.5 text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                    active ? 'border-brand bg-brand-soft text-brand-ink' : 'border-line bg-white text-ink hover:border-brand/50'
                  }`}
                >
                  <span className="block">{variant.size}</span>
                  {variant.dimensions && <span className="block text-[11px] font-normal text-ink-subtle mt-0.5">{variant.dimensions}</span>}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Cantidad */}
      <div className="space-y-2.5">
        <label className="text-sm font-bold text-ink">Cantidad</label>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            disabled={quantity <= 1}
            aria-label="Menos"
            className="w-12 h-12 flex items-center justify-center rounded-xl border border-line bg-white text-ink hover:bg-surface-soft transition-colors disabled:opacity-40"
          >
            <Minus className="w-5 h-5" />
          </button>
          <input
            type="number"
            min="1"
            max="10"
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, Math.min(10, parseInt(e.target.value) || 1)))}
            aria-label="Cantidad"
            className="w-20 h-12 text-center rounded-xl border border-line bg-white text-ink font-bold text-lg focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand"
          />
          <button
            onClick={() => setQuantity(Math.min(10, quantity + 1))}
            disabled={quantity >= 10 || quantity >= currentStock}
            aria-label="Más"
            className="w-12 h-12 flex items-center justify-center rounded-xl border border-line bg-white text-ink hover:bg-surface-soft transition-colors disabled:opacity-40"
          >
            <Plus className="w-5 h-5" />
          </button>
          <span className="text-sm text-ink-subtle ml-1">(Máx. 10)</span>
        </div>
      </div>

      {/* CTA principal: Reservar por WhatsApp (anchor → trackeable) */}
      <div className="space-y-3">
        {isOutOfStock ? (
          <div className="w-full min-h-[64px] rounded-xl bg-surface-softer text-ink-subtle font-bold text-lg flex items-center justify-center">Agotado</div>
        ) : (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onReserveClick}
            className="w-full min-h-[64px] rounded-xl bg-wa text-white font-bold text-lg hover:bg-wa-strong transition-colors flex items-center justify-center gap-3 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wa focus-visible:ring-offset-2"
          >
            <WaIcon className="w-6 h-6" />
            Reservar por WhatsApp
          </a>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => setIsFavorite(!isFavorite)}
            className={`min-h-[52px] rounded-xl border font-semibold text-sm transition-colors flex items-center justify-center gap-2 ${
              isFavorite ? 'border-red-300 bg-red-50 text-red-600' : 'border-line bg-white text-ink-muted hover:text-ink'
            }`}
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
            Favorito
          </button>
          <button
            onClick={() => handleShare()}
            className="min-h-[52px] rounded-xl border border-line bg-white text-ink-muted hover:text-ink font-semibold text-sm transition-colors flex items-center justify-center gap-2"
          >
            <Share2 className="w-5 h-5" />
            Compartir
          </button>
        </div>
      </div>

      {/* Trust */}
      <div className="grid grid-cols-3 gap-3 pt-5 border-t border-line">
        {[
          { Ico: Truck, title: 'Envío', sub: 'Villa María' },
          { Ico: Shield, title: `${product.warranty || 5} años`, sub: 'Garantía' },
          { Ico: RotateCcw, title: `${product.trialNights || 100} noches`, sub: 'De prueba' },
        ].map(({ Ico, title, sub }) => (
          <div key={sub} className="flex flex-col items-center text-center gap-1.5">
            <span className="w-10 h-10 rounded-lg bg-brand-soft flex items-center justify-center">
              <Ico className="w-5 h-5 text-brand" />
            </span>
            <span className="text-sm font-semibold text-ink leading-tight">{title}</span>
            <span className="text-xs text-ink-subtle">{sub}</span>
          </div>
        ))}
      </div>

      {/* Características */}
      {features && features.length > 0 && (
        <div className="space-y-2.5">
          <h3 className="text-sm font-bold text-ink">Características principales</h3>
          <ul className="space-y-2">
            {features.slice(0, showAllFeatures ? undefined : 5).map((feature, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-ink-muted">
                <Check className="w-5 h-5 text-wa mt-0.5 flex-shrink-0" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
          {features.length > 5 && (
            <button onClick={() => setShowAllFeatures(!showAllFeatures)} className="text-sm text-brand hover:text-brand-strong underline">
              {showAllFeatures ? 'Ver menos' : `Ver ${features.length - 5} más`}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
