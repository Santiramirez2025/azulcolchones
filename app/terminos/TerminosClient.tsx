// app/terminos/TerminosClient.tsx - CLIENT OPTIMIZED ⚡
'use client'

import { memo, useMemo } from 'react'
import Link from 'next/link'
import { 
  FileText, ShoppingBag, Truck, RotateCcw, Shield, Copyright, 
  Scale, Mail, MessageCircle 
} from 'lucide-react'

// ============================================================================
// TYPES
// ============================================================================
interface Section {
  icon: any
  title: string
  content?: string
  items?: string[]
}

// ============================================================================
// MEMOIZED COMPONENTS
// ============================================================================

const HeaderSection = memo(() => (
  <header className="text-center mb-16">
    <div className="inline-flex items-center justify-center w-20 h-20 bg-brand-soft rounded-2xl mb-6 border border-line">
      <FileText className="w-10 h-10 text-brand" aria-hidden="true" />
    </div>
    <h1 className="text-4xl md:text-6xl font-black text-ink mb-4">
      Términos y Condiciones
    </h1>
    <p className="text-ink-muted text-lg mb-2">Azul Colchones - Villa María, Córdoba</p>
    <p className="text-ink-subtle text-sm">
      Última actualización: <time dateTime="2024-11-01">Noviembre 2024</time>
    </p>
  </header>
))
HeaderSection.displayName = 'HeaderSection'

const ImportantNotice = memo(() => (
  <div className="bg-brand-soft border-2 border-line rounded-2xl p-6 mb-12">
    <div className="flex items-start gap-4">
      <div className="flex-shrink-0 w-12 h-12 bg-brand-soft rounded-xl flex items-center justify-center">
        <Shield className="w-6 h-6 text-brand" aria-hidden="true" />
      </div>
      <div>
        <h3 className="text-lg font-bold text-ink mb-2">Protección al Consumidor Argentino</h3>
        <p className="text-sm text-ink-muted leading-relaxed">
          Todos nuestros términos y condiciones están elaborados en conformidad con la 
          <strong className="text-brand"> Ley 24.240 de Defensa del Consumidor</strong>, 
          <strong className="text-brand"> Ley 25.326 de Protección de Datos Personales</strong> y demás 
          normativas vigentes en la República Argentina. Tus derechos como consumidor están plenamente garantizados.
        </p>
      </div>
    </div>
  </div>
))
ImportantNotice.displayName = 'ImportantNotice'

