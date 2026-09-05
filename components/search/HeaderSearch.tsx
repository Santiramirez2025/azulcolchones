// components/search/HeaderSearch.tsx — Buscador del header con autocompletado
// predictivo. Baja el índice liviano de productos UNA vez (al enfocar) y filtra
// local (instantáneo). Muestra sugerencias con imagen + precio; Enter o "ver
// todos" van al catálogo con ?q=. Flechas ↑↓ para navegar, Esc para cerrar.
'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'

type Item = { name: string; slug: string; image: string | null; category: string; price: number }

export default function HeaderSearch({
  variant = 'desktop',
  onSubmitted,
}: {
  variant?: 'desktop' | 'mobile'
  onSubmitted?: () => void
}) {
  const router = useRouter()
  const [q, setQ] = useState('')
  const [index, setIndex] = useState<Item[]>([])
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const wrapRef = useRef<HTMLDivElement>(null)
  const loadedRef = useRef(false)

  const loadIndex = () => {
    if (loadedRef.current) return
    loadedRef.current = true
    fetch('/api/search-suggestions')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d)) setIndex(d)
      })
      .catch(() => {
        loadedRef.current = false
      })
  }

  const term = q.trim().toLowerCase()
  const matches =
    term.length >= 2
      ? index
          .filter(
            (p) =>
              p.name.toLowerCase().includes(term) ||
              (p.category || '').toLowerCase().includes(term),
          )
          .slice(0, 6)
      : []

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  const close = () => {
    setOpen(false)
    setActive(-1)
  }

  const goToCatalog = () => {
    const t = q.trim()
    router.push(t ? `/catalogo?q=${encodeURIComponent(t)}` : '/catalogo')
    close()
    onSubmitted?.()
  }

  const goToProduct = (slug: string) => {
    router.push(`/producto/${slug}`)
    close()
    setQ('')
    onSubmitted?.()
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (active >= 0 && matches[active]) goToProduct(matches[active].slug)
    else goToCatalog()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open || matches.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => (a + 1) % matches.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => (a <= 0 ? matches.length - 1 : a - 1))
    } else if (e.key === 'Escape') {
      close()
    }
  }

  const fmt = (n: number) => `$${n.toLocaleString('es-AR')}`

  return (
    <div ref={wrapRef} className={`relative ${variant === 'desktop' ? 'w-56 xl:w-72' : 'w-full'}`}>
      <form onSubmit={handleSubmit} role="search" aria-label="Buscar productos">
        <button
          type="submit"
          aria-label="Buscar"
          className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500 transition-colors hover:text-blue-400"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
          </svg>
        </button>
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setOpen(true)
            setActive(-1)
          }}
          onFocus={() => {
            loadIndex()
            setOpen(true)
          }}
          onKeyDown={handleKeyDown}
          placeholder="Buscar colchones, sommiers..."
          aria-label="Buscar productos"
          autoComplete="off"
          enterKeyHint="search"
          className="w-full rounded-xl border border-zinc-700/60 bg-zinc-900/70 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-zinc-500 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </form>

      {open && matches.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-[60] mt-2 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 shadow-2xl shadow-black/60">
          <ul>
            {matches.map((p, i) => (
              <li key={p.slug}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => goToProduct(p.slug)}
                  className={`flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors ${
                    i === active ? 'bg-zinc-800' : 'hover:bg-zinc-800/60'
                  }`}
                >
                  <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg bg-zinc-800 text-lg">
                    {p.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.image} alt="" className="h-full w-full object-cover" loading="lazy" />
                    ) : (
                      '🛏️'
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-white">{p.name}</span>
                    <span className="block text-xs text-zinc-400">{fmt(p.price)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={goToCatalog}
            className="block w-full border-t border-zinc-800 px-3 py-2.5 text-center text-xs font-semibold text-blue-400 transition-colors hover:bg-zinc-800/60"
          >
            Ver todos los resultados →
          </button>
        </div>
      )}
    </div>
  )
}
