'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useState, useEffect, useCallback, useRef } from 'react'
import { usePathname } from 'next/navigation'
import CartButton from '@/components/cart/CartButton'
import HeaderSearch from '@/components/search/HeaderSearch'
import { WhatsAppButton } from '@/components/ds'
import { useBodyScrollLock } from '@/lib/hooks/useBodyScrollLock'

const CONFIG = {
  location: 'Villa María',
  foundedYear: 1991,
} as const

// Navegación principal: 5 intenciones reales (no 10 páginas de contenido).
const NAV_MAIN = [
  { href: '/catalogo', label: 'Colchones' },
  { href: '/lista-precios', label: 'Lista de precios' },
  { href: '/arma-tu-combo', label: 'Combos' },
  { href: '/mayorista', label: 'Mayorista' },
]

// "Ayuda" agrupa lo secundario (antes eran 10 links sueltos en el header).
const NAV_HELP = [
  { href: '/asesor', label: 'Asesor de descanso' },
  { href: '/envios', label: 'Envíos' },
  { href: '/garantia', label: 'Garantía' },
  { href: '/preguntas-frecuentes', label: 'Preguntas frecuentes' },
  { href: '/nosotros', label: 'Nosotros' },
  { href: '/contacto', label: 'Contacto' },
]

const Icon = {
  Menu: (p: { className?: string }) => (
    <svg className={p.className ?? 'w-6 h-6'} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  ),
  X: (p: { className?: string }) => (
    <svg className={p.className ?? 'w-6 h-6'} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  ChevronDown: (p: { className?: string }) => (
    <svg className={p.className ?? 'w-4 h-4'} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  ),
  Verified: (p: { className?: string }) => (
    <svg className={p.className ?? 'w-4 h-4'} fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
    </svg>
  ),
}

function BrandLogo() {
  return (
    <Link href="/" className="flex items-center gap-3 flex-shrink-0" aria-label="Azul Colchones — Inicio">
      <span className="relative block w-11 h-11 lg:w-12 lg:h-12 rounded-full overflow-hidden ring-1 ring-line">
        <Image src="/logo-azul-colchones.png" alt="Azul Colchones" width={112} height={112} className="w-full h-full object-cover" priority />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display font-extrabold tracking-tight text-ink text-[17px] lg:text-[19px]">Azul Colchones</span>
        <span className="mt-1 text-[11px] font-medium text-ink-subtle">
          {CONFIG.location} · Desde {CONFIG.foundedYear}
        </span>
      </span>
    </Link>
  )
}

function PieroBadge() {
  return (
    <span className="hidden 2xl:inline-flex flex-shrink-0 items-center gap-1.5 ml-4 pl-4 border-l border-line whitespace-nowrap">
      <Icon.Verified className="w-4 h-4 text-brand" />
      <span className="text-[13px] font-semibold text-ink-muted">
        Distribuidor oficial <span className="text-ink font-bold">Piero</span>
      </span>
    </span>
  )
}

function HelpDropdown() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 h-11 px-3 rounded-lg text-[15px] font-medium text-ink-muted hover:text-ink hover:bg-surface-soft transition-colors"
        aria-expanded={open}
      >
        Ayuda
        <Icon.ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute top-full right-0 mt-2 w-64 rounded-xl border border-line bg-white shadow-pop py-2 z-50">
          {NAV_HELP.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`block px-4 py-2.5 text-[15px] transition-colors ${
                pathname === item.href ? 'text-brand font-semibold bg-brand-soft' : 'text-ink-muted hover:text-ink hover:bg-surface-soft'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Header() {
  const pathname = usePathname()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const closeMenu = useCallback(() => setIsMenuOpen(false), [])

  useEffect(() => {
    setIsMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    let ticking = false
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrolled(window.scrollY > 8)
          ticking = false
        })
        ticking = true
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useBodyScrollLock(isMenuOpen)

  if (pathname?.startsWith('/admin')) return null

  const isActive = (href: string) => pathname === href || (href !== '/' && pathname?.startsWith(href + '/'))

  return (
    <>
      <header
        className={`sticky top-0 z-50 bg-white/95 backdrop-blur-md transition-shadow ${
          scrolled ? 'shadow-card border-b border-line' : 'border-b border-line'
        }`}
      >
        <nav className="mx-auto max-w-content px-4 sm:px-6">
          <div className="flex items-center h-16 lg:h-[76px] gap-3">
            <div className="flex items-center flex-shrink-0">
              <BrandLogo />
              <PieroBadge />
            </div>

            {/* Desktop nav */}
            <div className="hidden lg:flex items-center gap-0.5 flex-shrink-0 ml-2">
              {NAV_MAIN.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center h-11 px-2.5 rounded-lg text-[15px] whitespace-nowrap transition-colors ${
                    isActive(item.href) ? 'text-brand font-semibold' : 'text-ink-muted font-medium hover:text-ink hover:bg-surface-soft'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <HelpDropdown />
            </div>

            {/* Desktop actions */}
            <div className="hidden lg:flex items-center gap-2 ml-auto flex-shrink min-w-0 pl-2">
              <HeaderSearch variant="desktop" />
              <CartButton variant="desktop" />
              <WhatsAppButton size="md" message="Hola! Quiero consultar por colchones">
                Consultar
              </WhatsAppButton>
            </div>

            {/* Mobile actions */}
            <div className="flex lg:hidden items-center gap-2 ml-auto">
              <CartButton variant="mobile" />
              <button
                onClick={() => setIsMenuOpen((v) => !v)}
                className="w-11 h-11 flex items-center justify-center rounded-xl bg-white border border-line text-ink active:scale-95 transition-transform"
                aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                aria-expanded={isMenuOpen}
              >
                {isMenuOpen ? <Icon.X /> : <Icon.Menu />}
              </button>
            </div>
          </div>

          {/* Mobile search row — siempre visible */}
          <div className="lg:hidden pb-3">
            <HeaderSearch variant="mobile" />
          </div>
        </nav>
      </header>

      {/* Mobile menu */}
      {isMenuOpen && (
        <>
          <div onClick={closeMenu} className="fixed inset-0 bg-ink/40 lg:hidden z-[60]" aria-hidden="true" />
          <div className="fixed inset-x-0 top-[64px] bottom-0 lg:hidden z-[70] bg-white overflow-y-auto">
            <div className="px-4 py-5 space-y-1">
              {NAV_MAIN.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  className={`flex items-center px-4 h-14 rounded-xl text-base transition-colors ${
                    isActive(item.href) ? 'bg-brand-soft text-brand font-semibold' : 'text-ink font-medium hover:bg-surface-soft'
                  }`}
                >
                  {item.label}
                </Link>
              ))}

              <div className="pt-3">
                <WhatsAppButton fullWidth message="Hola! Quiero consultar por colchones">
                  Consultar por WhatsApp
                </WhatsAppButton>
              </div>

              <div className="border-t border-line my-4" />

              <p className="px-4 pb-1 text-xs font-semibold uppercase tracking-wider text-ink-subtle">Ayuda</p>
              {NAV_HELP.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  className="flex items-center px-4 h-12 rounded-xl text-[15px] text-ink-muted hover:bg-surface-soft transition-colors"
                >
                  {item.label}
                </Link>
              ))}

              <div className="grid grid-cols-3 gap-2 pt-4">
                {[
                  { label: 'Villa María' },
                  { label: 'Envío en Villa María' },
                  { label: 'Hasta 12 cuotas' },
                ].map((chip) => (
                  <div key={chip.label} className="flex items-center justify-center text-center py-3 px-2 rounded-xl bg-surface-soft border border-line">
                    <span className="text-[11px] font-semibold text-ink-muted leading-tight">{chip.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  )
}
