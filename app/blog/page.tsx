// app/blog/page.tsx - ULTRA OPTIMIZED ⚡
'use client'

import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { 
  Calendar, Clock, ArrowRight, BookOpen, 
  Check, Moon, Wind, ThermometerSun, BookMarked,
  Play, Pause, Trophy, Lightbulb
} from 'lucide-react'

// Types
interface RitualStep {
  id: number; title: string; description: string; icon: any
  type: 'info' | 'timer' | 'interactive' | 'journal'
  completed: boolean; relatedArticles: number[]
}

interface DailyProgress {
  date: string; stepsCompleted: number[]; journalEntry: string; breathingCycles?: number
}

// Constants
const ESSENTIAL_GUIDES = [
  {
    id: 1,
    title: 'La guía definitiva de higiene del sueño',
    excerpt: 'Hábitos científicamente comprobados para mejorar la calidad del sueño: horarios consistentes, exposición a luz natural, evitar cafeína 6 horas antes de dormir.',
    emoji: '🌙',
    readTime: '8 min',
    date: 'Oct 2025',
    url: '/blog/higiene-sueno'
  },
  {
    id: 2,
    title: 'Técnicas para dormirse en 10 minutos',
    excerpt: 'Método de respiración 4-7-8, relajación muscular progresiva, visualización guiada y técnica de escaneo corporal.',
    emoji: '😴',
    readTime: '6 min',
    date: 'Oct 2025',
    url: '/blog/dormir-rapido'
  },
  {
    id: 3,
    title: 'Crea el dormitorio perfecto',
    excerpt: 'Temperatura ideal entre 15-19°C, importancia de la oscuridad total, cómo elegir el colchón y almohada correctos.',
    emoji: '🛏️',
    readTime: '7 min',
    date: 'Oct 2025',
    url: '/blog/dormitorio-perfecto'
  }
]

const DAILY_TIPS = [
  'La consistencia es clave: intenta acostarte y levantarte a la misma hora todos los días.',
  'Evita la cafeína 6 horas antes de dormir. Su vida media en el cuerpo es de 5-6 horas.',
  'Ejercicio regular mejora el sueño, pero evítalo 3 horas antes de acostarte.',
  'La exposición a luz natural durante el día mejora tu ritmo circadiano.',
  'Mantén tu habitación oscura: incluso pequeñas fuentes de luz pueden afectar el sueño.'
]

const INITIAL_STEPS: RitualStep[] = [
  {
    id: 1, title: 'Apaga las pantallas',
    description: 'La luz azul de los dispositivos interfiere con la producción de melatonina. Apaga tus pantallas 1 hora antes de dormir.',
    icon: Moon, type: 'info', completed: false, relatedArticles: [1]
  },
  {
    id: 2, title: 'Respira profundo',
    description: 'La respiración 4-7-8 ayuda a activar el sistema nervioso parasimpático. Inhala 4 seg, mantén 7 seg, exhala 8 seg.',
    icon: Wind, type: 'timer', completed: false, relatedArticles: [2]
  },
  {
    id: 3, title: 'Ajusta la temperatura',
    description: 'La temperatura ideal para dormir es entre 15-19°C. Un ambiente fresco mejora la calidad del sueño profundo.',
    icon: ThermometerSun, type: 'interactive', completed: false, relatedArticles: [3]
  },
  {
    id: 4, title: 'Diario del sueño',
    description: 'Registrar tus patrones de sueño te ayuda a identificar qué funciona mejor para ti. Sé consciente de tu descanso.',
    icon: BookMarked, type: 'journal', completed: false, relatedArticles: [1]
  }
]

