// app/carrito/page.tsx - ULTRA OPTIMIZED ⚡ - Azul Colchones
'use client'

import { useState, useEffect, lazy, Suspense } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { useCartStore } from '@/lib/store/cart-store'
import { formatARS } from '@/lib/utils/currency'
import { TEXTO_CUOTAS } from '@/lib/utils/pricing'

// ✅ LAZY LOAD COMPONENTS (performance crítica)
const CheckoutForm = lazy(() => import('@/components/cart/CheckoutForm'))

// ✅ COMPONENTS CRÍTICOS (no lazy)
import {
  ShippingProgress,
  TrustBadges,
  UrgencyBanner,
  EmptyCart,
  CheckoutSteps
} from '@/components/cart/CartComponents'

// ✅ Iconos inline SVG optimizados
const Icons = {
  ShoppingBag: ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
    </svg>
  ),
  Trash2: ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  ),
  Plus: ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
  ),
  Minus: ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
    </svg>
  ),
  ArrowRight: ({ className = "w-5 h-5" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
    </svg>
  ),
  Tag: ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
    </svg>
  ),
  X: ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  Truck: ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
    </svg>
  ),
  Shield: ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  ),
  CheckCircle2: ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  Package: ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  ),
  Clock: ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  TrendingUp: ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
  ),
  CreditCard: ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    </svg>
  ),
  DollarSign: ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  ChevronDown: ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  ),
  Check: ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  ),
  Percent: ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 8h6m-5 0a3 3 0 110 6H9l3 3m-3-6h6m6 1a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
}

// ✅ LOADING SKELETON
const LoadingSkeleton = () => (
  <div className="min-h-screen pt-20 sm:pt-24 pb-12 sm:pb-16 bg-zinc-950 flex items-center justify-center">
    <div className="animate-pulse space-y-4">
      <div className="h-8 w-48 bg-zinc-800 rounded-lg" />
      <div className="h-4 w-32 bg-zinc-800 rounded-lg" />
    </div>
  </div>
)

