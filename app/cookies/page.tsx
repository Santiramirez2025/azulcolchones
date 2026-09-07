// app/cookies/page.tsx - ULTRA OPTIMIZED ⚡
'use client'

import { useState, useCallback, useMemo } from 'react'
import { Cookie, Shield, BarChart3, Check, Info } from 'lucide-react'

// ============================================================================
// CONSTANTS (memoized)
// ============================================================================

interface CookieType {
  id: 'essential' | 'analytics'
  icon: any
  title: string
  description: string
  examples: string[]
  required: boolean
}

const COOKIE_TYPES: CookieType[] = [
  {
    id: 'essential',
    icon: Shield,
    title: 'Cookies Esenciales',
    description: 'Necesarias para que el sitio funcione correctamente. No se pueden desactivar.',
    examples: ['Carrito de compras', 'Inicio de sesión', 'Preferencias del sitio'],
    required: true
  },
  {
    id: 'analytics',
    icon: BarChart3,
    title: 'Cookies Analíticas',
    description: 'Nos ayudan a entender cómo usás el sitio para mejorarlo.',
    examples: ['Google Analytics', 'Estadísticas de navegación'],
    required: false
  }
]

// ============================================================================
// STRUCTURED DATA
// ============================================================================
const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://azulcolchones.com'

const cookiesStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'Política de Cookies - Azul Colchones Villa María',
  description: 'Política de cookies transparente de Azul Colchones',
  url: `${BASE_URL}/cookies`,
  inLanguage: 'es-AR',
  isPartOf: {
    '@type': 'WebSite',
    name: 'Azul Colchones',
    url: BASE_URL
  },
  about: {
    '@type': 'Thing',
    name: 'Política de Cookies',
    description: 'Información sobre el uso de cookies en el sitio web'
  }
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function CookiesPage() {
  const [preferences, setPreferences] = useState({
    essential: true,
    analytics: false,
  })
  const [saved, setSaved] = useState(false)

  // ✅ Optimized save handler
  const handleSave = useCallback(() => {
    try {
      localStorage.setItem('cookie-preferences', JSON.stringify(preferences))
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (error) {
      console.error('Error saving preferences:', error)
    }
  }, [preferences])

  // ✅ Optimized preference updater
  const updatePreference = useCallback((id: 'essential' | 'analytics', value: boolean) => {
    setPreferences(prev => ({ ...prev, [id]: value }))
  }, [])

  return (
    <>
      {/* ✅ STRUCTURED DATA - SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(cookiesStructuredData)
        }}
      />

      <div className="min-h-screen w-full bg-white overflow-x-hidden antialiased">
        {/* Hero Section */}
        <section className="w-full border-b border-line">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
            <div className="text-center max-w-4xl mx-auto">
              <div className="inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 bg-surface-soft border border-line rounded-2xl mb-6">
                <Cookie className="w-8 h-8 md:w-10 md:h-10 text-ink-muted" />
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-ink mb-4">
                Política de Cookies
              </h1>
              <p className="text-lg text-ink-muted mb-6">
                Simple y transparente: así usamos cookies en Azul Colchones
              </p>
              <p className="text-sm text-ink-subtle">
                Última actualización: Noviembre 2024
              </p>
            </div>
          </div>
        </section>

        {/* What are Cookies */}
        <section className="w-full">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
            <div className="max-w-3xl mx-auto">
              <article className="bg-surface border border-line rounded-xl p-6 md:p-8">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 bg-surface-soft rounded-xl flex items-center justify-center flex-shrink-0">
                    <Info className="w-6 h-6 text-ink-muted" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-ink mb-4">
                      ¿Qué son las cookies?
                    </h2>
                  </div>
                </div>
                <p className="text-ink-muted leading-relaxed mb-4">
                  Las cookies son pequeños archivos de texto que se guardan en tu dispositivo cuando visitás nuestro sitio web. 
                  Nos ayudan a recordar tus preferencias y mejorar tu experiencia de navegación.
                </p>
                <p className="text-ink-muted leading-relaxed">
                  En Azul Colchones usamos cookies solo cuando es necesario y siempre respetando tu privacidad 
                  de acuerdo con la Ley 25.326 de Protección de Datos Personales.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Cookie Types - MEMOIZED */}
        <section className="w-full border-t border-line">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-2xl md:text-3xl font-bold text-ink mb-8 text-center">
                Tipos de cookies que usamos
              </h2>

              <div className="space-y-6 mb-12">
                {COOKIE_TYPES.map((cookie) => (
                  <article
                    key={cookie.id}
                    className="bg-surface border border-line rounded-xl p-6 md:p-8"
                  >
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-12 h-12 bg-surface-soft rounded-xl flex items-center justify-center flex-shrink-0">
                        <cookie.icon className="w-6 h-6 text-ink-muted" />
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-3 mb-2">
                          <h3 className="text-xl font-bold text-ink">{cookie.title}</h3>
                          {cookie.required && (
                            <span className="text-xs bg-surface-soft text-ink-muted px-3 py-1 rounded-full font-semibold">
                              Obligatoria
                            </span>
                          )}
                        </div>
                        <p className="text-ink-muted mb-4 leading-relaxed">
                          {cookie.description}
                        </p>
                        <div className="bg-surface-soft border border-line rounded-lg p-4">
                          <p className="text-sm font-semibold text-ink mb-2">Ejemplos:</p>
                          <ul className="space-y-1">
                            {cookie.examples.map((example, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-ink-muted">
                                <span className="text-ink-subtle mt-1">•</span>
                                <span>{example}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Preferences Manager */}
              <div className="bg-surface border border-line rounded-xl p-6 md:p-8">
                <h3 className="text-xl md:text-2xl font-bold text-ink mb-6">
                  Gestioná tus preferencias
                </h3>

                {saved && (
                  <div className="mb-6 bg-surface-soft border border-line rounded-xl p-4 flex items-center gap-3">
                    <Check className="w-6 h-6 text-ink-muted flex-shrink-0" />
                    <div>
                      <p className="text-ink font-semibold">¡Preferencias guardadas!</p>
                      <p className="text-ink-muted text-sm">Tus cambios se aplicaron correctamente</p>
                    </div>
                  </div>
                )}

                <div className="space-y-4 mb-6">
                  {COOKIE_TYPES.map((cookie) => (
                    <div 
                      key={cookie.id}
                      className="flex items-center justify-between p-4 bg-surface-soft border border-line rounded-lg"
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <cookie.icon className="w-5 h-5 text-ink-muted" />
                        <div>
                          <h4 className="font-semibold text-ink text-sm">{cookie.title}</h4>
                          <p className="text-xs text-ink-subtle">{cookie.required ? 'Siempre activa' : 'Opcional'}</p>
                        </div>
                      </div>
                      
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={preferences[cookie.id]}
                          disabled={cookie.required}
                          onChange={(e) => updatePreference(cookie.id, e.target.checked)}
                          className="sr-only peer"
                          aria-label={`${cookie.title} ${cookie.required ? '(obligatoria)' : ''}`}
                        />
                        <div className={`w-11 h-6 bg-line-strong rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all ${
                          preferences[cookie.id]
                            ? 'peer-checked:bg-brand'
                            : ''
                        } ${cookie.required ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}></div>
                      </label>
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleSave}
                  className="w-full bg-brand hover:bg-brand-strong text-ink px-8 py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
                >
                  <Check className="w-5 h-5" />
                  Guardar preferencias
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Additional Info */}
        <section className="w-full border-t border-line">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
            <div className="max-w-3xl mx-auto">
              <article className="bg-surface border border-line rounded-xl p-6 md:p-8">
                <h2 className="text-xl font-bold text-ink mb-4">
                  Cómo controlar las cookies
                </h2>
                <div className="space-y-4 text-sm text-ink-muted">
                  <p className="leading-relaxed">
                    <strong className="text-ink">Desde tu navegador:</strong> Podés configurar tu navegador para que rechace todas las cookies o te avise cuando se envíe una. Sin embargo, algunas funciones del sitio pueden no funcionar correctamente.
                  </p>
                  <p className="leading-relaxed">
                    <strong className="text-ink">Desde esta página:</strong> Usá el gestor de preferencias arriba para elegir qué cookies querés permitir.
                  </p>
                  <p className="leading-relaxed">
                    <strong className="text-ink">Duración:</strong> Las cookies esenciales duran solo durante tu sesión. Las cookies analíticas pueden durar hasta 2 años para ayudarnos a entender patrones de uso a largo plazo.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Footer Note */}
        <section className="w-full border-t border-line">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center space-y-2">
              <p className="text-sm text-ink-muted">
                Podés cambiar tus preferencias en cualquier momento volviendo a esta página
              </p>
              <p className="text-xs text-ink-subtle">
                Esta política cumple con la Ley 25.326 de Protección de Datos Personales de Argentina
              </p>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}