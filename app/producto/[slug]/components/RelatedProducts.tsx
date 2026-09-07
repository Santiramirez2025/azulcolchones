// app/producto/[slug]/components/RelatedProducts.tsx — Relacionados (Light, lean).
// Scroller horizontal de cards simples. Sin framer ni quick-view placeholder.
'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Star, ChevronLeft, ChevronRight } from 'lucide-react'
import { formatARS } from '@/lib/utils/currency'
import { Badge } from '@/components/ds'

interface RelatedProductsProps {
  products: any[]
  title: string
}

function RelatedCard({ product }: { product: any }) {
  const discount = product.originalPrice > product.price ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0
  const rating = product.rating || 0
  return (
    <Link href={`/producto/${product.slug}`} className="group flex-shrink-0 w-[260px] rounded-xl2 border border-line bg-surface overflow-hidden shadow-card hover:shadow-pop transition-shadow">
      <div className="relative aspect-square bg-surface-soft">
        <Image src={product.images?.[0] || '/images/placeholder.jpg'} alt={product.name} fill sizes="260px" className="object-cover" />
        {discount > 0 && <span className="absolute top-3 left-3"><Badge tone="sale">−{discount}%</Badge></span>}
        {product.isBestSeller && discount === 0 && <span className="absolute top-3 left-3"><Badge tone="brand">Más vendido</Badge></span>}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-ink text-[15px] leading-snug line-clamp-2 min-h-[2.5rem] group-hover:text-brand transition-colors">{product.name}</h3>
        {rating > 0 && (
          <div className="flex items-center gap-1 mt-1.5">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="text-xs text-ink-muted font-medium">{rating.toFixed(1)}</span>
          </div>
        )}
        <div className="flex items-baseline gap-2 mt-2">
          <span className="text-xl font-bold text-ink tabular-nums">{formatARS(product.price)}</span>
          {discount > 0 && <span className="text-sm text-ink-subtle line-through">{formatARS(product.originalPrice)}</span>}
        </div>
      </div>
    </Link>
  )
}

export default function RelatedProducts({ products, title }: RelatedProductsProps) {
  const [canLeft, setCanLeft] = useState(false)
  const [canRight, setCanRight] = useState(true)
  const ref = useRef<HTMLDivElement>(null)

  const check = () => {
    const el = ref.current
    if (!el) return
    setCanLeft(el.scrollLeft > 4)
    setCanRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4)
  }

  useEffect(() => {
    check()
    const el = ref.current
    if (!el) return
    el.addEventListener('scroll', check)
    window.addEventListener('resize', check)
    return () => {
      el.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [products])

  if (!products || products.length === 0) return null

  const scroll = (dir: 'left' | 'right') => {
    ref.current?.scrollBy({ left: dir === 'left' ? -300 : 300, behavior: 'smooth' })
  }

  return (
    <section className="w-full" aria-labelledby="related-products-title">
      <div className="flex items-center justify-between gap-4 mb-6">
        <h2 id="related-products-title" className="font-display text-2xl font-bold text-ink">{title}</h2>
        <div className="hidden sm:flex items-center gap-2">
          <button onClick={() => scroll('left')} disabled={!canLeft} aria-label="Anterior" className="w-10 h-10 rounded-lg border border-line bg-white text-ink flex items-center justify-center disabled:opacity-40 hover:bg-surface-soft transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button onClick={() => scroll('right')} disabled={!canRight} aria-label="Siguiente" className="w-10 h-10 rounded-lg border border-line bg-white text-ink flex items-center justify-center disabled:opacity-40 hover:bg-surface-soft transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
      <div ref={ref} className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide scroll-smooth">
        {products.map((product) => (
          <RelatedCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  )
}
