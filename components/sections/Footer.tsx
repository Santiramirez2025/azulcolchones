'use client'

import Link from 'next/link'
import { storeLocations, storeMap } from '@/lib/store-locations'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { Instagram, Facebook, MapPin, Clock, ShieldCheck, Truck, CreditCard } from 'lucide-react'
import { WhatsAppButton } from '@/components/ds'

const COL_COMPRAR = [
  { href: '/catalogo', label: 'Colchones' },
  { href: '/lista-precios', label: 'Lista de precios' },
  { href: '/arma-tu-combo', label: 'Armá tu combo' },
  { href: '/mayorista', label: 'Mayorista' },
]
const COL_AYUDA = [
  { href: '/asesor', label: 'Asesor de descanso' },
  { href: '/envios', label: 'Envíos' },
  { href: '/garantia', label: 'Garantía' },
  { href: '/preguntas-frecuentes', label: 'Preguntas frecuentes' },
  { href: '/nosotros', label: 'Nosotros' },
  { href: '/contacto', label: 'Contacto' },
]
const COL_GUIAS = [
  { href: '/guia-compra', label: 'Guía de compra' },
  { href: '/dormitorio-perfecto', label: 'Dormitorio perfecto' },
  { href: '/dormir-rapido', label: 'Dormir rápido' },
  { href: '/cuidado-colchon', label: 'Cuidado del colchón' },
  { href: '/higiene-sueno', label: 'Higiene del sueño' },
  { href: '/opiniones', label: 'Opiniones' },
]
const COL_LEGAL = [
  { href: '/terminos', label: 'Términos' },
  { href: '/privacidad', label: 'Privacidad' },
  { href: '/cookies', label: 'Cookies' },
  { href: '/condiciones-compra', label: 'Condiciones de compra' },
  { href: '/aviso-legal', label: 'Aviso legal' },
]

const TRUST = [
  { icon: ShieldCheck, title: 'Garantía oficial Piero', sub: 'Respaldo de fábrica' },
  { icon: Truck, title: 'Envío en Villa María', sub: 'Coordinamos por WhatsApp' },
  { icon: CreditCard, title: 'Hasta 12 cuotas', sub: 'Con tarjeta' },
]

function LinkList({ title, items }: { title: string; items: { href: string; label: string }[] }) {
  return (
    <div>
      <h3 className="text-ink font-bold text-sm mb-4">{title}</h3>
      <nav className="flex flex-col gap-2.5">
        {items.map((i) => (
          <Link key={i.href} href={i.href} className="text-ink-muted hover:text-brand transition-colors text-sm">
            {i.label}
          </Link>
        ))}
      </nav>
    </div>
  )
}