export default function CarritoPage() {
  const [checkoutStep, setCheckoutStep] = useState<1 | 2 | 3>(1)
  const [couponCode, setCouponCode] = useState('')
  const [couponError, setCouponError] = useState('')
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false)
  const [mounted, setMounted] = useState(false)

  const {
    items,
    coupon,
    updateQuantity,
    removeItem,
    applyCoupon,
    removeCoupon,
    getSubtotal,
    getDiscount,
    getShipping,
    getTotal,
    getItemCount,
  } = useCartStore()

  useEffect(() => {
    setMounted(true)
  }, [])

  // Los getters del store leen items/coupon internamente; el componente
  // ya re-renderiza ante cambios del store por desestructurar el state.
  const subtotal = getSubtotal()
  const discount = getDiscount()
  const shipping = getShipping()
  const baseTotal = getTotal()
  const itemCount = getItemCount()

  // ✅ HANDLE COUPON (optimizado)
  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return
    
    setIsApplyingCoupon(true)
    setCouponError('')
    
    await new Promise(resolve => setTimeout(resolve, 800))
    
    const validCoupons: Record<string, { discount: number; type: 'percentage' | 'fixed' }> = {
      'BIENVENIDO10': { discount: 10, type: 'percentage' },
      'VILLAMARIA': { discount: 15, type: 'percentage' },
      'HOTSALE40': { discount: 40, type: 'percentage' },
      'CYBER45': { discount: 45, type: 'percentage' }
    }
    
    const couponData = validCoupons[couponCode.toUpperCase()]
    
    if (couponData) {
      applyCoupon({
        code: couponCode.toUpperCase(),
        ...couponData
      })
      setCouponCode('')
      
      // Track analytics
      if (typeof window !== 'undefined' && (window as any).gtag) {
        (window as any).gtag('event', 'coupon_applied', {
          coupon_code: couponCode.toUpperCase(),
          discount_amount: couponData.discount
        })
      }
    } else {
      setCouponError('Cupón no válido o expirado')
    }
    
    setIsApplyingCoupon(false)
  }
  
  // ✅ SHOW CHECKOUT FORM (lazy loaded)
  if (checkoutStep >= 2) {
    return (
      <Suspense fallback={<LoadingSkeleton />}>
        <CheckoutForm
          step={checkoutStep}
          total={baseTotal}
          onBack={() => setCheckoutStep(1)}
          onNext={() => setCheckoutStep((prev) => Math.min(3, prev + 1) as 1 | 2 | 3)}
        />
      </Suspense>
    )
  }

  // ✅ PREVENT HYDRATION ISSUES
  if (!mounted) {
    return <LoadingSkeleton />
  }
  
  return (
    <>
      {/* ✅ STRUCTURED DATA - SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'CheckoutPage',
            name: 'Carrito de Compras - Azul Colchones',
            description: 'Finalizá tu compra de colchones con envío gratis',
            url: 'https://azulcolchones.com/carrito',
            provider: {
              '@type': 'Organization',
              name: 'Azul Colchones',
              url: 'https://azulcolchones.com'
            },
            paymentAccepted: ['Cash', 'Credit Card', 'Debit Card', 'Mercado Pago'],
            availableShippingMethod: {
              '@type': 'ShippingMethod',
              name: 'Envío Gratis Villa María',
              shippingCost: '0 ARS',
              deliveryTime: '24-48 horas'
            }
          })
        }}
      />

      <div className="min-h-screen pt-20 sm:pt-24 pb-12 sm:pb-16 bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950 relative overflow-x-hidden">
        {/* Background effects - SOLO DESKTOP */}
        <div className="hidden md:block fixed inset-0 bg-gradient-to-b from-blue-500/5 via-transparent to-transparent pointer-events-none" aria-hidden="true" />
        <div className="hidden md:block fixed inset-0 bg-[linear-gradient(rgba(59,130,246,.02)_1.5px,transparent_1.5px),linear-gradient(90deg,rgba(59,130,246,.02)_1.5px,transparent_1.5px)] bg-[size:64px_64px] pointer-events-none" aria-hidden="true" />

        <div className="container relative z-10 mx-auto px-3 sm:px-4">
          {/* Checkout Steps */}
          <CheckoutSteps currentStep={checkoutStep} />
          
          {/* Header - MOBILE OPTIMIZED */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 sm:mb-8 md:mb-12"
          >
            <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 rounded-xl sm:rounded-2xl bg-gradient-to-br from-blue-500 via-blue-600 to-cyan-500 flex items-center justify-center shadow-xl shadow-blue-500/30 flex-shrink-0">
                <Icons.ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white leading-tight">
                  Tu carrito
                </h1>
                <p className="text-sm sm:text-base md:text-lg text-zinc-400 mt-0.5 sm:mt-1">
                  {itemCount} {itemCount === 1 ? 'producto' : 'productos'} seleccionado{itemCount !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
            
            {/* Trust indicators - MOBILE STACK */}
            <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:gap-4 md:gap-6 text-xs sm:text-sm">
              <div className="flex items-center gap-1.5 sm:gap-2 text-emerald-400">
                <Icons.CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                <span className="font-semibold">Envío gratis Villa María</span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 text-blue-400">
                <Icons.Shield className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                <span className="font-semibold">Pago 100% seguro</span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 text-cyan-400">
                <Icons.CreditCard className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                <span className="font-semibold">Hasta 12 cuotas</span>
              </div>
            </div>
          </motion.div>

          {items.length === 0 ? (
            <EmptyCart />
          ) : (
            <div className="grid lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
              {/* Cart Items */}
              <div className="lg:col-span-2 space-y-3 sm:space-y-4 md:space-y-6">
                {/* Urgency Banner */}
                <UrgencyBanner type="stock" />
                
                {/* Shipping Progress */}
                <ShippingProgress current={subtotal} target={50000} />
                
                {/* Items List */}
                <AnimatePresence mode="popLayout">
                  {items.map((item, index) => {
                    const productImage = item.image || '/images/placeholder.jpg'
                    const hasDiscount = item.originalPrice && item.originalPrice > item.price
                    const discountPercent = hasDiscount 
                      ? Math.round(((item.originalPrice! - item.price) / item.originalPrice!) * 100)
                      : 0

                    return (
                      <motion.article
                        key={item.id}
                        layout
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20, height: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="bg-gradient-to-br from-zinc-900 to-zinc-950 rounded-xl sm:rounded-2xl md:rounded-3xl p-3 sm:p-4 md:p-6 border border-blue-500/20 hover:border-blue-400/40 transition-all duration-300 shadow-xl backdrop-blur-sm"
                      >
                        <div className="flex gap-3 sm:gap-4 md:gap-6">
                          {/* Image - MOBILE OPTIMIZED */}
                          <div className="relative w-16 h-16 sm:w-20 sm:h-20 md:w-28 md:h-28 lg:w-32 lg:h-32 bg-zinc-800 rounded-lg sm:rounded-xl md:rounded-2xl flex-shrink-0 overflow-hidden">
                            <Image
                              src={productImage}
                              alt={item.name}
                              fill
                              className="object-cover"
                              sizes="(max-width: 640px) 64px, (max-width: 768px) 80px, (max-width: 1024px) 112px, 128px"
                              loading="lazy"
                            />
                            
                            {/* Discount badge */}
                            {hasDiscount && (
                              <div className="absolute top-1 right-1 sm:top-2 sm:right-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-black text-[9px] sm:text-[10px] md:text-xs font-black px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md sm:rounded-lg shadow-lg">
                                -{discountPercent}%
                              </div>
                            )}
                            
                            {/* Stock badge */}
                            <div className="absolute bottom-1 left-1 sm:bottom-2 sm:left-2 bg-emerald-500/90 backdrop-blur-sm text-white text-[8px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-md flex items-center gap-0.5 sm:gap-1">
                              <Icons.Package className="w-2 h-2 sm:w-2.5 sm:h-2.5" />
                              Stock
                            </div>
                          </div>

                          {/* Info - MOBILE OPTIMIZED */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between mb-2 sm:mb-3 md:mb-4">
                              <div className="flex-1 min-w-0 pr-2">
                                <h3 className="text-sm sm:text-base md:text-lg lg:text-xl font-black text-white mb-1 sm:mb-2 line-clamp-2">
                                  {item.name}
                                </h3>
                                <div className="flex flex-wrap gap-1.5 sm:gap-2 text-[10px] sm:text-xs md:text-sm">
                                  <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 sm:py-1 bg-blue-500/20 text-blue-300 rounded-md sm:rounded-lg font-semibold">
                                    <Icons.TrendingUp className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                                    {item.size}
                                  </span>
                                  {item.variant && (
                                    <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 sm:py-1 bg-cyan-500/20 text-cyan-300 rounded-md sm:rounded-lg font-semibold">
                                      {item.variant}
                                    </span>
                                  )}
                                </div>
                              </div>
                              
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => removeItem(item.id)}
                                className="p-1.5 sm:p-2 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors flex-shrink-0"
                                aria-label="Eliminar producto"
                              >
                                <Icons.Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                              </motion.button>
                            </div>

                            <div className="flex items-end justify-between gap-2 sm:gap-4">
                              {/* Quantity - MOBILE COMPACTO */}
                              <div className="flex items-center gap-1.5 sm:gap-2 md:gap-3">
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                  className="w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 border-2 border-blue-500/20 rounded-lg flex items-center justify-center hover:border-blue-500 hover:bg-blue-500/20 transition-all text-white"
                                  disabled={item.quantity <= 1}
                                  aria-label="Disminuir cantidad"
                                >
                                  <Icons.Minus className="w-3 h-3 sm:w-4 sm:h-4" />
                                </motion.button>
                                
                                <span className="font-black text-white w-6 sm:w-8 md:w-10 text-center text-sm sm:text-base md:text-lg tabular-nums">
                                  {item.quantity}
                                </span>
                                
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                  className="w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 border-2 border-blue-500/20 rounded-lg flex items-center justify-center hover:border-blue-500 hover:bg-blue-500/20 transition-all text-white"
                                  aria-label="Aumentar cantidad"
                                >
                                  <Icons.Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                                </motion.button>
                              </div>

                              {/* Price - MOBILE OPTIMIZED */}
                              <div className="text-right">
                                {hasDiscount && (
                                  <p className="text-[10px] sm:text-xs md:text-sm text-zinc-500 line-through mb-0.5 sm:mb-1">
                                    {formatARS(item.originalPrice! * item.quantity)}
                                  </p>
                                )}
                                <p className="text-base sm:text-xl md:text-2xl lg:text-3xl font-black bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-300 bg-clip-text text-transparent">
                                  {formatARS(item.price * item.quantity)}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.article>
                    )
                  })}
                </AnimatePresence>
              </div>

              {/* Summary Sidebar - MOBILE OPTIMIZED */}
              <div className="lg:col-span-1">
                <div className="sticky top-20 sm:top-24 space-y-3 sm:space-y-4 md:space-y-6">
                  {/* Order Summary */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-gradient-to-br from-zinc-900 to-zinc-950 rounded-xl sm:rounded-2xl md:rounded-3xl p-4 sm:p-6 md:p-8 border border-blue-500/20 shadow-2xl backdrop-blur-sm"
                  >
                    <h3 className="text-lg sm:text-xl md:text-2xl font-black text-white mb-4 sm:mb-6 flex items-center gap-2 sm:gap-3">
                      <Icons.Package className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400" />
                      Resumen
                    </h3>

                    {/* Coupon Input - MOBILE OPTIMIZED */}
                    <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-white/5 rounded-lg sm:rounded-xl border border-blue-500/20">
                      <label className="block text-xs sm:text-sm font-bold text-white mb-2 sm:mb-3 flex items-center gap-1.5 sm:gap-2">
                        <Icons.Tag className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-400" />
                        ¿Tenés un cupón?
                      </label>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <input
                            type="text"
                            value={couponCode}
                            onChange={(e) => {
                              setCouponCode(e.target.value.toUpperCase())
                              setCouponError('')
                            }}
                            onKeyPress={(e) => e.key === 'Enter' && handleApplyCoupon()}
                            placeholder="CÓDIGO"
                            className="w-full px-3 sm:px-4 py-2 sm:py-2.5 md:py-3 bg-zinc-800 border-2 border-blue-500/20 rounded-lg sm:rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all uppercase font-mono text-xs sm:text-sm text-white placeholder-zinc-500"
                            disabled={!!coupon}
                          />
                        </div>
                        
                        {!coupon ? (
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleApplyCoupon}
                            disabled={isApplyingCoupon || !couponCode.trim()}
                            className="px-4 sm:px-6 py-2 sm:py-2.5 md:py-3 bg-gradient-to-r from-blue-600 to-cyan-500 text-white rounded-lg sm:rounded-xl font-bold text-xs sm:text-sm hover:from-blue-500 hover:to-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-500/30 disabled:shadow-none"
                          >
                            {isApplyingCoupon ? '...' : 'OK'}
                          </motion.button>
                        ) : (
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={removeCoupon}
                            className="px-3 sm:px-4 py-2 sm:py-2.5 md:py-3 bg-red-500 text-white rounded-lg sm:rounded-xl font-bold hover:bg-red-600 transition-all flex items-center shadow-lg"
                            aria-label="Eliminar cupón"
                          >
                            <Icons.X className="w-4 h-4" />
                          </motion.button>
                        )}
                      </div>
                      
                      {couponError && (
                        <motion.p
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-xs text-red-400 mt-2 flex items-center gap-1"
                        >
                          <Icons.X className="w-3 h-3" />
                          {couponError}
                        </motion.p>
                      )}
                      
                      {coupon && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="mt-2 sm:mt-3 inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 sm:py-2 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-lg text-xs font-bold"
                        >
                          <Icons.CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                          Cupón {coupon.code} aplicado
                        </motion.div>
                      )}
                    </div>

                    {/* Price Breakdown - MOBILE OPTIMIZED */}
                    <div className="space-y-3 sm:space-y-4 mb-4 sm:mb-6 pb-4 sm:pb-6 border-b border-blue-500/20">
                      <div className="flex justify-between text-zinc-400">
                        <span className="text-xs sm:text-sm md:text-base">Subtotal</span>
                        <span className="font-bold text-white text-xs sm:text-sm md:text-base">
                          {formatARS(subtotal)}
                        </span>
                      </div>
                      
                      {discount > 0 && (
                        <motion.div
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex justify-between text-emerald-400"
                        >
                          <span className="text-xs sm:text-sm md:text-base flex items-center gap-1.5 sm:gap-2">
                            <Icons.Tag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            Descuento
                          </span>
                          <span className="font-bold text-xs sm:text-sm md:text-base">
                            -{formatARS(discount)}
                          </span>
                        </motion.div>
                      )}
                      
                      <div className="flex justify-between text-zinc-400">
                        <span className="text-xs sm:text-sm md:text-base flex items-center gap-1.5 sm:gap-2">
                          <Icons.Truck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                          Envío
                        </span>
                        <span className="font-bold text-xs sm:text-sm md:text-base">
                          {shipping === 0 ? (
                            <span className="text-emerald-400 font-black">GRATIS</span>
                          ) : (
                            <span className="text-white">{formatARS(shipping)}</span>
                          )}
                        </span>
                      </div>
                    </div>

                    {/* INFO DE CUOTAS - HONESTO (sin montos ni %) */}
                    <div className="mb-4 sm:mb-6 pb-4 sm:pb-6 border-b border-blue-500/20">
                      <div className="flex items-start gap-2 sm:gap-3 p-3 sm:p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg sm:rounded-xl">
                        <Icons.CreditCard className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="text-white font-bold block text-xs sm:text-sm">
                            {TEXTO_CUOTAS}
                          </span>
                          <span className="text-[10px] sm:text-xs text-zinc-400">
                            El interés lo define Mercado Pago en el checkout
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Total a pagar (precio de contado) */}
                    <div className="flex justify-between items-center mb-4 sm:mb-6 p-3 sm:p-4 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-lg sm:rounded-xl border border-blue-500/20">
                      <div>
                        <span className="text-xs sm:text-sm text-zinc-400 block mb-0.5 sm:mb-1">
                          Total a pagar
                        </span>
                        <span className="text-base sm:text-lg md:text-xl font-bold text-white">Total</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-300 bg-clip-text text-transparent">
                          {formatARS(baseTotal)}
                        </span>
                      </div>
                    </div>

                    {/* Checkout Button - MOBILE FULL WIDTH */}
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setCheckoutStep(2)}
                      className="w-full py-3.5 sm:py-4 md:py-5 bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 bg-[length:200%_100%] hover:bg-[position:100%_0] text-white rounded-xl sm:rounded-2xl font-black text-sm sm:text-base md:text-lg shadow-2xl shadow-blue-500/50 transition-all duration-500 flex items-center justify-center gap-2 sm:gap-3 mb-3 sm:mb-4"
                    >
                      <span>Finalizar compra</span>
                      <Icons.ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                    </motion.button>

                    <Link href="/catalogo">
                      <button className="w-full py-3 sm:py-4 bg-white/5 hover:bg-white/10 border border-blue-500/20 text-white rounded-xl sm:rounded-2xl font-bold text-sm sm:text-base transition-all">
                        Seguir comprando
                      </button>
                    </Link>

                    {/* Security badges - MOBILE OPTIMIZED */}
                    <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-blue-500/20 space-y-2 sm:space-y-3">
                      <div className="flex items-center gap-2 sm:gap-3 text-zinc-400 text-xs sm:text-sm">
                        <Icons.Shield className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 flex-shrink-0" />
                        <span>Pago 100% seguro con MercadoPago</span>
                      </div>
                      <div className="flex items-center gap-2 sm:gap-3 text-zinc-400 text-xs sm:text-sm">
                        <Icons.Clock className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400 flex-shrink-0" />
                        <span>Entrega en 3 a 6 días hábiles</span>
                      </div>
                      <div className="flex items-center gap-2 sm:gap-3 text-zinc-400 text-xs sm:text-sm">
                        <Icons.Package className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400 flex-shrink-0" />
                        <span>Devolución gratuita 100 noches</span>
                      </div>
                    </div>
                  </motion.div>

                  {/* Trust Badges */}
                  <TrustBadges />
                  
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}