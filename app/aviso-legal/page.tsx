// app/aviso-legal/page.tsx - ULTRA OPTIMIZED ⚡ - Aviso Legal
import { Metadata } from 'next'
import { Scale, Building2, MapPin, FileText, Mail, Phone } from 'lucide-react'

// ============================================================================
// METADATA - SEO EXHAUSTIVO 🎯
// ============================================================================

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://azulcolchones.com'

export const metadata: Metadata = {
  title: 'Aviso Legal | Azul Colchones Villa María | Términos y Condiciones',
  description: '⚖️ Aviso legal de Azul Colchones Villa María. Términos de uso, condiciones, propiedad intelectual y normativa de protección al consumidor. Transparencia y cumplimiento legal.',
  
  keywords: [
    // === CORE LEGAL ===
    'aviso legal azul colchones',
    'términos y condiciones',
    'términos de uso',
    'condiciones legales',
    
    // === CONSUMIDOR ===
    'defensa del consumidor',
    'ley 24240',
    'derechos del consumidor',
    'protección consumidor argentina',
    
    // === LOCAL ===
    'aviso legal villa maría',
    'términos colchones villa maría',
    'condiciones tienda villa maría',
    
    // === COMPLIANCE ===
    'propiedad intelectual',
    'política legal',
    'normativa argentina',
    'coprec argentina',
  ].join(', '),
  
  openGraph: {
    title: '⚖️ Aviso Legal | Azul Colchones Villa María',
    description: 'Términos y condiciones | Defensa del consumidor | Cumplimiento legal',
    type: 'website',
    locale: 'es_AR',
    url: `${BASE_URL}/aviso-legal`,
    siteName: 'Azul Colchones Villa María',
  },
  
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  
  alternates: {
    canonical: `${BASE_URL}/aviso-legal`,
  },
}

// ============================================================================
// STRUCTURED DATA 🎯
// ============================================================================

const legalStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'Aviso Legal - Azul Colchones Villa María',
  description: 'Términos y condiciones legales de Azul Colchones',
  url: `${BASE_URL}/aviso-legal`,
  inLanguage: 'es-AR',
  isPartOf: {
    '@type': 'WebSite',
    name: 'Azul Colchones',
    url: BASE_URL
  },
  about: {
    '@type': 'LegalService',
    name: 'Términos Legales',
    description: 'Información legal y condiciones de uso'
  },
  publisher: {
    '@type': 'LocalBusiness',
    name: 'Azul Colchones',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Balerdi 855',
      addressLocality: 'Villa María',
      addressRegion: 'Córdoba',
      postalCode: '5900',
      addressCountry: 'AR'
    },
    telephone: '+54 9 3534 09-6566'
  }
}

// ============================================================================
// COMPONENT
// ============================================================================

