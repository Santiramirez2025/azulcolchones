// app/privacidad/PrivacidadClient.tsx - CLIENT COMPONENT OPTIMIZED ⚡
'use client'

import { Shield, Lock, Eye, FileText, Mail, Phone, Youtube } from 'lucide-react'
import { memo } from 'react'

// ============================================================================
// TYPES
// ============================================================================
interface Section {
  icon: any
  title: string
  items?: string[]
  content?: string
}

// ============================================================================
// MEMOIZED HEADER
// ============================================================================
const HeaderSection = memo(() => (
  <header className="text-center mb-16">
    <div className="inline-flex items-center justify-center w-20 h-20 bg-brand-soft rounded-2xl mb-6 border border-line">
      <Shield className="w-10 h-10 text-brand" aria-hidden="true" />
    </div>
    <h1 className="text-4xl md:text-6xl font-black text-ink mb-4">
      Política de Privacidad
    </h1>
    <p className="text-ink-muted">
      Última actualización: <time dateTime="2026-08-29">Agosto 2026</time>
    </p>
  </header>
))
HeaderSection.displayName = 'HeaderSection'

// ============================================================================
// SECTION CARD - Memoized
// ============================================================================
const SectionCard = memo(({ section }: { section: Section }) => (
  <article className="bg-surface border border-line rounded-2xl p-6 hover:border-brand transition-all">
    <div className="flex items-center gap-3 mb-4">
      <div className="w-12 h-12 bg-brand-soft rounded-xl flex items-center justify-center">
        <section.icon className="w-6 h-6 text-brand" aria-hidden="true" />
      </div>
      <h2 className="text-xl font-bold text-ink">{section.title}</h2>
    </div>
    
    {section.items ? (
      <ul className="space-y-2" role="list">
        {section.items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-ink-muted">
            <span className="text-brand mt-1" aria-hidden="true">•</span>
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
))
SectionCard.displayName = 'SectionCard'

// ============================================================================
// YOUTUBE API SECTION - Memoized (requisito Condiciones del Servicio API YouTube)
// ============================================================================
const linkClass =
  'text-brand underline decoration-brand/40 underline-offset-2 hover:text-brand-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded'

const YouTubeApiSection = memo(() => (
  <article className="bg-surface border border-line rounded-2xl p-6 hover:border-brand transition-all mb-12">
    <div className="flex items-center gap-3 mb-4">
      <div className="w-12 h-12 bg-brand-soft rounded-xl flex items-center justify-center">
        <Youtube className="w-6 h-6 text-brand" aria-hidden="true" />
      </div>
      <h2 className="text-xl font-bold text-ink">Uso de la API de YouTube</h2>
    </div>

    <div className="space-y-4 text-sm text-ink-muted leading-relaxed">
      <p>
        Utilizamos los servicios de la <strong className="text-ink">API de YouTube</strong> (YouTube
        Data API v3) a través de un sistema interno propio denominado{' '}
        <strong className="text-ink">&laquo;Azul Reparto&raquo;</strong>, con el único fin de subir,
        programar y administrar contenido de video en nuestros propios canales de YouTube.
      </p>

      <p>
        Al usar esta funcionalidad, aceptás quedar obligado por las{' '}
        <a
          href="https://www.youtube.com/t/terms"
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          Condiciones del Servicio de la API de YouTube
        </a>
        . Asimismo, el tratamiento de datos por parte de Google se rige por la{' '}
        <a
          href="https://policies.google.com/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          Política de Privacidad de Google
        </a>
        .
      </p>

      <div>
        <p className="font-semibold text-ink mb-2">Datos que accedemos y almacenamos</p>
        <ul className="space-y-2" role="list">
          {[
            'Metadatos de los videos que publicamos (título, descripción, etiquetas, miniaturas, estado de publicación y programación).',
            'Credenciales de acceso OAuth correspondientes exclusivamente a nuestras propias cuentas y canales de YouTube.',
            'Estadísticas básicas de nuestros propios videos y canales para gestión interna de contenido.',
          ].map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="text-brand mt-1" aria-hidden="true">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3">
          <strong className="text-ink">No accedemos ni almacenamos datos de terceros ni de
          usuarios finales de YouTube.</strong> El acceso se limita únicamente a nuestras propias
          cuentas y canales.
        </p>
      </div>

      <div>
        <p className="font-semibold text-ink mb-2">Conservación y eliminación de datos</p>
        <p>
          Las credenciales OAuth y los datos obtenidos mediante la API se conservan mientras la
          integración con &laquo;Azul Reparto&raquo; se encuentre activa. Podés solicitar su
          eliminación en cualquier momento escribiéndonos a{' '}
          <a href="mailto:privacidad@azulcolchones.com.ar" className={linkClass}>
            privacidad@azulcolchones.com.ar
          </a>
          . Además, podés revocar en cualquier momento el acceso de la aplicación a la cuenta de
          Google desde{' '}
          <a
            href="https://security.google.com/settings/security/permissions"
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            la configuración de seguridad de tu cuenta de Google
          </a>
          . Al revocar el acceso, las credenciales almacenadas dejan de ser válidas y se eliminan de
          nuestros sistemas.
        </p>
      </div>
    </div>
  </article>
))
YouTubeApiSection.displayName = 'YouTubeApiSection'

// ============================================================================
// CONTACT SECTION - Memoized
// ============================================================================
const ContactSection = memo(() => (
  <section 
    className="bg-brand-soft border border-line rounded-2xl p-8 text-center"
    aria-labelledby="contact-heading"
  >
    <h2 id="contact-heading" className="text-2xl font-bold text-ink mb-4">
      ¿Preguntas sobre privacidad?
    </h2>
    <p className="text-ink-muted mb-6">
      Contáctanos para cualquier consulta sobre protección de datos
    </p>
    <address className="not-italic flex flex-col sm:flex-row items-center justify-center gap-4">
      <a 
        href="mailto:privacidad@azulcolchones.com.ar"
        className="inline-flex items-center gap-2 bg-brand hover:bg-brand-strong text-white px-6 py-3 rounded-xl font-semibold transition-all border border-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        aria-label="Enviar email a privacidad"
      >
        <Mail className="w-5 h-5" aria-hidden="true" />
        privacidad@azulcolchones.com.ar
      </a>
      <a 
        href="tel:+54 9 3534 09-6566"
        className="inline-flex items-center gap-2 bg-brand hover:bg-brand-strong text-white px-6 py-3 rounded-xl font-semibold transition-all border border-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        aria-label="Llamar por teléfono"
      >
        <Phone className="w-5 h-5" aria-hidden="true" />
        +54 9 3534 09-6566
      </a>
    </address>
  </section>
))
ContactSection.displayName = 'ContactSection'

// ============================================================================
// FOOTER NOTE - Memoized
// ============================================================================
const FooterNote = memo(() => (
  <footer className="mt-12 text-center">
    <p className="text-sm text-ink-subtle">
      Cumplimos con la Ley 25.326 de Protección de Datos Personales de Argentina y protegemos 
      tus datos con los más altos estándares de seguridad
    </p>
  </footer>
))
FooterNote.displayName = 'FooterNote'

// ============================================================================
// MAIN CLIENT COMPONENT
// ============================================================================
export function PrivacidadClient() {
  const sections: Section[] = [
    {
      icon: FileText,
      title: 'Información que Recopilamos',
      items: [
        'Datos personales (nombre, email, teléfono, DNI)',
        'Dirección de envío y facturación completa',
        'Información de pago (procesada de forma segura por Mercado Pago)',
        'Historial de compras y preferencias de productos',
        'Datos de navegación y uso del sitio web'
      ]
    },
    {
      icon: Eye,
      title: 'Uso de la Información',
      items: [
        'Procesar y enviar pedidos de colchones',
        'Coordinar entregas en Villa María y Córdoba',
        'Emitir facturas y gestionar pagos',
        'Mejorar productos y servicios',
        'Enviar comunicaciones relevantes (con tu consentimiento)',
        'Cumplir obligaciones legales y fiscales'
      ]
    },
    {
      icon: Lock,
      title: 'Protección de Datos',
      content: 'Implementamos medidas de seguridad técnicas y organizativas avanzadas para proteger tus datos personales: cifrado SSL/TLS, almacenamiento encriptado, firewalls, monitoreo 24/7, acceso restringido solo a personal autorizado y procesadores de pago certificados PCI-DSS.'
    },
    {
      icon: Shield,
      title: 'Tus Derechos (Ley 25.326)',
      items: [
        'Derecho de acceso a tus datos personales',
        'Derecho de rectificación de datos incorrectos',
        'Derecho de supresión (derecho al olvido)',
        'Derecho de oposición al procesamiento',
        'Derecho de portabilidad de datos',
        'Derecho a retirar el consentimiento'
      ]
    }
  ]

  return (
    <main className="min-h-screen bg-white pt-32 pb-20">
      <div className="container mx-auto px-4 max-w-5xl">
        <HeaderSection />

        {/* Sections Grid */}
        <section 
          className="grid md:grid-cols-2 gap-6 mb-12"
          aria-label="Información sobre privacidad"
        >
          {sections.map((section, index) => (
            <SectionCard key={index} section={section} />
          ))}
        </section>

        <YouTubeApiSection />

        <ContactSection />
        <FooterNote />
      </div>
    </main>
  )
}