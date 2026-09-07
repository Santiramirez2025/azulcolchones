// app/producto/[slug]/components/StickyBar.tsx — Barra de acción sticky (Light).
// Sin framer-motion (transición por CSS). Visibilidad por flag `mounted` para
// evitar mismatch de hidratación (React #418). WhatsApp = <a> (trackeable).
'use client'

import { useState, useEffect } from 'react'
import { ShoppingCart, Check, Minus, Plus } from 'lucide-react'
import { formatARS } from '@/lib/utils/currency'
import Image from 'next/image'

interface StickyBarProps {
  show: boolean
  product: any
  currentPrice: number
  originalPrice?: number
  quantity: number
  setQuantity: (qty: number) => void
  isOutOfStock: boolean
  handleAddToCart: () => void
  currentImage?: string
}

function WaIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.71.306 1.263.489 1.694.625.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.002-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  )
}

export default function StickyBar({ show, product, currentPrice, quantity, setQuantity, isOutOfStock, handleAddToCart, currentImage }: StickyBarProps) {
  const [addedToCart, setAddedToCart] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    setMounted(true)
    const check = () => setIsMobile(window.innerWidth < 1024)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  const handleAddWithFeedback = () => {
    handleAddToCart()
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2000)
  }

  const waUrl = `https://wa.me/5493534096566?text=${encodeURIComponent(
    `¡Hola! 👋 Quiero consultar por:\n🛏️ *${product.name}*\n💰 ${formatARS(currentPrice)}${quantity > 1 ? ` × ${quantity}` : ''}\n¿Me confirmás disponibilidad y entrega? (Villa María)`,
  )}`

  const shouldShow = mounted && (isMobile || show)
  if (!shouldShow) return null

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 z-[70] lg:top-0 lg:bottom-auto bg-white/95 backdrop-blur-md border-t lg:border-b lg:border-t-0 border-line shadow-[0_-4px_16px_-6px_rgba(15,23,42,0.12)] lg:shadow-card">
        {/* Mobile */}
        <div className="lg:hidden p-3 safe-bottom">
          <div className="max-w-md mx-auto flex items-center gap-3">
            <span className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 border border-line">
              {currentImage ? (
                <Image src={currentImage} alt={product.name} fill className="object-cover" sizes="48px" />
              ) : (
                <span className="w-full h-full flex items-center justify-center text-xl bg-surface-softer">🛏️</span>
              )}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-ink-muted truncate leading-tight">{product.name}</p>
              <p className="text-lg font-bold text-ink tabular-nums leading-tight">{formatARS(currentPrice * quantity)}</p>
            </div>
            <button
              onClick={handleAddWithFeedback}
              disabled={isOutOfStock || addedToCart}
              aria-label="Agregar al carrito"
              className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl border border-line bg-white text-ink disabled:opacity-50"
            >
              {addedToCart ? <Check className="h-5 w-5 text-wa" /> : <ShoppingCart className="h-5 w-5" />}
            </button>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[48px] flex-shrink-0 items-center justify-center gap-1.5 rounded-xl bg-wa px-4 text-sm font-bold text-white hover:bg-wa-strong transition-colors"
            >
              <WaIcon className="h-4 w-4" />
              {isOutOfStock ? 'Consultar' : 'Reservar'}
            </a>
          </div>
        </div>

        {/* Desktop */}
        <div className="hidden lg:block">
          <div className="max-w-content mx-auto px-6 py-3">
            <div className="flex items-center gap-4">
              <span className="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 border border-line">
                {currentImage ? (
                  <Image src={currentImage} alt={product.name} fill className="object-cover" sizes="56px" />
                ) : (
                  <span className="w-full h-full flex items-center justify-center text-xl bg-surface-softer">🛏️</span>
                )}
              </span>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-ink line-clamp-1 text-base leading-tight">{product.name}</h3>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-xl font-bold text-ink tabular-nums">{formatARS(currentPrice)}</span>
                  {quantity > 1 && <span className="text-xs text-ink-subtle font-medium">× {quantity} = {formatARS(currentPrice * quantity)}</span>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1} aria-label="Menos" className="w-10 h-10 flex items-center justify-center rounded-lg border border-line bg-white text-ink hover:bg-surface-soft disabled:opacity-50">
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-bold text-ink">{quantity}</span>
                <button onClick={() => setQuantity(Math.min(10, quantity + 1))} disabled={quantity >= 10} aria-label="Más" className="w-10 h-10 flex items-center justify-center rounded-lg border border-line bg-white text-ink hover:bg-surface-soft disabled:opacity-50">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <a href={waUrl} target="_blank" rel="noopener noreferrer" className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-wa px-7 text-base font-bold text-white hover:bg-wa-strong transition-colors">
                <WaIcon className="h-5 w-5" />
                {isOutOfStock ? 'Consultar por WhatsApp' : 'Reservar por WhatsApp'}
              </a>
              <button
                onClick={handleAddWithFeedback}
                disabled={isOutOfStock || addedToCart}
                className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-line bg-white px-6 text-base font-semibold text-ink hover:bg-surface-soft disabled:opacity-50"
              >
                {addedToCart ? <><Check className="h-5 w-5 text-wa" /> Agregado</> : <><ShoppingCart className="h-5 w-5" /> {isOutOfStock ? 'Agotado' : 'Comprar'}</>}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="h-[76px] lg:h-0" aria-hidden="true" />
    </>
  )
}
