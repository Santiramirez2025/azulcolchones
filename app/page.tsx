// app/page.tsx — HOME (Light premium). Jerarquía: hero → accesos → destacados →
// combos → confianza → cómo comprar → WhatsApp. Datos reales desde la DB.
import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { LayoutGrid, Blocks, Compass, ShieldCheck, Award, Truck, CreditCard, ArrowRight } from 'lucide-react'
import { Button, WhatsAppButton, Container, Section } from '@/components/ds'
import { ProductCard } from '@/components/product/ProductCard'
import { getCatalogProducts } from '@/lib/api/products'
import { normalizeProduct } from '@/lib/catalog/normalize'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://azulcolchones.com'

export const metadata: Metadata = {
  title: 'Azul Colchones Villa María | Colchones Piero directo de fábrica',
  description:
    'Colchones y sommiers Piero directo de fábrica en Villa María. Distribuidor oficial, +35 años. Catálogo online, envío en Villa María y hasta 12 cuotas.',
  keywords: ['colchones Villa María', 'PIERO colchones', 'colchones Córdoba', 'colchones fábrica', 'Azul Colchones'],
  authors: [{ name: 'Azul Colchones' }],
  alternates: { canonical: siteUrl },
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: 'Azul Colchones',
    title: 'Encontrá tu colchón ideal | Azul Colchones Villa María',
    description: 'Catálogo Piero directo de fábrica. Distribuidor oficial en Villa María.',
    images: [{ url: `${siteUrl}/og-home-hero.jpg`, width: 1200, height: 630, alt: 'Azul Colchones - Piero Villa María' }],
    locale: 'es_AR',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Encontrá tu colchón ideal | Azul Colchones',
    description: 'Catálogo Piero directo de fábrica en Villa María',
    images: [`${siteUrl}/og-home-hero.jpg`],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
}

export const revalidate = 43200 // 12 h

const QUICK = [
  { href: '/catalogo', icon: LayoutGrid, title: 'Ver catálogo', desc: 'Todos los colchones, con fotos y precios claros.' },
  { href: '/arma-tu-combo', icon: Blocks, title: 'Armá tu combo', desc: 'Colchón + sommier + almohada, al mejor precio.' },
  { href: '/asesor', icon: Compass, title: 'Asesor de descanso', desc: 'Respondé 3 preguntas y encontrá el tuyo.' },
]

const BENEFITS = [
  { icon: Award, title: 'Distribuidor oficial Piero', desc: 'Productos originales, con respaldo de la marca líder del país.' },
  { icon: ShieldCheck, title: '+35 años de experiencia', desc: 'Una colchonería familiar de Villa María en la que ya confían miles.' },
  { icon: Truck, title: 'Envío en Villa María', desc: 'Coordinamos la entrega con vos, sin vueltas.' },
  { icon: CreditCard, title: 'Hasta 12 cuotas', desc: 'Con tarjeta. El precio de contado siempre a la vista.' },
]

const STEPS = [
  { n: 1, title: 'Elegí tu colchón', desc: 'Miralo en el catálogo o dejá que el asesor te recomiende.' },
  { n: 2, title: 'Consultá o comprá', desc: 'Escribinos por WhatsApp o comprá online con Mercado Pago.' },
  { n: 3, title: 'Te lo entregamos', desc: 'Coordinamos la entrega en Villa María y zona.' },
]

