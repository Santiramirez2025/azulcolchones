// components/home/ComboHeroCarousel.tsx — Hero de la home: carrusel publicitario
// de los combos 5 en 1. Autoplay + flechas + puntos + swipe táctil. 'use client'.
'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { formatARS } from '@/lib/utils/currency'
import { TEXTO_CUOTAS } from '@/lib/utils/pricing'
import type { NormalizedProduct } from '@/app/catalogo/components/types'

const AUTOPLAY_MS = 5000

export default function ComboHeroCarousel({ combos }: { combos: NormalizedProduct[] }) {
  const n = combos.length
  const [idx, setIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const startX = useRef<number | null>(null)

  const go = useCallback((i: number) => setIdx(((i % n) + n) % n), [n])

  useEffect(() => {
    if (n <= 1 || paused) return
    const t = setInterval(() => setIdx((i) => (i + 1) % n), AUTOPLAY_MS)
    return () => clearInterval(t)
  }, [n, paused])

  if (n === 0) return null

  return (
    <section
      className="relative bg-gradient-to-b from-blue-950/40 via-zinc-950 to-zinc-950 px-3 pb-8 pt-4 sm:px-6 sm:pt-6"
      aria-roledescription="carrusel"
      aria-label="Combos 5 en 1 destacados"
    >
      <div
        className="group relative mx-auto max-w-5xl overflow-hidden rounded-2xl border border-blue-500/20 bg-zinc-900 shadow-2xl shadow-blue-950/40"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={(e) => {
          startX.current = e.touches[0].clientX
          setPaused(true)
        }}
        onTouchEnd={(e) => {
          if (startX.current == null) return
          const dx = e.changedTouches[0].clientX - startX.current
          if (dx > 40) go(idx - 1)
          else if (dx < -40) go(idx + 1)
          startX.current = null
          setPaused(false)
        }}
      >
        {/* Track */}
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${idx * 100}%)` }}
        >
          {combos.map((c, i) => {
            const image = Array.isArray(c.images) ? c.images[0] : c.images
            return (
              <Link
                key={c.id}
                href={`/producto/${c.slug}`}
                className="relative block w-full shrink-0"
                aria-label={`Ver ${c.name}`}
              >
                <div className="relative aspect-[4/3] bg-zinc-800">
                  {image ? (
                    <Image
                      src={image}
                      alt={c.name}
                      fill
                      priority={i === 0}
                      sizes="(max-width: 1024px) 100vw, 1024px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-6xl">🎁</div>
                  )}

                  {/* CTA inferior con precio */}
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 sm:p-5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-blue-200 sm:text-base">
                        {c.name}
                      </p>
                      <p className="text-2xl font-black leading-none text-white sm:text-3xl">
                        {formatARS(c.price)}
                      </p>
                      <p className="mt-1 text-xs font-medium text-emerald-300 sm:text-sm">
                        {TEXTO_CUOTAS}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-black text-white shadow-lg shadow-blue-600/30 transition-colors group-hover:bg-blue-500 sm:px-5 sm:text-base">
                      Ver combo →
                    </span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

        {/* Flechas */}
        {n > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(idx - 1)}
              aria-label="Anterior"
              className="absolute left-2 top-1/2 hidden -translate-y-1/2 items-center justify-center rounded-full bg-black/40 p-2.5 text-white backdrop-blur-sm transition-colors hover:bg-black/70 sm:flex"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => go(idx + 1)}
              aria-label="Siguiente"
              className="absolute right-2 top-1/2 hidden -translate-y-1/2 items-center justify-center rounded-full bg-black/40 p-2.5 text-white backdrop-blur-sm transition-colors hover:bg-black/70 sm:flex"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        )}

        {/* Puntos */}
        {n > 1 && (
          <div className="absolute inset-x-0 top-3 flex justify-center gap-2">
            {combos.map((c, i) => (
              <button
                key={c.id}
                type="button"
                onClick={() => go(i)}
                aria-label={`Ir al combo ${i + 1}`}
                aria-current={i === idx}
                className={`h-2 rounded-full transition-all ${
                  i === idx ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