export default function BlogPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(0)
  const [ritualSteps, setRitualSteps] = useState<RitualStep[]>([])
  const [breathingActive, setBreathingActive] = useState(false)
  const [breathingPhase, setBreathingPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale')
  const [breathingCycles, setBreathingCycles] = useState(0)
  const [journalText, setJournalText] = useState('')
  const [dailyTip, setDailyTip] = useState('')
  const [isClient, setIsClient] = useState(false)

  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  })
  
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '20%'])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0])

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    if (!isClient) return

    try {
      const savedProgress = localStorage.getItem('sleepRitualProgress')
      if (savedProgress) {
        const progress: DailyProgress = JSON.parse(savedProgress)
        const today = new Date().toDateString()
        
        if (progress.date === today) {
          setRitualSteps(INITIAL_STEPS.map(step => ({
            ...step,
            completed: progress.stepsCompleted.includes(step.id)
          })))
          setJournalText(progress.journalEntry || '')
          setBreathingCycles(progress.breathingCycles || 0)
        } else {
          setRitualSteps(INITIAL_STEPS)
        }
      } else {
        setRitualSteps(INITIAL_STEPS)
      }
    } catch (error) {
      console.error('Error loading progress:', error)
      setRitualSteps(INITIAL_STEPS)
    }

    setDailyTip(DAILY_TIPS[Math.floor(Math.random() * DAILY_TIPS.length)])
  }, [isClient])

  useEffect(() => {
    if (!isClient || ritualSteps.length === 0) return

    try {
      const progress: DailyProgress = {
        date: new Date().toDateString(),
        stepsCompleted: ritualSteps.filter(s => s.completed).map(s => s.id),
        journalEntry: journalText,
        breathingCycles
      }
      localStorage.setItem('sleepRitualProgress', JSON.stringify(progress))
    } catch (error) {
      console.error('Error saving progress:', error)
    }
  }, [ritualSteps, journalText, breathingCycles, isClient])

  useEffect(() => {
    if (!breathingActive) return

    const durations = { inhale: 4000, hold: 7000, exhale: 8000 }
    let currentPhase: 'inhale' | 'hold' | 'exhale' = 'inhale'
    
    const runPhase = () => {
      setBreathingPhase(currentPhase)
      
      const duration = durations[currentPhase]
      
      setTimeout(() => {
        if (currentPhase === 'inhale') {
          currentPhase = 'hold'
        } else if (currentPhase === 'hold') {
          currentPhase = 'exhale'
        } else {
          currentPhase = 'inhale'
          setBreathingCycles(prev => prev + 1)
        }
        
        if (breathingActive) runPhase()
      }, duration)
    }

    runPhase()
  }, [breathingActive])

  const completeStep = useCallback((stepId: number) => {
    setRitualSteps(prev => prev.map(step => 
      step.id === stepId ? { ...step, completed: true } : step
    ))
  }, [])

  const toggleBreathing = useCallback(() => {
    if (breathingActive) {
      if (breathingCycles >= 3) {
        completeStep(2)
      }
    } else {
      setBreathingCycles(0)
    }
    setBreathingActive(!breathingActive)
  }, [breathingActive, breathingCycles, completeStep])

  const completedSteps = ritualSteps.filter(s => s.completed).length
  const totalSteps = ritualSteps.length
  const progressPercentage = totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0

  const suggestedArticles = useMemo(() => {
    const currentStepData = ritualSteps[currentStep]
    if (!currentStepData) return []
    
    return ESSENTIAL_GUIDES.filter(guide => 
      currentStepData.relatedArticles.includes(guide.id)
    )
  }, [currentStep, ritualSteps])

  const navigateToArticle = useCallback((url: string) => {
    router.push(url)
  }, [router])

  return (
    <>
      {/* ✅ STRUCTURED DATA */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Blog',
            name: 'Blog del Descanso - Azul Colchones',
            description: 'Guías científicas sobre sueño saludable',
            url: 'https://azulcolchones.com/blog',
            publisher: {
              '@type': 'Organization',
              name: 'Azul Colchones'
            }
          })
        }}
      />
      
      <div className="min-h-screen w-full bg-white overflow-x-hidden antialiased">
        {/* Hero */}
        <section ref={heroRef} className="w-full border-b border-line">
          <motion.div style={{ y: heroY, opacity: heroOpacity }}>
            <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center max-w-4xl mx-auto"
              >
                <div className="inline-flex items-center gap-2 bg-surface-soft border border-line px-4 py-2 rounded-full mb-6">
                  <BookOpen className="w-4 h-4 text-ink-muted" />
                  <span className="text-ink-muted font-medium text-sm">Guía del Descanso Premium</span>
                </div>

                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-ink mb-6 leading-tight">
                  Todo sobre descanso perfecto
                </h1>
                
                <p className="text-lg text-ink-muted max-w-2xl mx-auto">
                  Consejos respaldados por la ciencia sobre sueño saludable, ergonomía y bienestar
                </p>
              </motion.div>
            </div>
          </motion.div>
        </section>

        {/* Daily Tip */}
        {isClient && (
          <section className="w-full">
            <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-surface border border-line rounded-xl p-4"
              >
                <div className="flex items-start gap-3">
                  <Lightbulb className="w-5 h-5 text-brand flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-semibold text-brand mb-1">💡 Tu consejo del día</h3>
                    <p className="text-sm text-ink-muted">{dailyTip}</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>
        )}

        {/* Ritual */}
        <section className="w-full border-t border-line">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-surface-soft rounded-xl flex items-center justify-center">
                  <Moon className="w-6 h-6 text-ink-muted" />
                </div>
                <div>
                  <h2 className="text-3xl font-bold text-ink">Tu momento del descanso</h2>
                  <p className="text-sm text-ink-muted mt-1">Completa los pasos para un sueño perfecto</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 bg-surface-soft border border-line rounded-xl px-5 py-3">
                <Trophy className={`w-6 h-6 ${progressPercentage === 100 ? 'text-brand' : 'text-ink-subtle'}`} />
                <div className="text-right">
                  <div className="text-2xl font-bold text-ink">{completedSteps}/{totalSteps}</div>
                  <div className="text-xs text-ink-subtle">completados</div>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-8">
              <div className="h-2 bg-surface-soft rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercentage}%` }}
                  transition={{ duration: 0.5 }}
                  className="h-full bg-brand rounded-full"
                />
              </div>
            </div>

            {/* Steps */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {ritualSteps.map((step, index) => {
                const Icon = step.icon
                const isActive = index === currentStep
                
                return (
                  <button
                    key={step.id}
                    onClick={() => setCurrentStep(index)}
                    className={`p-6 rounded-xl transition-all ${
                      step.completed
                        ? 'bg-surface border-2 border-line'
                        : isActive
                        ? 'bg-surface-soft border-2 border-brand'
                        : 'bg-surface border border-line hover:bg-surface-soft'
                    }`}
                  >
                    <div className={`w-12 h-12 mx-auto mb-3 rounded-xl flex items-center justify-center ${
                      step.completed ? 'bg-brand-soft' : 'bg-surface-soft'
                    }`}>
                      <Icon className={`w-6 h-6 ${step.completed || isActive ? 'text-brand' : 'text-ink-subtle'}`} />
                    </div>
                    <h3 className={`text-sm font-semibold ${step.completed || isActive ? 'text-ink' : 'text-ink-muted'}`}>
                      {step.title}
                    </h3>
                  </button>
                )
              })}
            </div>

            {/* Current Step Content */}
            {ritualSteps[currentStep] && (
              <motion.div
                key={currentStep}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-surface border border-line rounded-xl p-8"
              >
                <div className="grid lg:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-2xl font-bold text-ink mb-4">
                      {ritualSteps[currentStep].title}
                    </h3>
                    
                    <p className="text-ink-muted mb-6">
                      {ritualSteps[currentStep].description}
                    </p>

                    {/* Type-specific content */}
                    {ritualSteps[currentStep].type === 'timer' && (
                      <div className="space-y-6">
                        {breathingCycles > 0 && (
                          <div className="text-center">
                            <div className="text-sm text-ink-muted mb-1">Ciclos completados</div>
                            <div className="text-3xl font-bold text-ink">{breathingCycles}</div>
                          </div>
                        )}

                        <div className="relative h-64 flex items-center justify-center">
                          <motion.div
                            animate={{
                              scale: breathingActive
                                ? breathingPhase === 'exhale' ? 1 : 1.5
                                : 1,
                            }}
                            transition={{
                              duration: breathingPhase === 'inhale' ? 4 : breathingPhase === 'exhale' ? 8 : 7,
                              ease: "easeInOut"
                            }}
                            className="w-32 h-32 rounded-full bg-brand flex items-center justify-center"
                          >
                            <div className="text-white text-center">
                              <div className="text-sm font-medium mb-1">
                                {breathingActive ? (
                                  breathingPhase === 'inhale' ? 'Inhala' :
                                  breathingPhase === 'hold' ? 'Mantén' : 'Exhala'
                                ) : 'Listo'}
                              </div>
                              <div className="text-2xl font-bold">
                                {breathingActive ? (
                                  breathingPhase === 'inhale' ? '4s' :
                                  breathingPhase === 'hold' ? '7s' : '8s'
                                ) : '4-7-8'}
                              </div>
                            </div>
                          </motion.div>
                        </div>

                        <button
                          onClick={toggleBreathing}
                          className="w-full py-4 bg-brand hover:bg-brand-strong rounded-xl font-semibold text-white transition-all flex items-center justify-center gap-2"
                        >
                          {breathingActive ? (
                            <>
                              <Pause className="w-5 h-5" />
                              Detener
                            </>
                          ) : (
                            <>
                              <Play className="w-5 h-5" />
                              Comenzar
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {ritualSteps[currentStep].type === 'journal' && (
                      <div className="space-y-4">
                        <textarea
                          value={journalText}
                          onChange={(e) => setJournalText(e.target.value)}
                          placeholder="Escribe tus observaciones..."
                          className="w-full h-40 px-4 py-3 bg-surface-soft border border-line rounded-xl text-ink placeholder-ink-subtle focus:border-brand focus:outline-none resize-none"
                        />
                        
                        <button
                          onClick={() => {
                            if (journalText.trim()) {
                              completeStep(ritualSteps[currentStep].id)
                            }
                          }}
                          disabled={!journalText.trim() || ritualSteps[currentStep].completed}
                          className={`w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-2 ${
                            ritualSteps[currentStep].completed
                              ? 'bg-surface-soft text-ink-muted cursor-not-allowed'
                              : !journalText.trim()
                              ? 'bg-surface-soft text-ink-subtle cursor-not-allowed'
                              : 'bg-brand hover:bg-brand-strong text-white'
                          }`}
                        >
                          <BookMarked className="w-5 h-5" />
                          Guardar entrada
                        </button>
                      </div>
                    )}

                    {ritualSteps[currentStep].type === 'info' && (
                      <button
                        onClick={() => completeStep(ritualSteps[currentStep].id)}
                        disabled={ritualSteps[currentStep].completed}
                        className={`w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-2 ${
                          ritualSteps[currentStep].completed
                            ? 'bg-surface-soft text-ink-muted cursor-not-allowed'
                            : 'bg-brand hover:bg-brand-strong text-white'
                        }`}
                      >
                        <Check className="w-5 h-5" />
                        Marcar como listo
                      </button>
                    )}

                    {ritualSteps[currentStep].type === 'interactive' && (
                      <button
                        onClick={() => completeStep(ritualSteps[currentStep].id)}
                        disabled={ritualSteps[currentStep].completed}
                        className={`w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-2 ${
                          ritualSteps[currentStep].completed
                            ? 'bg-surface-soft text-ink-muted cursor-not-allowed'
                            : 'bg-brand hover:bg-brand-strong text-white'
                        }`}
                      >
                        <Check className="w-5 h-5" />
                        Temperatura ajustada
                      </button>
                    )}
                  </div>

                  {/* Related Articles */}
                  <div>
                    <h4 className="text-lg font-semibold text-ink mb-4 flex items-center gap-2">
                      <BookOpen className="w-5 h-5" />
                      Lectura recomendada
                    </h4>
                    
                    {suggestedArticles.length > 0 ? (
                      <div className="space-y-4">
                        {suggestedArticles.map((guide) => (
                          <button
                            key={guide.id}
                            onClick={() => navigateToArticle(guide.url)}
                            className="w-full text-left bg-surface-soft border border-line rounded-xl p-4 hover:bg-surface-soft transition-all cursor-pointer"
                          >
                            <h5 className="font-semibold text-ink mb-2">{guide.title}</h5>
                            <p className="text-sm text-ink-muted mb-3">{guide.excerpt}</p>
                            <div className="flex items-center gap-2 text-xs text-ink-subtle">
                              <Clock className="w-3 h-3" />
                              {guide.readTime}
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-surface rounded-xl p-6 text-center">
                        <p className="text-sm text-ink-subtle">Explora las guías abajo</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </section>

        {/* Essential Guides */}
        <section className="w-full border-t border-line">
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-ink mb-4">Guías esenciales</h2>
              <p className="text-lg text-ink-muted">Información práctica que mejorará tu descanso</p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {ESSENTIAL_GUIDES.map((guide) => (
                <article
                  key={guide.id}
                  onClick={() => navigateToArticle(guide.url)}
                  className="bg-surface border border-line rounded-xl overflow-hidden hover:bg-surface-soft/60 transition-all cursor-pointer"
                >
                  <div className="aspect-square bg-surface-soft flex items-center justify-center text-6xl">
                    {guide.emoji}
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-bold text-ink mb-3">{guide.title}</h3>
                    <p className="text-sm text-ink-muted mb-4 line-clamp-3">{guide.excerpt}</p>

                    <div className="flex items-center justify-between text-xs text-ink-subtle mb-6">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        {guide.readTime}
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {guide.date}
                      </div>
                    </div>

                    <button 
                      onClick={(e) => {
                        e.stopPropagation()
                        navigateToArticle(guide.url)
                      }}
                      className="w-full py-3 bg-brand hover:bg-brand-strong rounded-xl font-semibold text-white transition-all flex items-center justify-center gap-2"
                    >
                      Leer guía
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  )
}