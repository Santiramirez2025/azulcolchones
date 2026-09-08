// app/producto/[slug]/components/ImageGallery.tsx — Galería (Light), sin framer.
// Mantiene: swipe (mobile), teclado ←/→, prev/next, dots, miniaturas, favorito,
// badges y modal de zoom (desktop). Se quitó el zoom-on-hover inline (complejo).
'use client'

import Image from 'next/image'
import { useState, useCallback, useEffect, useRef } from 'react'
import { Heart, ChevronRight, ChevronLeft, Maximize2, Truck, Award } from 'lucide-react'
import { Badge } from '@/components/ds'
import ImageModal from './ImageModal'

interface ImageGalleryProps {
  images: string[]
  currentImage: string
  imageIndex: number
  setImageIndex: (index: number) => void
  setShowImageModal: (show: boolean) => void
  product: any
  isFavorite: boolean
  setIsFavorite: (fav: boolean) => void
  discountPercent: number
}

export default function ImageGallery({
  images,
  currentImage,
  imageIndex,
  setImageIndex,
  setShowImageModal,
  product,
  isFavorite,
  setIsFavorite,
  discountPercent,
}: ImageGalleryProps) {
  const [showModal, setShowModal] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const touchStart = useRef(0)
  const touchEnd = useRef(0)
  const canOpen = useRef(true)

  const go = useCallback(
    (dir: 1 | -1) => {
      if (images.length > 1) setImageIndex((imageIndex + dir + images.length) % images.length)
    },
    [imageIndex, images.length, setImageIndex],
  )

  useEffect(() => {
    if (showModal) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') go(-1)
      if (e.key === 'ArrowRight') go(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [showModal, go])

  const onTouchStart = (e: React.TouchEvent) => (touchStart.current = e.targetTouches[0].clientX)
  const onTouchMove = (e: React.TouchEvent) => (touchEnd.current = e.targetTouches[0].clientX)
  const onTouchEnd = () => {
    if (!touchStart.current || !touchEnd.current) return
    const d = touchStart.current - touchEnd.current
    if (d > 50) go(1)
    else if (d < -50) go(-1)
    touchStart.current = 0
    touchEnd.current = 0
  }

  const openModal = () => {
    if (window.innerWidth < 1024 || !canOpen.current) return
    setShowModal(true)
    setShowImageModal(true)
  }
  const closeModal = () => {
    setShowModal(false)
    setShowImageModal(false)
    canOpen.current = false
    setTimeout(() => (canOpen.current = true), 300)
  }

  return (
    <>
      <article className="lg:sticky lg:top-32 lg:self-start" aria-label="Galería de imágenes del producto">
        <div className="relative">
          {/* Badges + favorito */}
          <div className="absolute top-3 left-3 right-3 z-20 flex items-start justify-between pointer-events-none">
            <div className="flex flex-col gap-2 pointer-events-auto">
              {product.badge ? (
                <Badge tone="brand">{product.badge}</Badge>
              ) : product.isBestSeller ? (
                <Badge tone="brand">Más vendido</Badge>
              ) : null}
              {discountPercent > 0 && <Badge tone="sale">−{discountPercent}%</Badge>}
            </div>
            <button
              onClick={() => setIsFavorite(!isFavorite)}
              className="pointer-events-auto w-11 h-11 rounded-xl bg-white/90 backdrop-blur border border-line flex items-center justify-center shadow-card hover:bg-white transition-colors"
              aria-label={isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
              aria-pressed={isFavorite}
            >
              <Heart className={`w-5 h-5 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-ink-muted'}`} aria-hidden="true" />
            </button>
          </div>

          {/* Imagen principal */}
          <div
            className="relative aspect-square bg-surface-soft rounded-xl2 overflow-hidden group mb-3 border border-line"
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
            {currentImage ? (
              <button type="button" onClick={openModal} className="absolute inset-0 w-full h-full cursor-zoom-in lg:cursor-zoom-in" aria-label="Ampliar imagen">
                <Image
                  src={currentImage}
                  alt={`${product.name} — imagen ${imageIndex + 1} de ${images.length}`}
                  fill
                  className="object-cover"
                  priority={imageIndex === 0}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  onLoad={() => setLoaded(true)}
                />
                {!loaded && <span className="absolute inset-0 flex items-center justify-center bg-surface-soft"><span className="w-10 h-10 border-4 border-brand border-t-transparent rounded-full animate-spin" /></span>}
                <span className="hidden lg:flex absolute bottom-3 right-3 items-center gap-1.5 rounded-full bg-white/90 border border-line px-3 py-1.5 text-xs font-semibold text-ink-muted opacity-0 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="w-3.5 h-3.5" /> Ampliar
                </span>
              </button>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-ink-subtle text-sm">Foto en preparación</div>
            )}

            {images.length > 1 && (
              <>
                <button onClick={() => go(-1)} aria-label="Imagen anterior" className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 border border-line flex items-center justify-center text-ink shadow-card opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity z-10">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button onClick={() => go(1)} aria-label="Siguiente imagen" className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 border border-line flex items-center justify-center text-ink shadow-card opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity z-10">
                  <ChevronRight className="w-5 h-5" />
                </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 bg-white/80 border border-line px-2.5 py-1.5 rounded-full z-10">
                  {images.slice(0, 5).map((_, idx) => (
                    <button key={idx} onClick={() => setImageIndex(idx)} aria-label={`Ir a imagen ${idx + 1}`} aria-current={idx === imageIndex} className={`h-2 rounded-full transition-all ${idx === imageIndex ? 'bg-brand w-5' : 'bg-line-strong w-2 hover:bg-ink-subtle'}`} />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Miniaturas */}
          {images.length > 1 && (
            <nav className="grid grid-cols-4 gap-2 mb-4" aria-label="Miniaturas">
              {images.slice(0, 4).map((img, index) => (
                <button
                  key={index}
                  onClick={() => setImageIndex(index)}
                  aria-label={`Ver imagen ${index + 1}`}
                  aria-pressed={imageIndex === index}
                  className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-colors ${imageIndex === index ? 'border-brand' : 'border-line hover:border-line-strong'}`}
                >
                  <Image src={img} alt={`${product.name} — miniatura ${index + 1}`} fill sizes="20vw" className="object-cover" loading="lazy" />
                </button>
              ))}
            </nav>
          )}

          {/* Trust */}
          <div className="grid grid-cols-2 gap-3">
            <div className="text-center p-4 bg-surface-soft border border-line rounded-xl">
              <Truck className="w-6 h-6 text-brand mx-auto mb-2" aria-hidden="true" />
              <p className="text-sm font-semibold text-ink">Envío en Villa María</p>
            </div>
            <div className="text-center p-4 bg-surface-soft border border-line rounded-xl">
              <Award className="w-6 h-6 text-brand mx-auto mb-2" aria-hidden="true" />
              <p className="text-sm font-semibold text-ink">{product.warranty || 5} años de garantía</p>
            </div>
          </div>
        </div>
      </article>

      {showModal && <ImageModal isOpen={showModal} onClose={closeModal} images={images} currentIndex={imageIndex} productName={product.name} />}
    </>
  )
}
