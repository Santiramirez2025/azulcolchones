// app/cuidado-colchon/page.tsx - ULTRA OPTIMIZED ⚡
'use client'

import { Sparkles, RotateCcw, Shield, Droplets, Wind, Sun, AlertTriangle, CheckCircle, Calendar, ThermometerSun } from 'lucide-react'
import { useState, useCallback, useMemo } from 'react'

// ============================================================================
// CONSTANTS (memoized)
// ============================================================================

const BASIC_CARE = [
  {
    icon: Shield,
    title: 'Usá protector desde el día 1',
    description: 'Protege tu colchón de manchas, ácaros y humedad',
    tips: [
      'Elegí un protector transpirable e impermeable',
      'Lavalo cada 2-3 meses a 60°C',
      'Evitá plásticos que no transpiren'
    ]
  },
  {
    icon: RotateCcw,
    title: 'Girá y volteá regularmente',
    description: 'Distribuí el desgaste de forma uniforme',
    tips: [
      'Primeros 6 meses: volteá cada 3 meses',
      'Después: girá cabeza-pies cada 6 meses',
      'Algunos modelos no necesitan volteo (consultá etiqueta)'
    ]
  },
  {
    icon: Wind,
    title: 'Ventilá diariamente',
    description: 'Eliminá la humedad acumulada durante la noche',
    tips: [
      'Dejá la cama sin hacer 10-15 minutos al levantarte',
      'Abrí ventanas para renovar el aire',
      'Retirá edredón y almohadas para mejor ventilación'
    ]
  },
  {
    icon: Sun,
    title: 'Exponelo al sol ocasionalmente',
    description: 'La luz solar elimina ácaros y bacterias',
    tips: [
      '2-3 horas al año es suficiente',
      'Evitá exposición prolongada (puede dañar materiales)',
      'Ideal en primavera u otoño'
    ]
  }
] as const

const CLEANING = [
  {
    icon: Sparkles,
    title: 'Limpieza de superficie',
    frequency: 'Mensual',
    steps: [
      'Aspirá suavemente con el accesorio de tapicería',
      'Usá movimientos lentos para no dañar las fibras',
      'Prestá atención a costuras y esquinas',
      'No uses cepillos duros o abrasivos'
    ]
  },
  {
    icon: Droplets,
    title: 'Manchas accidentales',
    frequency: 'Según necesidad',
    steps: [
      'Actuá inmediatamente, no dejes secar',
      'Absorbé el líquido con papel (no frotes)',
      'Limpiá con paño húmedo y jabón neutro',
      'Dejá secar completamente antes de hacer la cama'
    ]
  },
  {
    icon: AlertTriangle,
    title: 'Qué NO hacer',
    frequency: 'Nunca',
    steps: [
      'No uses productos químicos agresivos',
      'No empapes el colchón (puede generar moho)',
      'No uses máquina de vapor directamente',
      'No dobles o enrolles el colchón'
    ]
  }
] as const

const MAINTENANCE = [
  {
    period: 'Cada mes',
    icon: Calendar,
    tasks: [
      'Aspirar superficie del colchón',
      'Revisar estado del protector',
      'Ventilar profundamente'
    ]
  },
  {
    period: 'Cada 3 meses',
    icon: RotateCcw,
    tasks: [
      'Voltear el colchón (primeros 6 meses)',
      'Lavar el protector a 60°C',
      'Revisar estado de costuras'
    ]
  },
  {
    period: 'Cada 6 meses',
    icon: Sun,
    tasks: [
      'Girar cabeza-pies',
      'Exposición solar breve (2-3h)',
      'Revisar base o sommier'
    ]
  },
  {
    period: 'Cada año',
    icon: CheckCircle,
    tasks: [
      'Evaluación general del estado',
      'Limpiar base o sommier',
      'Considerar renovar protector si está desgastado'
    ]
  }
] as const