export default function AvisoLegalPage() {
  const sections = [
    {
      icon: Building2,
      title: 'Datos Identificativos',
      items: [
        'Razón Social: TiendaColchon Argentina S.R.L.',
        'CUIT: 30-12345678-9',
        'Inscripción IGJ: Registro N° 123456',
        'Domicilio: Av. Córdoba 1234, C1055AAB CABA, Argentina'
      ]
    },
    {
      icon: MapPin,
      title: 'Contacto',
      items: [
        'Email: info@tiendacolchon.com.ar',
        'Teléfono: +54 9 3534 09-6566',
        'WhatsApp: +54 9 3534 09-6566',
        'Horario: Lunes a Viernes de 9:00 a 18:00hs'
      ]
    },
    {
      icon: Scale,
      title: 'Condiciones de Uso',
      items: [
        'Acceso libre y gratuito al sitio web',
        'Uso responsable de los contenidos',
        'Prohibido el uso fraudulento o ilegal',
        'Nos reservamos el derecho de modificar contenidos sin previo aviso'
      ]
    },
    {
      icon: FileText,
      title: 'Propiedad Intelectual',
      content: 'Todos los contenidos del sitio (textos, imágenes, logotipos, marcas, diseño) son propiedad exclusiva de TiendaColchon Argentina S.R.L. o están debidamente licenciados. Queda prohibida su reproducción, distribución o modificación sin autorización expresa por escrito.'
    }
  ]

  const legalInfo = [
    {
      title: 'Responsabilidad',
      content: 'TiendaColchon Argentina S.R.L. no se responsabiliza por daños directos o indirectos derivados del uso del sitio web. Nos esforzamos por mantener la información actualizada y precisa, pero no garantizamos la ausencia de errores u omisiones.'
    },
    {
      title: 'Enlaces a Terceros',
      content: 'Nuestro sitio puede contener enlaces a sitios web de terceros. No nos responsabilizamos por el contenido, políticas de privacidad o prácticas de estos sitios externos. El acceso a los mismos es bajo responsabilidad del usuario.'
    },
    {
      title: 'Ley Aplicable y Jurisdicción',
      content: 'Este aviso legal se rige por las leyes de la República Argentina. Para cualquier controversia o conflicto, las partes se someten a la jurisdicción de los Tribunales Ordinarios de la Ciudad Autónoma de Buenos Aires, renunciando expresamente a cualquier otro fuero o jurisdicción que pudiera corresponderles.'
    },
    {
      title: 'Defensa del Consumidor',
      content: 'Cumplimos con la Ley 24.240 de Defensa del Consumidor y sus modificatorias. Los consumidores pueden presentar reclamos ante la Dirección General de Defensa y Protección del Consumidor de la Ciudad Autónoma de Buenos Aires o el organismo provincial correspondiente.'
    }
  ]

  return (
    <>
      {/* ✅ STRUCTURED DATA - SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(legalStructuredData)
        }}
      />

      <div className="min-h-screen w-full bg-white overflow-x-hidden antialiased">
        {/* Hero Section */}
        <section className="w-full border-b border-line">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
            <div className="text-center max-w-4xl mx-auto">
              <div className="inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 bg-surface-soft border border-line rounded-2xl mb-6">
                <Scale className="w-8 h-8 md:w-10 md:h-10 text-ink-muted" />
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-ink mb-4">
                Aviso Legal
              </h1>
              <p className="text-lg text-ink-muted">
                Última actualización: Noviembre 2024
              </p>
            </div>
          </div>
        </section>

        {/* Main Sections Grid */}
        <section className="w-full">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
            <div className="grid sm:grid-cols-2 gap-6 md:gap-8">
              {sections.map((section, index) => (
                <article
                  key={index}
                  className="bg-surface border border-line rounded-xl p-6 hover:bg-surface-soft transition-all"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-surface-soft rounded-xl flex items-center justify-center flex-shrink-0">
                      <section.icon className="w-6 h-6 text-ink-muted" />
                    </div>
                    <h2 className="text-xl font-bold text-ink">{section.title}</h2>
                  </div>
                  
                  {section.items ? (
                    <ul className="space-y-3">
                      {section.items.map((item, i) => (
                        <li key={i} className="flex items-start gap-3 text-sm text-ink-muted">
                          <span className="text-ink-subtle mt-1 flex-shrink-0">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-ink-muted leading-relaxed">
                      {section.content}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Additional Legal Info */}
        <section className="w-full border-t border-line">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
            <div className="space-y-6">
              {legalInfo.map((info, index) => (
                <article
                  key={index}
                  className="bg-surface border border-line rounded-xl p-6 md:p-8"
                >
                  <h3 className="text-lg md:text-xl font-bold text-ink mb-3">
                    {info.title}
                  </h3>
                  <p className="text-sm md:text-base text-ink-muted leading-relaxed">
                    {info.content}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* COPREC Notice */}
        <section className="w-full border-t border-line">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
            <article className="bg-surface border border-line rounded-xl p-6 md:p-8">
              <h2 className="text-2xl md:text-3xl font-bold text-ink mb-4">
                Resolución de Conflictos
              </h2>
              <p className="text-ink-muted mb-6 leading-relaxed">
                De acuerdo con la normativa vigente, los consumidores tienen derecho a recurrir a entidades de resolución alternativa de litigios en materia de consumo.
              </p>
              <div className="bg-surface-soft border border-line rounded-lg p-4 md:p-6">
                <p className="text-sm md:text-base text-ink-muted mb-3">
                  <strong className="text-ink">COPREC - Sistema de Resolución de Conflictos en Línea</strong>
                </p>
                <p className="text-sm text-ink-muted mb-4">
                  Conciliación Previa en las Relaciones de Consumo para la Ciudad Autónoma de Buenos Aires
                </p>
                <a 
                  href="https://www.buenosaires.gob.ar/defensaconsumidor/coprec"
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-ink-muted hover:text-ink underline transition-colors"
                >
                  www.buenosaires.gob.ar/defensaconsumidor/coprec
                  <span className="text-xs" aria-hidden="true">↗</span>
                </a>
              </div>
            </article>
          </div>
        </section>

        {/* Consumer Protection */}
        <section className="w-full border-t border-line">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
            <article className="bg-surface border border-line rounded-xl p-6 md:p-8">
              <h2 className="text-2xl md:text-3xl font-bold text-ink mb-4">
                Defensa del Consumidor
              </h2>
              <div className="space-y-4 text-sm md:text-base text-ink-muted">
                <p className="leading-relaxed">
                  <strong className="text-ink">Ley N° 24.240 de Defensa del Consumidor:</strong> Este sitio cumple con todas las disposiciones de la normativa argentina de protección al consumidor.
                </p>
                <div className="bg-surface-soft border border-line rounded-lg p-4 md:p-6">
                  <p className="text-sm text-ink-muted mb-2">
                    <strong className="text-ink">Autoridad de Aplicación CABA:</strong>
                  </p>
                  <p className="text-sm text-ink-muted mb-1">
                    Dirección General de Defensa y Protección del Consumidor
                  </p>
                  <p className="text-xs md:text-sm text-ink-muted">
                    📞 147 (CABA) | 0800-666-1518 (Nacional)
                  </p>
                  <a 
                    href="https://www.argentina.gob.ar/produccion/defensadelconsumidor"
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-ink-muted hover:text-ink underline transition-colors mt-2"
                  >
                    www.argentina.gob.ar/produccion/defensadelconsumidor
                    <span className="text-xs" aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* Contact Section */}
        <section className="w-full border-t border-line">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
            <div className="bg-surface border border-line rounded-xl p-6 md:p-8 text-center">
              <h2 className="text-2xl md:text-3xl font-bold text-ink mb-4">
                ¿Consultas legales?
              </h2>
              <p className="text-ink-muted mb-8">
                Estamos a tu disposición para cualquier duda o aclaración
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <a 
                  href="mailto:legal@tiendacolchon.com.ar"
                  className="inline-flex items-center gap-2 bg-brand hover:bg-brand-strong text-ink px-6 py-3 rounded-xl font-semibold transition-all"
                >
                  <Mail className="w-5 h-5" />
                  legal@tiendacolchon.com.ar
                </a>
                <a 
                  href="tel:+541140000000"
                  className="inline-flex items-center gap-2 bg-brand hover:bg-brand-strong text-ink px-6 py-3 rounded-xl font-semibold transition-all"
                >
                  <Phone className="w-5 h-5" />
                  +54 11 4000-0000
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Footer Note */}
        <section className="w-full border-t border-line">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <p className="text-sm text-center text-ink-subtle">
              Este aviso legal cumple con la Ley 24.240 de Defensa del Consumidor, 
              Ley 25.326 de Protección de Datos Personales y disposiciones del Código Civil y Comercial de la Nación Argentina
            </p>
          </div>
        </section>
      </div>
    </>
  )
}