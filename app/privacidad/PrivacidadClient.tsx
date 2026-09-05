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
    <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 rounded-2xl mb-6 border border-violet-500/30">
      <Shield className="w-10 h-10 text-violet-400" aria-hidden="true" />
    </div>
    <h1 className="text-4xl md:text-6xl font-black text-white mb-4 bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
      Política de Privacidad
    </h1>
    <p className="text-zinc-400">
      Última actualización: <time dateTime="2026-08-29">Agosto 2026</time>
    </p>
  </header>
))
HeaderSection.displayName = 'HeaderSection'

// ============================================================================
// SECTION CARD - Memoized
// ============================================================================
const SectionCard = memo(({ section }: { section: Section }) => (
  <article className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-white/10 rounded-2xl p-6 hover:border-violet-500/30 transition-all">
    <div className="flex items-center gap-3 mb-4">
      <div className="w-12 h-12 bg-violet-500/10 rounded-xl flex items-center justify-center">
        <section.icon className="w-6 h-6 text-violet-400" aria-hidden="true" />
      </div>
      <h2 className="text-xl font-bold text-white">{section.title}</h2>
    </div>
    
    {section.items ? (
      <ul className="space-y-2" role="list">
        {section.items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-zinc-300">
            <span className="text-violet-400 mt-1" aria-hidden="true">•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-sm text-zinc-300 leading-relaxed">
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
  'text-violet-400 underline decoration-violet-400/40 underline-offset-2 hover:text-violet-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded'

const YouTubeApiSection = memo(() => (
  <article className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-white/10 rounded-2xl p-6 hover:border-violet-500/30 transition-all mb-12">
    <div className="flex items-center gap-3 mb-4">
      <div className="w-12 h-12 bg-violet-500/10 rounded-xl flex items-center justify-center">
        <Youtube className="w-6 h-6 text-violet-400" aria-hidden="true" />
      </div>
      <h2 className="text-xl font-bold text-white">Uso de la API de YouTube</h2>
    </div>

    <div className="space-y-4 text-sm text-zinc-300 leading-relaxed">
      <p>
        Utilizamos los servicios de la <strong className="text-white">API de YouTube</strong> (YouTube
        Data API v3) a través de un sistema interno propio denominado{' '}
        <strong className="text-white">&laquo;Azul Reparto&raquo;</strong>, con el único fin de subir,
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
        <p className="font-semibold text-white mb-2">Datos que accedemos y almacenamos</p>
        <ul className="space-y-2" role="list">
          {[
            'Metadatos de los videos que publicamos (título, descripción, etiquetas, miniaturas, estado de publicación y programación).',
            'Credenciales de acceso OAuth correspondientes exclusivamente a nuestras propias cuentas y canales de YouTube.',
            'Estadísticas básicas de nuestros propios videos y canales para gestión interna de contenido.',
          ].map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="text-violet-400 mt-1" aria-hidden="true">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3">
          <strong className="text-white">No accedemos ni almacenamos datos de terceros ni de
          usuarios finales de YouTube.</strong> El acceso se limita únicamente a nuestras propias
          cuentas y canales.
        </p>
      </div>

      <div>
        <p className="font-semibold text-white mb-2">Conservación y eliminación de datos</p>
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
    className="bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 border border-violet-500/20 rounded-2xl p-8 text-center"
    aria-labelledby="contact-heading"
  >
    <h2 id="contact-heading" className="text-2xl font-bold text-white mb-4">
      ¿Preguntas sobre privacidad?
    </h2>
    <p className="text-zinc-300 mb-6">
      Contáctanos para cualquier consulta sobre protección de datos
    </p>
    <address className="not-italic flex flex-col sm:flex-row items-center justify-center gap-4">
      <a 
        href="mailto:privacidad@azulcolchones.com.ar"
        className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-xl font-semibold transition-all border border-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
        aria-label="Enviar email a privacidad"
      >
        <Mail className="w-5 h-5" aria-hidden="true" />
        privacidad@azulcolchones.com.ar
      </a>
      <a 
        href="tel:+54 9 3534 09-6566"
        className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-xl font-semibold transition-all border border-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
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
    <p className="text-sm text-zinc-500">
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
    <main className="min-h-screen bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 pt-32 pb-20">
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