const SectionCard = memo(({ section }: { section: Section }) => (
  <article className="bg-surface border border-line rounded-2xl p-6 hover:border-brand transition-all">
    <div className="flex items-center gap-3 mb-4">
      <div className="w-12 h-12 bg-brand-soft rounded-xl flex items-center justify-center flex-shrink-0">
        <section.icon className="w-6 h-6 text-brand" aria-hidden="true" />
      </div>
      <h2 className="text-xl font-bold text-ink">{section.title}</h2>
    </div>
    
    {section.items ? (
      <ul className="space-y-2" role="list">
        {section.items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-ink-muted">
            <span className="text-brand mt-1 flex-shrink-0" aria-hidden="true">•</span>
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

const ContactSection = memo(() => (
  <section 
    className="bg-brand-soft border border-line rounded-2xl p-8 mb-8"
    aria-labelledby="contact-heading"
  >
    <div className="text-center mb-6">
      <h2 id="contact-heading" className="text-2xl font-bold text-ink mb-2">
        ¿Preguntas sobre los términos?
      </h2>
      <p className="text-ink-muted">Estamos en Villa María para ayudarte</p>
    </div>
    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
      <a 
        href="https://wa.me/5493534096566"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 bg-wa hover:bg-wa-strong text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-card focus:outline-none focus-visible:ring-2 focus-visible:ring-wa"
      >
        <MessageCircle className="w-5 h-5" aria-hidden="true" />
        WhatsApp: +54 9 3534 09-6566
      </a>
      <a 
        href="mailto:info@azulcolchones.com.ar"
        className="inline-flex items-center gap-2 bg-brand hover:bg-brand-strong text-white px-6 py-3 rounded-xl font-semibold transition-all border border-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        <Mail className="w-5 h-5" aria-hidden="true" />
        info@azulcolchones.com.ar
      </a>
    </div>
  </section>
))
ContactSection.displayName = 'ContactSection'

const LegalLinks = memo(() => (
  <nav className="grid sm:grid-cols-3 gap-4 mb-8" aria-label="Enlaces legales">
    <a 
      href="https://www.argentina.gob.ar/defensadelconsumidor"
      target="_blank"
      rel="noopener noreferrer"
      className="bg-surface border border-line rounded-xl p-4 hover:border-brand transition-all text-center group focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      <Shield className="w-8 h-8 text-brand mx-auto mb-2" aria-hidden="true" />
      <p className="text-sm font-semibold text-ink group-hover:text-brand transition-colors">
        Defensa del Consumidor
      </p>
      <p className="text-xs text-ink-subtle mt-1">Conocé tus derechos</p>
    </a>
    <Link 
      href="/privacidad"
      className="bg-surface border border-line rounded-xl p-4 hover:border-brand transition-all text-center group focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      <Scale className="w-8 h-8 text-brand mx-auto mb-2" aria-hidden="true" />
      <p className="text-sm font-semibold text-ink group-hover:text-brand transition-colors">
        Política de Privacidad
      </p>
      <p className="text-xs text-ink-subtle mt-1">Protección de datos</p>
    </Link>
    <Link 
      href="/preguntas-frecuentes"
      className="bg-surface border border-line rounded-xl p-4 hover:border-brand transition-all text-center group focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      <FileText className="w-8 h-8 text-brand mx-auto mb-2" aria-hidden="true" />
      <p className="text-sm font-semibold text-ink group-hover:text-brand transition-colors">
        Preguntas Frecuentes
      </p>
      <p className="text-xs text-ink-subtle mt-1">Resolvé tus dudas</p>
    </Link>
  </nav>
))
LegalLinks.displayName = 'LegalLinks'

const FooterNote = memo(() => (
  <footer className="bg-surface border border-line rounded-xl p-6 text-center">
    <p className="text-sm text-ink-muted leading-relaxed">
      <strong className="text-ink">Importante:</strong> Al realizar una compra en Azul Colchones, 
      aceptás automáticamente estos términos y condiciones. Te recomendamos leer detenidamente este 
      documento antes de efectuar tu compra. Si tenés alguna duda, no dudes en consultarnos por WhatsApp 
      o visitarnos en nuestro local de Villa María, Córdoba.
    </p>
    <div className="mt-4 pt-4 border-t border-line">
      <address className="text-xs text-ink-subtle not-italic">
        Domicilio Legal: Balerdi 855, Villa María, Córdoba, Argentina
      </address>
    </div>
  </footer>
))
FooterNote.displayName = 'FooterNote'

const MobileBottomBar = memo(() => (
  <aside className="fixed bottom-0 left-0 right-0 bg-brand p-4 lg:hidden z-50 shadow-2xl">
    <div className="container mx-auto flex items-center justify-between gap-4">
      <div className="flex-1">
        <p className="text-white font-bold text-sm">¿Dudas legales?</p>
        <p className="text-white/80 text-xs">Consultanos sin cargo</p>
      </div>
      <a
        href="https://wa.me/5493534096566"
        target="_blank"
        rel="noopener noreferrer"
        className="flex-shrink-0 bg-white text-brand px-6 py-2.5 rounded-lg font-bold text-sm hover:bg-surface-soft transition-all flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <MessageCircle className="w-4 h-4" aria-hidden="true" />
        Chatear
      </a>
    </div>
  </aside>
))
MobileBottomBar.displayName = 'MobileBottomBar'

// ============================================================================
// MAIN CLIENT COMPONENT
// ============================================================================
export function TerminosClient() {
  // Memoized sections data
  const sections: Section[] = useMemo(() => [
    {
      icon: FileText,
      title: 'Aceptación de los Términos',
      content: 'Al acceder y utilizar este sitio web (azulcolchones.com.ar), aceptás estar sujeto a estos términos y condiciones de uso, nuestra política de privacidad y todas las leyes aplicables de la República Argentina. Si no estás de acuerdo con estos términos, por favor no utilices nuestro sitio.'
    },
    {
      icon: ShoppingBag,
      title: 'Compra de Productos',
      items: [
        'Debés ser mayor de 18 años para realizar compras',
        'Toda la información proporcionada debe ser veraz y actualizada',
        'Los precios publicados son en pesos argentinos (ARS) e incluyen IVA',
        'Los precios están sujetos a cambios sin previo aviso',
        'Recibirás confirmación de tu pedido por email y/o WhatsApp',
        'La compra se considera finalizada al recibir el pago confirmado'
      ]
    },
    {
      icon: Truck,
      title: 'Envíos y Entregas',
      content: 'Realizamos envíos GRATIS a Villa María, Bell Ville, San Francisco y localidades cercanas. Para el resto de Córdoba y otras provincias, consultá costos de envío por WhatsApp. El tiempo de entrega es de 3-7 días hábiles según la zona. Los productos se envían enrollados y empaquetados al vacío para facilitar el transporte.'
    },
    {
      icon: RotateCcw,
      title: 'Derecho de Arrepentimiento',
      content: 'Según la Ley de Defensa del Consumidor N° 24.240 (Art. 34), tenés derecho a arrepentirte de tu compra dentro de los 10 días corridos desde que recibís el producto. El colchón debe estar sin usar, en su embalaje original y sin daños. Los gastos de devolución corren por cuenta del comprador. Te reintegraremos el importe total dentro de los 5 días hábiles posteriores a recibir el producto en nuestras instalaciones.'
    },
    {
      icon: Shield,
      title: 'Garantía Legal',
      content: 'Todos nuestros colchones cuentan con 3 años de garantía contra defectos de fabricación, según la normativa argentina vigente. La garantía cubre defectos en materiales, costuras y deformaciones superiores a 2cm. NO cubre desgaste normal, manchas, daños por mal uso, o uso con bases inadecuadas. Para hacer válida la garantía, conservá tu factura o comprobante de compra.'
    },
    {
      icon: Scale,
      title: 'Formas de Pago',
      items: [
        'Efectivo (solo en compras presenciales)',
        'Transferencia bancaria (CBU/CVU)',
        'Mercado Pago (hasta 12 cuotas con tarjeta)',
        'Tarjetas de crédito (hasta 12 cuotas)',
        'Tarjetas de débito',
        'Los pagos se procesan de forma segura',
        'Emitimos factura A o B según corresponda'
      ]
    },
    {
      icon: Copyright,
      title: 'Propiedad Intelectual',
      content: 'Todo el contenido de este sitio web, incluyendo textos, imágenes, logos, videos, diseños gráficos y código fuente, es propiedad exclusiva de Azul Colchones y está protegido por las leyes de propiedad intelectual de Argentina. Queda prohibida su reproducción, distribución o uso comercial sin autorización expresa por escrito.'
    },
    {
      icon: Scale,
      title: 'Protección de Datos Personales',
      content: 'Tus datos personales serán tratados conforme a la Ley 25.326 de Protección de Datos Personales. Utilizamos tu información únicamente para procesar pedidos, envíos y comunicaciones relacionadas con tu compra. No compartimos ni vendemos tus datos a terceros. Podés solicitar el acceso, modificación o eliminación de tus datos en cualquier momento.'
    },
    {
      icon: Scale,
      title: 'Limitación de Responsabilidad',
      content: 'Azul Colchones no se responsabiliza por: demoras en entregas causadas por terceros (empresas de transporte), daños ocasionados durante el transporte (verificá el paquete al recibirlo), información incorrecta proporcionada por el cliente, o uso inadecuado del producto. Nuestra responsabilidad máxima se limita al valor del producto adquirido.'
    },
    {
      icon: FileText,
      title: 'Facturación',
      content: 'Emitimos factura A o B según tu condición frente a AFIP. Para factura A, necesitamos tu CUIT y razón social. Las facturas se envían por email en formato PDF. Si necesitás factura en papel, solicitala al momento de la compra. Cumplimos con todas las normativas fiscales vigentes en Argentina.'
    },
    {
      icon: Scale,
      title: 'Jurisdicción y Ley Aplicable',
      content: 'Estos términos y condiciones se rigen por las leyes de la República Argentina. Para cualquier controversia o reclamo, las partes se someten a la jurisdicción de los Tribunales Ordinarios de la ciudad de Villa María, Provincia de Córdoba, con renuncia expresa a cualquier otro fuero o jurisdicción que pudiere corresponder.'
    },
    {
      icon: Shield,
      title: 'Defensa del Consumidor',
      content: 'Como consumidor argentino, tenés derechos que te protegen. Podés contactar a la Dirección Provincial de Comercio Interior y Defensa del Consumidor de Córdoba ante cualquier inconveniente. También podés acceder al sitio web oficial de Defensa del Consumidor (argentina.gob.ar/defensadelconsumidor) para conocer todos tus derechos.'
    }
  ], [])

  return (
    <main className="min-h-screen bg-white pt-32 pb-20">
      <div className="container mx-auto px-4 max-w-5xl">
        <HeaderSection />
        <ImportantNotice />

        {/* Sections Grid */}
        <section 
          className="grid md:grid-cols-2 gap-6 mb-12"
          aria-label="Términos y condiciones detallados"
        >
          {sections.map((section, index) => (
            <SectionCard key={index} section={section} />
          ))}
        </section>

        <ContactSection />
        <LegalLinks />
        <FooterNote />
        <MobileBottomBar />
      </div>
    </main>
  )
}