export default function Footer() {
  const pathname = usePathname()
  const currentYear = new Date().getFullYear()
  const yearsOfExperience = currentYear - 1991

  if (pathname?.startsWith('/admin')) return null

  return (
    <footer className="bg-surface-soft border-t border-line">
      {/* Trust bar */}
      <div className="border-b border-line">
        <div className="mx-auto max-w-content px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-8">
            {TRUST.map(({ icon: Ico, title, sub }) => (
              <div key={title} className="flex items-center gap-3.5">
                <span className="flex-shrink-0 w-11 h-11 rounded-xl bg-brand-soft flex items-center justify-center">
                  <Ico className="w-5 h-5 text-brand" />
                </span>
                <div>
                  <div className="text-ink font-semibold text-[15px]">{title}</div>
                  <div className="text-ink-subtle text-sm">{sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main */}
      <div className="mx-auto max-w-content px-5 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3 mb-5" aria-label="Azul Colchones — Inicio">
              <span className="block w-14 h-14 rounded-full overflow-hidden ring-1 ring-line">
                <Image src="/logo-azul-colchones.png" alt="Azul Colchones" width={128} height={128} className="w-full h-full object-cover" />
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-display font-extrabold tracking-tight text-ink text-xl">Azul Colchones</span>
                <span className="mt-1 text-[11px] font-medium text-ink-subtle">Villa María · Desde 1991</span>
              </span>
            </Link>
            <p className="text-ink-muted text-sm leading-relaxed mb-5 max-w-sm">
              Colchones Piero directo de fábrica. <strong className="text-ink font-semibold">Distribuidor oficial en Villa María</strong> hace más de {yearsOfExperience} años.
            </p>
            <WhatsAppButton size="md" message="Hola! Quiero consultar por colchones">
              Consultar por WhatsApp
            </WhatsAppButton>

            <div className="mt-6 flex flex-col gap-4">
              {storeLocations.map((location) => (
                <address key={location.id} className="not-italic flex flex-col gap-2.5">
                  <a
                    href={storeMap(location)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-2.5 text-ink-muted hover:text-brand transition-colors text-sm"
                  >
                    <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-ink-subtle" />
                    <span>
                      {location.address}, Villa María, Córdoba
                      {'landmark' in location && location.landmark ? ` · ${location.landmark}` : ''}
                    </span>
                  </a>
                  <div className="flex items-start gap-2.5 text-ink-muted text-sm">
                    <Clock className="w-4 h-4 mt-0.5 flex-shrink-0 text-ink-subtle" />
                    <span>Lun a sáb · {location.hours.map((h) => h.join(' a ')).join(' y ')}</span>
                  </div>
                </address>
              ))}
            </div>
          </div>

          {/* Link columns */}
          <div className="lg:col-span-2"><LinkList title="Comprar" items={COL_COMPRAR} /></div>
          <div className="lg:col-span-2"><LinkList title="Ayuda" items={COL_AYUDA} /></div>
          <div className="lg:col-span-2"><LinkList title="Guías" items={COL_GUIAS} /></div>
          <div className="lg:col-span-2"><LinkList title="Legal" items={COL_LEGAL} /></div>
        </div>

        {/* YouTube Uploader — descripción de la app OAuth de Google (visible + SSR). */}
        <div className="mt-10 pt-8 border-t border-line">
          <p className="text-ink-subtle text-xs leading-relaxed max-w-3xl">
            <Link href="/youtube-uploader" className="font-semibold text-ink-muted hover:text-brand">Azul Colchones YouTube Uploader</Link>{' '}
            es una herramienta interna para subir y administrar videos de productos en la cuenta de YouTube autorizada por el usuario, mediante la API de YouTube.
          </p>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-line">
        <div className="mx-auto max-w-content px-5 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-ink-subtle text-sm text-center sm:text-left order-2 sm:order-1">
              © {currentYear} Azul Colchones · Villa María, Córdoba
              <span className="block sm:inline sm:ml-2 mt-1 sm:mt-0">
                Desarrollado por{' '}
                <a
                  href="https://www.santiagoagustinramirez.com?utm_source=azulcolchones&utm_medium=referral&utm_campaign=firma"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 hover:text-ink transition-colors"
                >
                  Santiago Ramírez
                </a>
              </span>
            </div>
            <div className="flex items-center gap-3 order-1 sm:order-2">
              <a href="https://www.instagram.com/azulcolchones1991/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="w-10 h-10 rounded-lg bg-white border border-line hover:bg-surface-softer flex items-center justify-center transition-colors">
                <Instagram className="w-4 h-4 text-ink-muted" />
              </a>
              <a href="https://www.facebook.com/azulcolchoneria" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="w-10 h-10 rounded-lg bg-white border border-line hover:bg-surface-softer flex items-center justify-center transition-colors">
                <Facebook className="w-4 h-4 text-ink-muted" />
              </a>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 order-3">
              {['Efectivo', 'Transferencia', 'Tarjetas', 'Mercado Pago'].map((m) => (
                <span key={m} className="px-2.5 py-1 bg-white border border-line rounded-md text-xs text-ink-muted font-medium">{m}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