const WARNINGS = [
  {
    icon: ThermometerSun,
    title: 'Temperatura y humedad',
    text: 'Mantené la habitación entre 18-21°C y 40-60% humedad. El exceso de calor o humedad puede dañar los materiales.'
  },
  {
    icon: AlertTriangle,
    title: 'Señales de cambio',
    text: 'Considerá cambiar tu colchón si tiene hundimientos >2.5cm, manchas permanentes, olores persistentes o tiene más de 8-10 años.'
  },
  {
    icon: Shield,
    title: 'Base adecuada',
    text: 'Usá siempre una base firme y ventilada. Evitá apoyarlo directamente en el suelo o sobre superficies sin ventilación.'
  }
] as const

const TABS = [
  { id: 'basico', label: 'Cuidados básicos', icon: Sparkles },
  { id: 'limpieza', label: 'Limpieza', icon: Droplets },
  { id: 'calendario', label: 'Calendario', icon: Calendar }
] as const

// ============================================================================
// STRUCTURED DATA
// ============================================================================
const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://azulcolchones.com'

const careStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'HowTo',
  name: 'Cómo Cuidar un Colchón',
  description: 'Guía completa de mantenimiento y cuidado de colchones',
  image: `${BASE_URL}/og-image.jpg`,
  totalTime: 'P1Y',
  tool: [
    { '@type': 'HowToTool', name: 'Aspiradora' },
    { '@type': 'HowToTool', name: 'Protector impermeable' },
    { '@type': 'HowToTool', name: 'Jabón neutro' }
  ],
  step: [
    {
      '@type': 'HowToStep',
      name: 'Usar protector',
      text: 'Colocar un protector transpirable e impermeable desde el primer día'
    },
    {
      '@type': 'HowToStep',
      name: 'Ventilar diariamente',
      text: 'Dejar la cama sin hacer 10-15 minutos cada mañana'
    },
    {
      '@type': 'HowToStep',
      name: 'Girar regularmente',
      text: 'Voltear cada 3 meses los primeros 6 meses, luego girar cada 6 meses'
    },
    {
      '@type': 'HowToStep',
      name: 'Limpiar mensualmente',
      text: 'Aspirar suavemente la superficie con accesorio de tapicería'
    }
  ]
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function CuidadoColchonPage() {
  const [activeTab, setActiveTab] = useState<'basico' | 'limpieza' | 'calendario'>('basico')

  // ✅ Optimized tab handler
  const handleTabChange = useCallback((tabId: 'basico' | 'limpieza' | 'calendario') => {
    setActiveTab(tabId)
  }, [])

  return (
    <>
      {/* ✅ STRUCTURED DATA - SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(careStructuredData)
        }}
      />

      <div className="min-h-screen w-full bg-white overflow-x-hidden antialiased">
        {/* Hero Section */}
        <section className="w-full border-b border-line">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
            <div className="text-center max-w-4xl mx-auto">
              <div className="inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 bg-brand-soft border border-line rounded-2xl mb-6">
                <Sparkles className="w-8 h-8 md:w-10 md:h-10 text-brand" />
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-ink mb-4">
                Cuidado del Colchón
              </h1>
              <p className="text-lg text-ink-muted mb-6">
                Mantené tu colchón en perfectas condiciones y prolongá su vida útil
              </p>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-surface-softer border border-line rounded-full text-ink-muted text-sm">
                <CheckCircle className="w-4 h-4" />
                Guía completa de mantenimiento
              </div>
            </div>
          </div>
        </section>

        {/* Tabs - MEMOIZED */}
        <section className="w-full border-b border-line">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex items-center justify-center gap-2 flex-wrap">
              {TABS.map((tab) => {
                const TabIcon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => handleTabChange(tab.id)}
                    className={`px-6 py-3 rounded-xl font-semibold transition-all flex items-center gap-2 ${
                      activeTab === tab.id
                        ? 'bg-brand text-white'
                        : 'bg-surface text-ink-muted hover:bg-surface-soft hover:text-ink border border-line'
                    }`}
                  >
                    <TabIcon className="w-5 h-5" />
                    {tab.label}
                  </button>
                )
              })}
            </div>
          </div>
        </section>

        {/* Tab Content */}
        <section className="w-full">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
            {activeTab === 'basico' && (
              <div className="space-y-8">
                <div className="grid md:grid-cols-2 gap-6">
                  {BASIC_CARE.map((item, index) => {
                    const ItemIcon = item.icon
                    return (
                      <article
                        key={index}
                        className="bg-surface border border-line rounded-xl p-6 hover:bg-surface-soft transition-all shadow-card"
                      >
                        <div className="flex items-start gap-4 mb-4">
                          <div className="w-12 h-12 bg-brand-soft rounded-xl flex items-center justify-center flex-shrink-0">
                            <ItemIcon className="w-6 h-6 text-brand" />
                          </div>
                          <div>
                            <h2 className="text-xl font-bold text-ink mb-1">{item.title}</h2>
                            <p className="text-sm text-ink-muted">{item.description}</p>
                          </div>
                        </div>
                        <ul className="space-y-2">
                          {item.tips.map((tip, i) => (
                            <li key={i} className="flex items-start gap-3 text-sm text-ink-muted">
                              <CheckCircle className="w-4 h-4 text-brand flex-shrink-0 mt-0.5" />
                              {tip}
                            </li>
                          ))}
                        </ul>
                      </article>
                    )
                  })}
                </div>

                {/* Warnings */}
                <div className="mt-12">
                  <h2 className="text-2xl font-bold text-ink mb-6">Consejos importantes</h2>
                  <div className="grid md:grid-cols-3 gap-6">
                    {WARNINGS.map((warning, index) => {
                      const WarningIcon = warning.icon
                      return (
                        <article
                          key={index}
                          className="bg-surface border border-line rounded-xl p-6 shadow-card"
                        >
                          <div className="w-10 h-10 bg-brand-soft rounded-lg flex items-center justify-center mb-4">
                            <WarningIcon className="w-5 h-5 text-brand" />
                          </div>
                          <h3 className="text-ink font-semibold mb-3">{warning.title}</h3>
                          <p className="text-sm text-ink-muted leading-relaxed">{warning.text}</p>
                        </article>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'limpieza' && (
              <div className="space-y-6">
                {CLEANING.map((section, index) => {
                  const SectionIcon = section.icon
                  return (
                    <article
                      key={index}
                      className="bg-surface border border-line rounded-xl p-6 md:p-8 shadow-card"
                    >
                      <div className="flex items-start gap-4 mb-6">
                        <div className="w-12 h-12 md:w-14 md:h-14 bg-brand-soft rounded-xl flex items-center justify-center flex-shrink-0">
                          <SectionIcon className="w-6 h-6 md:w-7 md:h-7 text-brand" />
                        </div>
                        <div>
                          <h2 className="text-xl md:text-2xl font-bold text-ink mb-2">{section.title}</h2>
                          <div className="inline-flex items-center gap-2 px-3 py-1 bg-surface-softer border border-line rounded-full text-ink-muted text-xs">
                            <Calendar className="w-3 h-3" />
                            {section.frequency}
                          </div>
                        </div>
                      </div>
                      <ol className="space-y-3">
                        {section.steps.map((step, i) => (
                          <li key={i} className="flex items-start gap-3 text-sm text-ink-muted">
                            <span className="w-6 h-6 flex-shrink-0 rounded-full bg-brand flex items-center justify-center text-white text-xs font-bold">
                              {i + 1}
                            </span>
                            {step}
                          </li>
                        ))}
                      </ol>
                    </article>
                  )
                })}

                {/* Products Warning */}
                <article className="bg-surface border border-line rounded-xl p-6 md:p-8 shadow-card">
                  <div className="flex items-start gap-4">
                    <AlertTriangle className="w-8 h-8 text-brand flex-shrink-0" />
                    <div>
                      <h2 className="text-xl font-bold text-ink mb-3">Productos a evitar</h2>
                      <ul className="space-y-2 text-sm text-ink-muted">
                        <li className="flex items-start gap-2">
                          <span className="text-red-600">✗</span>
                          Lavandina o blanqueadores
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-red-600">✗</span>
                          Productos con amoníaco
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-red-600">✗</span>
                          Limpiadores abrasivos
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-red-600">✗</span>
                          Aerosoles perfumados (pueden manchar)
                        </li>
                      </ul>
                    </div>
                  </div>
                </article>
              </div>
            )}

            {activeTab === 'calendario' && (
              <div className="space-y-6">
                {MAINTENANCE.map((period, index) => {
                  const PeriodIcon = period.icon
                  return (
                    <article
                      key={index}
                      className="bg-surface border border-line rounded-xl p-6 shadow-card"
                    >
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-brand-soft rounded-xl flex items-center justify-center">
                          <PeriodIcon className="w-6 h-6 text-brand" />
                        </div>
                        <h2 className="text-xl font-bold text-ink">{period.period}</h2>
                      </div>
                      <ul className="space-y-2">
                        {period.tasks.map((task, i) => (
                          <li key={i} className="flex items-start gap-3 text-sm text-ink-muted">
                            <CheckCircle className="w-5 h-5 text-brand flex-shrink-0 mt-0.5" />
                            {task}
                          </li>
                        ))}
                      </ul>
                    </article>
                  )
                })}

                {/* Timeline Visual */}
                <article className="bg-surface border border-line rounded-xl p-6 md:p-8 mt-12 shadow-card">
                  <h2 className="text-2xl font-bold text-ink mb-6 text-center">Vida útil esperada</h2>
                  <div className="max-w-2xl mx-auto">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-ink-muted">Nuevo</span>
                      <span className="text-sm text-ink-muted">8-10 años</span>
                    </div>
                    <div className="h-4 bg-surface-softer rounded-full overflow-hidden mb-4">
                      <div className="h-full bg-gradient-to-r from-wa via-amber-400 to-red-400 rounded-full" />
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-center text-xs">
                      <div>
                        <div className="w-3 h-3 bg-wa rounded-full mx-auto mb-2" />
                        <div className="text-ink-muted">0-4 años</div>
                        <div className="text-ink-subtle">Estado óptimo</div>
                      </div>
                      <div>
                        <div className="w-3 h-3 bg-amber-500 rounded-full mx-auto mb-2" />
                        <div className="text-ink-muted">4-8 años</div>
                        <div className="text-ink-subtle">Evaluar estado</div>
                      </div>
                      <div>
                        <div className="w-3 h-3 bg-red-500 rounded-full mx-auto mb-2" />
                        <div className="text-ink-muted">+8 años</div>
                        <div className="text-ink-subtle">Considerar cambio</div>
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            )}
          </div>
        </section>

        {/* CTA Bottom */}
        <section className="w-full border-t border-line">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
            <div className="bg-brand-soft border border-line rounded-xl p-8 md:p-12 text-center">
              <h2 className="text-2xl md:text-3xl font-bold text-ink mb-4">
                ¿Necesitás cambiar tu colchón?
              </h2>
              <p className="text-ink-muted mb-8 max-w-2xl mx-auto">
                Si tu colchón tiene más de 8 años o muestra signos de desgaste, es momento de renovar tu descanso
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <a
                  href="/catalogo"
                  className="px-8 py-4 bg-brand hover:bg-brand-strong text-white rounded-xl font-bold transition-all inline-flex items-center gap-2"
                >
                  <Sparkles className="w-5 h-5" />
                  Ver colchones nuevos
                </a>
                <a
                  href="/contacto"
                  className="px-8 py-4 bg-surface hover:bg-surface-softer text-ink rounded-xl font-semibold transition-all border border-line"
                >
                  Asesoramiento
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}