export default async function Home() {
  const productsRaw = await getCatalogProducts()
  const allNorm = productsRaw.map(normalizeProduct)
  const COMBOS_HOME = ['Combo Foam 1 plaza', 'Combo Foam 2 plazas', 'Combo Smart Tech Queen']
  const combos = allNorm.filter((p) => p.category === 'Combos' && COMBOS_HOME.includes(p.name))
  const featured = allNorm.filter((p) => p.category === 'Colchones').slice(0, 6)

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-surface-soft border-b border-line">
        <Container>
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-8 items-center py-14 sm:py-20">
            <div className="max-w-xl">
              <p className="text-sm font-semibold text-brand">+35 años · Distribuidor oficial Piero · Villa María</p>
              <h1 className="mt-3 font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-ink text-balance leading-[1.05]">
                El descanso que buscás, al precio de fábrica.
              </h1>
              <p className="mt-5 text-lg text-ink-muted leading-relaxed">
                Colchones Piero originales en Villa María. Elegí el tuyo en el catálogo o escribinos y te ayudamos a decidir en 2 minutos.
              </p>
              <div className="mt-7 flex flex-col sm:flex-row gap-3">
                <Button href="/catalogo" size="lg" rightIcon={<ArrowRight className="w-5 h-5" />}>
                  Ver colchones
                </Button>
                <WhatsAppButton size="lg" message="Hola! Quiero que me ayuden a elegir un colchón">
                  Hablar por WhatsApp
                </WhatsAppButton>
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-muted">
                <span className="font-medium">Envío en Villa María</span>
                <span className="w-1 h-1 rounded-full bg-line-strong" />
                <span className="font-medium">Hasta 12 cuotas</span>
                <span className="w-1 h-1 rounded-full bg-line-strong" />
                <span className="font-medium">Garantía oficial</span>
              </div>
            </div>
            <div className="relative">
              <div className="relative aspect-[4/3] rounded-xl2 overflow-hidden border border-line shadow-pop bg-white">
                <Image
                  src="/hero-colchon.webp"
                  alt="Colchón Piero en dormitorio"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ACCESOS RÁPIDOS */}
      <Section tone="default" className="py-12 sm:py-16">
        <div className="grid gap-4 sm:grid-cols-3">
          {QUICK.map(({ href, icon: Ico, title, desc }) => (
            <Link
              key={href}
              href={href}
              className="group flex items-start gap-4 rounded-xl2 border border-line bg-surface p-5 shadow-card transition-shadow hover:shadow-pop"
            >
              <span className="flex-shrink-0 w-12 h-12 rounded-xl bg-brand-soft flex items-center justify-center">
                <Ico className="w-6 h-6 text-brand" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-1 font-semibold text-ink text-[17px]">
                  {title}
                  <ArrowRight className="w-4 h-4 text-ink-subtle transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="mt-1 block text-sm text-ink-muted">{desc}</span>
              </span>
            </Link>
          ))}
        </div>
      </Section>

      {/* DESTACADOS */}
      {featured.length > 0 && (
        <Section tone="soft" title="Los más elegidos" subtitle="Los colchones que más nos piden en Villa María.">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          <div className="mt-10 flex justify-center">
            <Button href="/catalogo" variant="secondary" size="lg" rightIcon={<ArrowRight className="w-5 h-5" />}>
              Ver todo el catálogo
            </Button>
          </div>
        </Section>
      )}

      {/* COMBOS */}
      {combos.length > 0 && (
        <Section tone="default" title="Combos 5 en 1" subtitle="Colchón + sommier + almohada + respaldo + protector. Todo el descanso en un solo pack.">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {combos.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </Section>
      )}

      {/* CONFIANZA */}
      <Section tone="soft" title="Por qué comprarnos" subtitle="Somos una colchonería de Villa María, no un marketplace anónimo.">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map(({ icon: Ico, title, desc }) => (
            <div key={title} className="rounded-xl2 border border-line bg-surface p-5 shadow-card">
              <span className="flex w-11 h-11 rounded-xl bg-brand-soft items-center justify-center mb-4">
                <Ico className="w-5 h-5 text-brand" />
              </span>
              <h3 className="font-semibold text-ink text-[17px]">{title}</h3>
              <p className="mt-1.5 text-sm text-ink-muted leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* CÓMO COMPRAR */}
      <Section tone="default" title="Comprar es así de simple">
        <ol className="grid gap-5 sm:grid-cols-3">
          {STEPS.map(({ n, title, desc }) => (
            <li key={n} className="rounded-xl2 border border-line bg-surface p-6 shadow-card">
              <span className="flex w-10 h-10 rounded-full bg-brand text-white items-center justify-center font-bold text-lg">{n}</span>
              <h3 className="mt-4 font-semibold text-ink text-lg">{title}</h3>
              <p className="mt-1.5 text-sm text-ink-muted leading-relaxed">{desc}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* CTA FINAL */}
      <section className="bg-brand-soft border-t border-line">
        <Container>
          <div className="py-14 sm:py-16 text-center max-w-2xl mx-auto">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink text-balance">
              ¿Tenés dudas? Te ayudamos a elegir.
            </h2>
            <p className="mt-3 text-lg text-ink-muted">
              Escribinos por WhatsApp y te asesoramos sin compromiso. Respondemos rápido.
            </p>
            <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
              <WhatsAppButton size="lg" message="Hola! Quiero que me ayuden a elegir un colchón">
                Hablar por WhatsApp
              </WhatsAppButton>
              <Button href="/catalogo" variant="secondary" size="lg">
                Ver colchones
              </Button>
            </div>
          </div>
        </Container>
      </section>

      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Store',
            name: 'Azul Colchones',
            description: 'Distribuidores oficiales Piero en Villa María. Más de 35 años vendiendo descanso.',
            image: `${siteUrl}/logo.png`,
            '@id': siteUrl,
            url: siteUrl,
            telephone: '+54-3534-09-6566',
            address: { '@type': 'PostalAddress', streetAddress: 'Balerdi 855', addressLocality: 'Villa María', addressRegion: 'Córdoba', postalCode: '5900', addressCountry: 'AR' },
            geo: { '@type': 'GeoCoordinates', latitude: -32.4103, longitude: -63.2401 },
            openingHoursSpecification: [
              { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '19:00' },
              { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '09:00', closes: '13:00' },
            ],
            priceRange: '$$',
            paymentAccepted: 'Cash, Credit Card, Debit Card, Bank Transfer',
            currenciesAccepted: 'ARS',
          }),
        }}
      />

      {/* SEO content (indexable) */}
      <section className="sr-only" aria-hidden="true">
        <h2>Colchones Piero en Villa María — Distribuidores oficiales</h2>
        <p>Azul Colchones: más de 35 años vendiendo descanso de calidad en Villa María, Córdoba. Distribuidores oficiales de colchones Piero.</p>
        <h3>Contacto y horarios</h3>
        <address>
          Balerdi 855, Villa María, Córdoba (5900). Teléfono <a href="tel:+5493534096566">+54 9 3534 09-6566</a>.{' '}
          <a href="https://wa.me/5493534096566">Consultar por WhatsApp</a>. Lunes a Viernes 9-19hs, Sábados 9-13hs.
        </address>
      </section>
    </>
  )
}
