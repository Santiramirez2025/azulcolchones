// app/producto/[slug]/product-client.tsx - ULTRA OPTIMIZADO MOBILE-FIRST 2025
// ✅ Performance | Accessibility | Conversion | Analytics | UX | Responsive
'use client'

import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, ShoppingCart, AlertCircle, TrendingUp, CreditCard } from 'lucide-react'
import { useCartStore } from '@/lib/store/cart-store'
import type { ProductWithRelations, StockInfo, Breadcrumb } from '@/lib/types/product'
import type { ProductVariant, Review } from '@prisma/client'
import { formatARS } from '@/lib/utils/currency'
import { calcularTodasLasCuotas, TEXTO_CUOTAS } from '@/lib/utils/pricing'

// Component imports
import Breadcrumbs from './components/Breadcrumbs'
import StickyBar from './components/StickyBar'
import ImageGallery from './components/ImageGallery'
import ProductInfo from './components/ProductInfo'
import TabsSection from './components/TabsSection'
import RelatedProducts from './components/RelatedProducts'
import ImageModal from './components/ImageModal'

// Helper imports
import { calculateRatings, generateFaqs, isComboProduct, getMarketingFeatures } from '@/lib/helpers/product-utils'
import { trackViewItem, trackAddToCart } from '@/lib/funnel'
import { throttle } from '@/lib/utils/performance'

// ============================================================================
// CONSTANTS
// ============================================================================

const TOAST_DURATION = 3000
const MAX_QUANTITY = 10
const PLACEHOLDER_IMAGE = '/images/placeholder.jpg'
const SCROLL_THROTTLE_MS = 100
const LOW_STOCK_THRESHOLD = 5
const RECENT_VIEWS_KEY = 'recent_product_views'
const FREE_SHIPPING_THRESHOLD = 50000

// ============================================================================
// TYPES
// ============================================================================

type TabType = 'description' | 'specs' | 'reviews' | 'faq'

interface ToastState {
  show: boolean
  type: 'success' | 'error' | 'info'
  message: string
  description?: string
  action?: {
    label: string
    onClick: () => void
  }
}

