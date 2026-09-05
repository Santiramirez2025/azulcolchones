// components/marketing/PromoBar.tsx — Barra superior de oferta con cuenta
// regresiva REAL (lee la fecha de lib/promo.ts). Client component: el reloj
// se renderiza sólo tras montar para evitar mismatch de hidratación.
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { PROMO } from '@/lib/promo'

type Remaining = { d: number; h: number; m: number; s: number } | null

function getRemaining(target: number): Remaining {
  const diff = target - Date.now()
  if (diff <= 0) return null
  return {
    d: Math.floor(diff / 86_400_000),
    h: Math.floor((diff % 86_400_000) / 3_600_000),
    m: Math.floor((diff % 3_600_000) / 60_000),
    s: Math.floor((diff % 60_000) / 1_000),
  }
}

const pad = (n: number) => String(n).padStart(2, '0')

// v === undefined → placeholder "--" (mismo ancho en tabular-nums). Así el box
// del contador ocupa el mismo espacio en server, primer render de cliente y tras
// montar → su aparición NO agranda la barra ni empuja el hero (sin CLS).
function Unit({ v, l }: { v?: number; l: string }) {
  return (
    <span className="inline-flex items-baseline gap-0.5">
      <span className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-sm font-bold tabular-nums leading-none">
        {v == null ? '--' : pad(v)}
      </span>
      <span className="text-[10px] text-white/70">{l}</span>
    </span>
  )
}

export default function PromoBar() {
  const target = new Date(PROMO.endsAt).getTime()
  const [rem, setRem] = useState<Remaining>(null)
  const [mounted, setMounted] = useState(false)
  const [closed, setClosed] = useState(false)

  useEffect(() => {
    setMounted(true)
    setRem(getRemaining(target))
    const id = setInterval(() => setRem(getRemaining(target)), 1000)
    return () => clearInterval(id)
  }, [target])

  if (!PROMO.active || closed) return null
  if (mounted && !rem) return null // la promo terminó → la barra desaparece sola

  return (
    <div className="relative z-40 overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-8 py-2 text-center sm:px-10">
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
          <span className="animate-pulse" aria-hidden>⏳</span>
          <span className="uppercase tracking-wide">{PROMO.title}</span>
          <span className="hidden font-normal text-white/85 sm:inline">· {PROMO.subtitle}</span>
        </span>

        {/* El contador se renderiza SIEMPRE (con placeholder '--' hasta montar)
            para reservar su espacio y evitar el shift al aparecer. */}
        <span className="inline-flex items-center gap-1.5">
          <span className="text-xs text-white/70">termina en</span>
          <Unit v={rem?.d} l="d" />
          <Unit v={rem?.h} l="h" />
          <Unit v={rem?.m} l="m" />
          <span className="hidden sm:inline-flex">
            <Unit v={rem?.s} l="s" />
          </span>
        </span>

        <Link
          href={PROMO.ctaHref}
          className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-sm font-bold text-blue-700 shadow-sm transition-transform hover:scale-105"
        >
          {PROMO.ctaText} →
        </Link>
      </div>

      <button
        onClick={() => setClosed(true)}
        aria-label="Cerrar aviso"
        className="absolute right-2 top-1/2 -translate-y-1/2 px-1 text-lg leading-none text-white/60 transition-colors hover:text-white"
      >
        ×
      </button>
    </div>
  )
}
