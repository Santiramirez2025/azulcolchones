// app/producto/[slug]/components/ProductInfo.tsx - ✅ SOLO RESERVA POR WHATSAPP
'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Star, Heart, Share2, Plus, Minus, Check,
  Truck, Shield, RotateCcw, MessageCircle
} from 'lucide-react'
import { formatARS } from '@/lib/utils/currency'
import { TEXTO_CUOTAS } from '@/lib/utils/pricing'
import type { ProductWithRelations, StockInfo } from '@/lib/types/product'
import type { ProductVariant } from '@prisma/client'

// ============================================================================
// CONFIGURACIÓN WHATSAPP
// ============================================================================
const WHATSAPP_NUMBER = '5493534096566' // Solo dígitos para la API de wa.me

function generateWhatsAppMessage(product: {
  name: string
  subtitle?: string | null
  price: number
  variant?: string
  quantity: number
  slug: string
  selectedPayment?: string
}): string {
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://azulcolchones.com'
  const productUrl = `${baseUrl}/producto/${product.slug}`
  
  const paymentInfo = product.selectedPayment 
    ? `\n💳 Forma de pago: *${product.selectedPayment}*`
    : ''
  
  const message = `¡Hola! 👋 Quiero consultar por:

🛏️ *${product.name}*
${product.subtitle ? `📝 ${product.subtitle}\n` : ''}📏 Medida: *${product.variant || 'A confirmar'}*
📦 Cantidad: *${product.quantity}*
💰 Precio: *${formatARS(product.price)}*${paymentInfo}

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
  formatted: {
    precioTotal: string
    precioCuota: string
    recargo: string
  }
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

// ============================================================================
// ✅ COMPONENTE PRINCIPAL
// ============================================================================
export default function ProductInfo({
  product,
  averageRatings,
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
  handleAddToCart,
  isFavorite,
  setIsFavorite,
  handleShare,
  showShareMenu,
  features,
  setActiveTab,
  todasLasCuotas,
  selectedCuotas,
  onCuotasChange
}: ProductInfoProps) {
  
  const [showAllFeatures, setShowAllFeatures] = useState(false)

  const currentStock = selectedVariant?.stock ?? stockInfo.quantity ?? 0

  // ✅ Handler para reservar por WhatsApp
  const handleReserveWhatsApp = () => {
    if (!selectedVariant) {
      alert('Por favor seleccioná un tamaño primero')
      return
    }

    // Texto de pago: precio de contado + info honesta de cuotas
    const paymentText = `Contado ${formatARS(basePrice)} · ${TEXTO_CUOTAS}`

    const message = generateWhatsAppMessage({
      name: product.name,
      subtitle: product.subtitle,
      price: currentPrice * quantity,
      variant: selectedVariant.size,
      quantity: quantity,
      slug: product.slug,
      selectedPayment: paymentText
    })
    
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`
    
    // Track analytics
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'reserve_whatsapp', {
        event_category: 'engagement',
        event_label: product.name,
        value: currentPrice * quantity,
        currency: 'ARS',
        items: [{
          item_id: product.id,
          item_name: product.name,
          item_variant: selectedVariant.size,
          price: currentPrice,
          quantity: quantity
        }]
      })
    }
    
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="space-y-3 sm:space-y-4">
        {/* Badges */}
        <div className="flex flex-wrap items-center gap-2">
          {product.isBestSeller && (
            <span className="px-2 sm:px-3 py-1 bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30 text-amber-400 text-[10px] sm:text-xs font-bold rounded-full">
              ⭐ MÁS VENDIDO
            </span>
          )}
          {product.isNew && (
            <span className="px-2 sm:px-3 py-1 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30 text-blue-400 text-[10px] sm:text-xs font-bold rounded-full">
              🆕 NUEVO
            </span>
          )}
          {savings > 0 && (
            <span className="px-2 sm:px-3 py-1 bg-gradient-to-r from-emerald-500/20 to-green-500/20 border border-emerald-500/30 text-emerald-400 text-[10px] sm:text-xs font-bold rounded-full">
              💰 AHORRÁS {formatARS(savings)}
            </span>
          )}
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white leading-tight">
          {product.name}
        </h1>

        {/* Subtitle */}
        {product.subtitle && (
          <p className="text-base sm:text-lg md:text-xl text-zinc-400 leading-relaxed">
            {product.subtitle}
          </p>
        )}

        {/* Rating & Reviews */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-2">
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-4 h-4 sm:w-5 sm:h-5 ${
                    star <= Math.round(product.rating)
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-zinc-600'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm font-semibold text-zinc-300">
              {product.rating.toFixed(1)}
            </span>
          </div>
          
          {product.reviews && product.reviews.length > 0 && (
            <button
              onClick={() => setActiveTab('reviews')}
              className="text-sm text-blue-400 hover:text-blue-300 underline transition-colors"
            >
              ({product.reviews.length} opiniones)
            </button>
          )}
        </div>
      </div>

      {/* ============================================================================ */}
      {/* ✅ SECCIÓN DE PRECIOS OPTIMIZADA */}
      {/* ============================================================================ */}
      <div className="space-y-4 sm:space-y-5 p-4 sm:p-6 bg-gradient-to-br from-blue-500/5 via-cyan-500/5 to-blue-500/5 border border-blue-500/20 rounded-xl sm:rounded-2xl">
        
        {/* Precio Original Tachado */}
        {originalPrice && originalPrice > basePrice && (
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="text-lg sm:text-xl md:text-2xl text-zinc-500 line-through">
              {formatARS(originalPrice)}
            </span>
            <span className="px-2 sm:px-3 py-0.5 sm:py-1 bg-red-500/20 border border-red-500/30 text-red-400 text-xs sm:text-sm font-bold rounded-full">
              -{Math.round(((originalPrice - basePrice) / originalPrice) * 100)}%
            </span>
          </div>
        )}

        {/* ✅ PRECIO DE CONTADO */}
        <div className="flex items-baseline justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl">💵</span>
            <span className="text-xs sm:text-sm font-semibold text-emerald-400 uppercase tracking-wider">
              Precio de contado
            </span>
          </div>
          <p className="text-2xl sm:text-3xl md:text-4xl font-black bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
            {formatARS(basePrice)}
          </p>
        </div>

        {/* ✅ CUOTAS CON TARJETA (honesto, sin montos ni %) */}
        <div className="pt-3 border-t border-white/10">
          <div className="flex items-start gap-2 sm:gap-3 p-3 rounded-xl bg-blue-500/5 border border-blue-500/20">
            <span className="text-xl">💳</span>
            <div>
              <p className="text-sm sm:text-base font-bold text-white">
                {TEXTO_CUOTAS}
              </p>
              <p className="text-[11px] sm:text-xs text-zinc-400 mt-0.5">
                El interés lo define Mercado Pago
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Variants (Tamaños) */}
      {variants && variants.length > 0 && (
        <div className="space-y-2 sm:space-y-3">
          <label className="text-xs sm:text-sm font-semibold text-zinc-300 uppercase tracking-wider">
            Tamaño
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
            {variants.map((variant) => (
              <button
                key={variant.id}
                onClick={() => setSelectedVariant(variant)}
                disabled={!variant.stock || variant.stock === 0}
                className={`px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl border-2 font-semibold text-xs sm:text-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed min-h-[48px] ${
                  selectedVariant?.id === variant.id
                    ? 'border-blue-500 bg-blue-500/20 text-blue-400 ring-2 ring-blue-500/30'
                    : 'border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:border-blue-500/50'
                }`}
              >
                <div className="font-bold">{variant.size}</div>
                {variant.dimensions && (
                  <div className="text-[10px] sm:text-xs text-zinc-500 mt-0.5">
                    {variant.dimensions}
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quantity Selector */}
      <div className="space-y-2 sm:space-y-3">
        <label className="text-xs sm:text-sm font-semibold text-zinc-300 uppercase tracking-wider">
          Cantidad
        </label>
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            disabled={quantity <= 1}
            className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center bg-zinc-900 border border-zinc-800 rounded-lg sm:rounded-xl hover:bg-zinc-800 hover:border-blue-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Minus className="w-5 h-5 sm:w-6 sm:h-6 text-zinc-400" />
          </button>
          
          <input
            type="number"
            min="1"
            max="10"
            value={quantity}
            onChange={(e) => {
              const val = parseInt(e.target.value) || 1
              setQuantity(Math.max(1, Math.min(10, val)))
            }}
            className="w-20 sm:w-24 h-12 sm:h-14 text-center bg-zinc-900 border border-zinc-800 rounded-lg sm:rounded-xl text-white font-bold text-lg sm:text-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          />
          
          <button
            onClick={() => setQuantity(Math.min(10, quantity + 1))}
            disabled={quantity >= 10 || quantity >= currentStock}
            className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center bg-zinc-900 border border-zinc-800 rounded-lg sm:rounded-xl hover:bg-zinc-800 hover:border-blue-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-5 h-5 sm:w-6 sm:h-6 text-zinc-400" />
          </button>
          
          <span className="text-xs sm:text-sm text-zinc-400 ml-1 sm:ml-2">
            (Máx. 10)
          </span>
        </div>
      </div>

      {/* ✅ ACTION BUTTONS - SOLO RESERVAR POR WHATSAPP */}
      <div className="space-y-3 sm:space-y-4">
        {/* ✅ Reservar por WhatsApp - CTA PRINCIPAL */}
        <button
          onClick={handleReserveWhatsApp}
          disabled={isOutOfStock}
          className="w-full px-6 sm:px-8 py-5 sm:py-6 bg-gradient-to-r from-emerald-600 to-green-600 text-white font-bold text-lg sm:text-xl rounded-xl hover:from-emerald-700 hover:to-green-700 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-2xl shadow-emerald-500/25 flex items-center justify-center gap-3 min-h-[64px] sm:min-h-[72px]"
        >
          <MessageCircle className="w-6 h-6 sm:w-7 sm:h-7" />
          <span>{isOutOfStock ? 'Agotado' : 'Reservar por WhatsApp'}</span>
        </button>

        {/* Secondary Actions */}
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          <button
            onClick={() => setIsFavorite(!isFavorite)}
            className={`px-4 sm:px-6 py-3 sm:py-4 rounded-lg sm:rounded-xl border-2 font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 min-h-[52px] ${
              isFavorite
                ? 'border-red-500 bg-red-500/20 text-red-400'
                : 'border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:border-red-500/50'
            }`}
          >
            <Heart className={`w-4 h-4 sm:w-5 sm:h-5 ${isFavorite ? 'fill-current' : ''}`} />
            <span className="hidden sm:inline">Favorito</span>
          </button>

          <button
            onClick={() => handleShare()}
            className="px-4 sm:px-6 py-3 sm:py-4 rounded-lg sm:rounded-xl border-2 border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:border-blue-500/50 font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 min-h-[52px]"
          >
            <Share2 className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="hidden sm:inline">Compartir</span>
          </button>
        </div>
      </div>

      {/* Trust Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 sm:pt-6 border-t border-white/10">
        <div className="flex items-start gap-2 sm:gap-3">
          <div className="w-10 h-10 sm:w-11 sm:h-11 bg-emerald-500/20 border border-emerald-500/30 rounded-lg flex items-center justify-center flex-shrink-0">
            <Truck className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-400" />
          </div>
          <div>
            <p className="font-semibold text-white text-sm sm:text-base">Envío Gratis</p>
            <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">Villa María</p>
          </div>
        </div>

        <div className="flex items-start gap-2 sm:gap-3">
          <div className="w-10 h-10 sm:w-11 sm:h-11 bg-blue-500/20 border border-blue-500/30 rounded-lg flex items-center justify-center flex-shrink-0">
            <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400" />
          </div>
          <div>
            <p className="font-semibold text-white text-sm sm:text-base">
              {product.warranty || 5} Años
            </p>
            <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">Garantía</p>
          </div>
        </div>

        <div className="flex items-start gap-2 sm:gap-3">
          <div className="w-10 h-10 sm:w-11 sm:h-11 bg-violet-500/20 border border-violet-500/30 rounded-lg flex items-center justify-center flex-shrink-0">
            <RotateCcw className="w-5 h-5 sm:w-6 sm:h-6 text-violet-400" />
          </div>
          <div>
            <p className="font-semibold text-white text-sm sm:text-base">
              {product.trialNights || 100} Noches
            </p>
            <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">Prueba gratis</p>
          </div>
        </div>
      </div>

      {/* Features Preview */}
      {features && features.length > 0 && (
        <div className="space-y-2 sm:space-y-3">
          <h3 className="text-xs sm:text-sm font-semibold text-zinc-300 uppercase tracking-wider">
            Características principales
          </h3>
          <div className="space-y-1.5 sm:space-y-2">
            {features.slice(0, showAllFeatures ? undefined : 5).map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-start gap-2 text-xs sm:text-sm text-zinc-400"
              >
                <Check className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 mt-0.5 flex-shrink-0" />
                <span>{feature}</span>
              </motion.div>
            ))}
          </div>
          {features.length > 5 && (
            <button
              onClick={() => setShowAllFeatures(!showAllFeatures)}
              className="text-xs sm:text-sm text-blue-400 hover:text-blue-300 underline transition-colors"
            >
              {showAllFeatures ? 'Ver menos' : `Ver ${features.length - 5} más`}
            </button>
          )}
        </div>
      )}

    </div>
  )
}