interface ProductClientProps {
  product: ProductWithRelations
  initialSku?: string
  relatedProducts: any[]
  similarProducts: any[]
  reviews: Review[]
  stockInfo: StockInfo
  breadcrumbs: Breadcrumb[]
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function ProductClient({ 
  product, 
  initialSku,
  relatedProducts = [],
  similarProducts = [],
  reviews = [],
  stockInfo,
  breadcrumbs = []
}: ProductClientProps) {
  const router = useRouter()
  const addItem = useCartStore(state => state.addItem)
  
  // Refs
  const productRef = useRef<HTMLDivElement>(null)
  const toastTimeoutRef = useRef<NodeJS.Timeout>()
  const impressionTracked = useRef(false)
  
  // ✅ MEMOIZED ARRAYS - Performance optimization
  const images = useMemo(() => {
    const imgs = Array.isArray(product.images) 
      ? product.images 
      : typeof product.images === 'string'
        ? JSON.parse(product.images)
        : []
    return imgs
  }, [product.images])
  
  // Características de venta enriquecidas (para combos genera contenido de marketing).
  const marketingFeatures = useMemo(() => getMarketingFeatures(product), [product])

  const rawFeatures = useMemo<string[]>(() => {
    const f = Array.isArray(product.features)
      ? product.features
      : typeof product.features === 'string'
        ? (() => { try { return JSON.parse(product.features) } catch { return [] } })()
        : []
    return Array.isArray(f) ? f : []
  }, [product.features])

  const rawHighlights = useMemo<string[]>(
    () => (Array.isArray((product as any).highlights) ? (product as any).highlights : []),
    [product],
  )

  // Lista corta (string[]) para la ficha (ProductInfo).
  const features = useMemo<string[]>(() => {
    if (isComboProduct(product)) return marketingFeatures.map((m) => m.name)
    if (rawFeatures.length) return rawFeatures
    if (rawHighlights.length) return rawHighlights
    return marketingFeatures.map((m) => m.name)
  }, [product, rawFeatures, rawHighlights, marketingFeatures])
  
  const variants = useMemo(() => {
    return Array.isArray(product.variants) ? product.variants : []
  }, [product.variants])
  
  // ✅ FIX: Normalizar reviews para convertir Date a string y null a undefined
  const normalizedReviews = useMemo(() => {
    return reviews.map(review => ({
      ...review,
      createdAt: review.createdAt instanceof Date 
        ? review.createdAt.toISOString() 
        : review.createdAt,
      updatedAt: review.updatedAt instanceof Date 
        ? review.updatedAt.toISOString() 
        : review.updatedAt,
      title: review.title ?? undefined, // Normalizar null a undefined
    }))
  }, [reviews])
  
  // ============================================================================
  // STATE
  // ============================================================================
  
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    () => variants.find(variant => variant.sku === initialSku) ?? variants[0] ?? null,
  )
  const [quantity, setQuantity] = useState(1)
  const [selectedCuotas, setSelectedCuotas] = useState<number | null>(null)
  const [activeTab, setActiveTab] = useState<TabType>('description')
  const [imageIndex, setImageIndex] = useState(0)
  const [showImageModal, setShowImageModal] = useState(false)
  const [isFavorite, setIsFavorite] = useState(false)
  const [showShareMenu, setShowShareMenu] = useState(false)
  const [showStickyBar, setShowStickyBar] = useState(false)
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null)
  const [isAddingToCart, setIsAddingToCart] = useState(false)

  const [toast, setToast] = useState<ToastState>({
    show: false,
    type: 'success',
    message: '',
  })
  
  // ============================================================================
  // COMPUTED VALUES
  // ============================================================================
  
  const averageRatings = useMemo(
    () => calculateRatings(normalizedReviews, product.rating), 
    [normalizedReviews, product.rating]
  )
  
  const faqs = useMemo(() => generateFaqs(product), [product])
  
  const basePrice = selectedVariant?.price || product.price
  const originalPrice = selectedVariant?.originalPrice || product.originalPrice || undefined
  
  const todasLasCuotas = useMemo(() => calcularTodasLasCuotas(basePrice), [basePrice])
  const cuotaSeleccionada = useMemo(() => {
    if (selectedCuotas === null) return null
    return todasLasCuotas.find(c => c.cuotas === selectedCuotas) || null
  }, [selectedCuotas, todasLasCuotas])
  
  const currentPrice = cuotaSeleccionada ? cuotaSeleccionada.precioTotal : basePrice

  const savings = originalPrice ? originalPrice - basePrice : 0
  const discountPercent = originalPrice 
    ? Math.round(((originalPrice - basePrice) / originalPrice) * 100)
    : 0
  
  const currentStock = selectedVariant?.stock ?? stockInfo.quantity ?? 0
  const isOutOfStock = !product.inStock || currentStock === 0

  const currentImage = images.length > 0 
    ? images[imageIndex] 
    : product.images[0] || PLACEHOLDER_IMAGE

  // ✅ FIX: Enhanced product con normalización de tipos null a undefined
  const enhancedProduct = useMemo(() => {
    // En combos (o sin features/highlights) usamos las tarjetas de marketing ricas.
    const useMarketing = isComboProduct(product) || (rawFeatures.length === 0 && rawHighlights.length === 0)
    const tabFeatures = useMarketing
      ? marketingFeatures
      : rawFeatures.length
        ? rawFeatures
        : rawHighlights
    const base: any = {
      ...product,
      features: tabFeatures,
    }
    
    // Normalizar null a undefined solo para propiedades que existen
    const nullableProps = [
      'firmness', 'comfort', 'support', 'breathability', 'durability',
      'originalPrice', 'compareAtPrice', 'discount', 'warranty', 
      'trialNights', 'sku', 'brand', 'material', 'height', 'weight',
      'certifications', 'careInstructions', 'shippingInfo', 'returnPolicy',
      'seoTitle', 'seoDescription', 'seoKeywords'
    ]
    
    nullableProps.forEach(prop => {
      if (prop in product) {
        base[prop] = (product as any)[prop] ?? undefined
      }
    })
    
    return base
  }, [product, rawFeatures, rawHighlights, marketingFeatures])

  // ============================================================================
  // HANDLERS
  // ============================================================================
  
  const showToast = useCallback((
    type: 'success' | 'error' | 'info', 
    message: string, 
    description?: string,
    action?: { label: string; onClick: () => void }
  ) => {
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current)
    }
    
    setToast({ show: true, type, message, description, action })
    
    toastTimeoutRef.current = setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }))
    }, TOAST_DURATION)
  }, [])

  const handleViewCart = useCallback(() => {
    router.push('/carrito')
  }, [router])

  const handleCuotasChange = useCallback((cuotas: number | null) => {
    setSelectedCuotas(cuotas)
    
    // ✅ ANALYTICS - Track payment method selection
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'select_promotion', {
        promotion_name: cuotas ? `${cuotas} cuotas` : 'Contado',
        creative_name: 'payment_plan',
        creative_slot: 'product_page'
      })
    }
  }, [])

  // ============================================================================
  // EFFECTS
  // ============================================================================
  
  // ✅ ANALYTICS - Track product view impression
  useEffect(() => {
    if (!impressionTracked.current) {
      // Funnel: vio el producto (GA4 view_item + Meta ViewContent + TikTok ViewContent).
      // id = slug para matchear el catálogo de Meta (retargeting dinámico).
      trackViewItem({ id: product.slug, name: product.name, price: basePrice, category: product.category })
      
      // Store recent view for recommendations
      try {
        const recentViews = JSON.parse(localStorage.getItem(RECENT_VIEWS_KEY) || '[]')
        const updatedViews = [
          { id: product.id, slug: product.slug, timestamp: Date.now() },
          ...recentViews.filter((v: any) => v.id !== product.id)
        ].slice(0, 10)
        localStorage.setItem(RECENT_VIEWS_KEY, JSON.stringify(updatedViews))
      } catch (e) {
        if (process.env.NODE_ENV === 'development') {
          console.error('Error storing recent view:', e)
        }
      }
      
      impressionTracked.current = true
    }
  }, [product.id, product.slug, product.name, product.category, basePrice, savings])
  
  // ✅ PERFORMANCE - Throttled scroll detection for sticky bar
  useEffect(() => {
    const handleScroll = throttle(() => {
      if (productRef.current) {
        const rect = productRef.current.getBoundingClientRect()
        setShowStickyBar(rect.bottom < 0)
      }
    }, SCROLL_THROTTLE_MS)
    
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])
  
  // Cleanup
  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) {
        clearTimeout(toastTimeoutRef.current)
      }
    }
  }, [])

  // ============================================================================
  // ADD TO CART HANDLER - OPTIMIZADO CON ANALYTICS
  // ============================================================================
  
  const handleAddToCart = useCallback(async () => {
    if (isAddingToCart || isOutOfStock) return
    
    const paymentPlan = cuotaSeleccionada 
      ? `${cuotaSeleccionada.cuotas} cuotas` 
      : 'Contado'
    
    setIsAddingToCart(true)
    
    try {
      addItem({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: currentPrice,
        originalPrice: originalPrice || undefined,
        quantity: quantity,
        image: currentImage,
        images: images.length > 0 ? images : (product.images[0] ? [product.images[0]] : []),
        size: selectedVariant?.size || 'Estándar',
        variant: selectedVariant?.dimensions || undefined,
        sku: selectedVariant?.sku || product.sku || undefined,
        maxQuantity: MAX_QUANTITY,
        inStock: product.inStock,
        category: product.category,
        rating: product.rating,
        isBestSeller: product.isBestSeller
      })
      
      const description = cuotaSeleccionada
        ? `${quantity} ${quantity === 1 ? 'unidad' : 'unidades'} · ${cuotaSeleccionada.cuotas} cuotas de ${cuotaSeleccionada.formatted.precioCuota}`
        : `${quantity} ${quantity === 1 ? 'unidad' : 'unidades'} · Pago de contado`
      
      showToast(
        'success',
        '¡Agregado al carrito!',
        description,
        {
          label: 'Ver carrito',
          onClick: handleViewCart
        }
      )
      
      // Funnel: agregó al carrito (GA4 add_to_cart + Meta AddToCart + TikTok AddToCart).
      trackAddToCart({
        id: product.slug,
        name: product.name,
        price: currentPrice,
        quantity,
        category: product.category,
      })
      
      // Suggest related products
      setTimeout(() => {
        if (relatedProducts.length > 0) {
          const scrollToRelated = () => {
            document.querySelector('[data-related-products]')?.scrollIntoView({ 
              behavior: 'smooth',
              block: 'start'
            })
          }
          showToast(
            'info',
            '💡 Completá tu pedido',
            'Descubrí productos complementarios',
            { label: 'Ver más', onClick: scrollToRelated }
          )
        }
      }, 2000)
      
    } catch (error) {
      console.error('AddToCart error:', error)
      showToast(
        'error',
        'Error al agregar al carrito',
        'Por favor, intentá de nuevo'
      )
    } finally {
      setIsAddingToCart(false)
    }
  }, [
    isAddingToCart,
    isOutOfStock,
    product,
    currentPrice,
    originalPrice,
    quantity,
    currentImage,
    images,
    selectedVariant,
    cuotaSeleccionada,
    addItem,
    showToast,
    relatedProducts.length,
    handleViewCart
  ])

  // ✅ SHARE HANDLER CON ANALYTICS
  const handleShare = useCallback(async (platform?: string) => {
    const url = window.location.href
    const text = `${product.name} - ${product.subtitle || ''} | Azul Colchones Villa María`
    
    if (platform === 'copy') {
      try {
        await navigator.clipboard.writeText(url)
        showToast('success', '¡Link copiado!', 'URL copiada al portapapeles')
        setShowShareMenu(false)
        
        // ✅ ANALYTICS - Share event
        if (typeof window !== 'undefined' && (window as any).gtag) {
          (window as any).gtag('event', 'share', {
            method: 'copy_link',
            content_type: 'product',
            item_id: product.id
          })
        }
      } catch (error) {
        showToast('error', 'Error al copiar', 'No se pudo copiar el enlace')
      }
      return
    }
    
    if (platform === 'native' && navigator.share) {
      try {
        await navigator.share({ title: product.name, text, url })
        setShowShareMenu(false)
        
        if (typeof window !== 'undefined' && (window as any).gtag) {
          (window as any).gtag('event', 'share', {
            method: 'native',
            content_type: 'product',
            item_id: product.id
          })
        }
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          if (process.env.NODE_ENV === 'development') {
            console.error('Share error:', error)
          }
        }
      }
      return
    }
    
    const shareUrls: Record<string, string> = {
      whatsapp: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
    }
    
    if (platform && shareUrls[platform]) {
      window.open(shareUrls[platform], '_blank', 'noopener,noreferrer')
      setShowShareMenu(false)
      
      if (typeof window !== 'undefined' && (window as any).gtag) {
        (window as any).gtag('event', 'share', {
          method: platform,
          content_type: 'product',
          item_id: product.id
        })
      }
    } else {
      setShowShareMenu(!showShareMenu)
    }
  }, [product, showToast, showShareMenu])

  const handleVariantChange = useCallback((variant: ProductVariant) => {
    setSelectedVariant(variant)
    
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'select_item', {
        item_list_name: 'Product Variants',
        items: [{
          item_id: product.id,
          item_name: product.name,
          item_variant: variant.size
        }]
      })
    }
  }, [product.id, product.name])

  const handleTabChange = useCallback((tab: string) => {
    setActiveTab(tab as TabType)
  }, [])

  // ============================================================================
  // RENDER - MOBILE OPTIMIZED
  // ============================================================================
  
  return (
    <div className="min-h-screen w-full bg-white overflow-x-hidden antialiased">
      {/* ✅ ACCESSIBILITY - Skip to content */}
      <a
        href="#product-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-brand focus:text-white focus:rounded-lg focus:font-semibold"
      >
        Saltar al contenido principal
      </a>

      {/* ✅ TOAST NOTIFICATION - MOBILE OPTIMIZED */}
      <AnimatePresence>
        {toast.show && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`fixed top-20 sm:top-24 left-1/2 -translate-x-1/2 z-50 px-4 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl shadow-2xl border ${
              toast.type === 'success'
                ? 'bg-gradient-to-r from-emerald-600 to-green-600 border-emerald-400/20'
                : toast.type === 'info'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 border-blue-400/20'
                : 'bg-gradient-to-r from-red-600 to-rose-600 border-red-400/20'
            } text-white max-w-[calc(100vw-2rem)] sm:max-w-md w-full backdrop-blur-sm`}
            role="alert"
            aria-live="polite"
          >
            <div className="flex items-start gap-2 sm:gap-3">
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0 mt-0.5" aria-hidden="true" />
              ) : toast.type === 'info' ? (
                <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm sm:text-base">{toast.message}</p>
                {toast.description && (
                  <p className="text-xs sm:text-sm opacity-90 mt-0.5">{toast.description}</p>
                )}
                {toast.action && (
                  <button
                    onClick={toast.action.onClick}
                    className="mt-2 text-xs sm:text-sm font-semibold underline hover:no-underline inline-flex items-center gap-1 transition-transform hover:translate-x-1"
                  >
                    {toast.action.label} →
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Breadcrumbs productName={product.name} />

      <StickyBar 
        show={showStickyBar}
        product={product}
        currentPrice={currentPrice}
        originalPrice={originalPrice}
        quantity={quantity}
        setQuantity={setQuantity}
        isOutOfStock={isOutOfStock}
        handleAddToCart={handleAddToCart}
        currentImage={currentImage}
      />

      <div 
        id="product-content"
        className="max-w-screen-2xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-6 sm:py-8 md:py-12 relative z-10" 
        ref={productRef}
      >
        {/* TRUST BANNER HONESTO — sin escasez falsa ni "viewers" inventados */}
        <div className="mb-5 sm:mb-6 flex flex-col sm:flex-row flex-wrap gap-2 sm:gap-3 justify-center">
          {[
            'Distribuidor oficial Piero',
            '+35 años de experiencia',
            (product as any).bajoPedido
              ? 'Bajo pedido · consultá stock y plazo'
              : 'Entrega 24-72 hs con stock en Villa María',
            product.warranty ? `Garantía oficial ${product.warranty} años` : null,
          ]
            .filter(Boolean)
            .map((label) => (
              <div key={label as string} className="bg-surface-soft border border-line text-ink-muted px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-brand" aria-hidden="true" />
                <span>{label}</span>
              </div>
            ))}
        </div>

        {/* Main Grid - MOBILE OPTIMIZED */}
        <div className="grid lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 mb-12 sm:mb-16 md:mb-24">
          <ImageGallery
            images={images}
            currentImage={currentImage}
            imageIndex={imageIndex}
            setImageIndex={setImageIndex}
            setShowImageModal={setShowImageModal}
            product={product}
            isFavorite={isFavorite}
            setIsFavorite={setIsFavorite}
            discountPercent={discountPercent}
          />

          <ProductInfo
            product={product}
            averageRatings={averageRatings}
            currentPrice={currentPrice}
            basePrice={basePrice}
            originalPrice={originalPrice}
            savings={savings}
            stockInfo={stockInfo}
            variants={variants}
            selectedVariant={selectedVariant}
            setSelectedVariant={handleVariantChange}
            quantity={quantity}
            setQuantity={setQuantity}
            isOutOfStock={isOutOfStock}
            handleAddToCart={handleAddToCart}
            isFavorite={isFavorite}
            setIsFavorite={setIsFavorite}
            handleShare={handleShare}
            showShareMenu={showShareMenu}
            features={features}
            setActiveTab={handleTabChange}
            todasLasCuotas={todasLasCuotas}
            selectedCuotas={selectedCuotas}
            onCuotasChange={handleCuotasChange}
          />
        </div>

        {/* Tabs Section - MOBILE OPTIMIZED */}
        <section className="border-t border-line py-12 sm:py-16 md:py-24">
          <TabsSection
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            product={enhancedProduct}
            reviews={normalizedReviews}
            averageRatings={averageRatings}
            faqs={faqs}
            expandedFaq={expandedFaq}
            setExpandedFaq={setExpandedFaq}
          />
        </section>

        {/* Related Products - MOBILE OPTIMIZED */}
        {relatedProducts.length > 0 && (
          <section 
            className="border-t border-line py-12 sm:py-16 md:py-24"
            data-related-products
          >
            <RelatedProducts 
              products={relatedProducts}
              title="También te puede interesar"
            />
          </section>
        )}

        {/* ✅ FINAL CTA SECTION - MOBILE OPTIMIZED */}
        {!isOutOfStock && (
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="border-t border-line py-12 sm:py-16 md:py-24"
          >
            <div className="max-w-3xl mx-auto text-center space-y-5">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink px-4">
                ¿Listo para mejorar tu descanso?
              </h2>
              <p className="text-ink-muted text-base sm:text-lg px-4">
                Envío en Villa María · {product.warranty || 5} años de garantía · Compra segura
              </p>

              <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-2 sm:gap-3 text-sm text-ink-muted px-4">
                <div className="flex items-center gap-2 px-4 py-2 bg-surface border border-line rounded-lg w-full sm:w-auto justify-center">
                  <CreditCard className="w-4 h-4 flex-shrink-0 text-brand" aria-hidden="true" />
                  <span>{TEXTO_CUOTAS}</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-surface border border-line rounded-lg w-full sm:w-auto justify-center">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-wa" aria-hidden="true" />
                  <span>{product.trialNights || 100} noches de prueba</span>
                </div>
              </div>

              <div className="space-y-3 px-4">
                <button
                  onClick={handleAddToCart}
                  disabled={isAddingToCart}
                  className="w-full sm:max-w-md sm:mx-auto min-h-[56px] px-8 bg-brand text-white font-bold text-lg rounded-xl hover:bg-brand-strong transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                  <span>Agregar al carrito</span>
                </button>
                <div className="text-center">
                  <p className="text-2xl sm:text-3xl font-bold text-ink tabular-nums">{formatARS(currentPrice * quantity)}</p>
                  <p className="text-sm text-ink-muted font-medium">Precio de contado · {TEXTO_CUOTAS}</p>
                </div>
              </div>
            </div>
          </motion.section>
        )}
      </div>

      <ImageModal
        isOpen={showImageModal}
        onClose={() => setShowImageModal(false)}
        images={images}
        currentIndex={imageIndex}
        productName={product.name}
      />
    </div>
  )
}