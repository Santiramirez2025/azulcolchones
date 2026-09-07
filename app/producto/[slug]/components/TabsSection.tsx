// app/producto/[slug]/components/TabsSection.tsx — Tabs del producto (Light, lean).
// Descripción / Especificaciones / Opiniones / Preguntas. Mantiene interfaz y data.
'use client'

import { useMemo, useCallback } from 'react'
import { MessageCircle, Info, Layers, Check, ChevronDown, Star, Award, BadgeCheck, Package, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ds'

interface Feature { name: string; value: string }
interface Review { id?: string; userName?: string; rating: number; comment: string; verified?: boolean; createdAt?: string; title?: string }
interface Product {
  id: string; name: string; slug: string; subtitle?: string; description?: string; longDescription?: string
  features?: string[] | Feature[]; brand?: string; height?: number; firmness?: string; firmnessValue?: number
  material?: string; transpirability?: number; sku?: string; warranty?: number; trialNights?: number
}
interface AverageRatings { average: number; count: number; distribution: Record<number, number> }
interface FAQ { q: string; a: string; category?: string }
type TabId = 'description' | 'specs' | 'reviews' | 'faq'

interface TabsSectionProps {
  activeTab: TabId
  setActiveTab: (tab: TabId) => void
  product: Product
  reviews: Review[]
  averageRatings: AverageRatings
  faqs: FAQ[]
  expandedFaq: number | null
  setExpandedFaq: (index: number | null) => void
}

export default function TabsSection({ activeTab, setActiveTab, product, reviews, averageRatings, faqs, expandedFaq, setExpandedFaq }: TabsSectionProps) {
  const features = useMemo<Feature[]>(() => {
    if (!product?.features || !Array.isArray(product.features) || product.features.length === 0) return []
    if (typeof product.features[0] === 'string') return (product.features as string[]).map((f) => ({ name: f, value: '✓' }))
    return product.features as Feature[]
  }, [product?.features])

  const tabs: { id: TabId; name: string; icon: any; badge?: number }[] = [
    { id: 'description', name: 'Descripción', icon: Info },
    { id: 'specs', name: 'Especificaciones', icon: Layers },
    { id: 'reviews', name: 'Opiniones', icon: Star, badge: averageRatings.count },
    { id: 'faq', name: 'Preguntas', icon: MessageCircle },
  ]

  const specs = useMemo(
    () => [
      { label: 'Marca', value: product.brand || 'Piero', icon: Award },
      { label: 'Altura', value: product.height ? `${product.height} cm` : 'N/A', icon: TrendingUp },
      { label: 'Firmeza', value: product.firmness ? `${product.firmness}${product.firmnessValue ? ` (${product.firmnessValue}%)` : ''}` : 'Media', icon: BadgeCheck },
      { label: 'Material', value: product.material || 'Según modelo', icon: Layers },
      { label: 'SKU', value: product.sku || product.id, icon: Package },
    ],
    [product],
  )

  const toggleFaq = useCallback((i: number) => setExpandedFaq(expandedFaq === i ? null : i), [expandedFaq, setExpandedFaq])

  return (
    <section className="w-full" aria-labelledby="product-tabs">
      {/* Tabs nav */}
      <div className="border-b border-line mb-8">
        <div className="flex gap-1 overflow-x-auto scrollbar-hide" role="tablist" aria-label="Información del producto">
          {tabs.map((tab) => {
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                role="tab"
                aria-selected={active}
                className={`flex items-center gap-2 px-4 py-3 font-semibold text-sm whitespace-nowrap border-b-2 -mb-px transition-colors ${
                  active ? 'border-brand text-brand' : 'border-transparent text-ink-muted hover:text-ink'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.name}
                {tab.badge ? <span className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${active ? 'bg-brand-soft text-brand' : 'bg-surface-softer text-ink-muted'}`}>{tab.badge}</span> : null}
              </button>
            )
          })}
        </div>
      </div>

      <div role="tabpanel">
        {activeTab === 'description' && (
          <div className="space-y-8">
            <div>
              <h2 className="font-display text-2xl font-bold text-ink">{product.name}</h2>
              {product.subtitle && <p className="text-ink-muted mt-1">{product.subtitle}</p>}
              {product.description && <p className="mt-4 text-ink-muted text-lg leading-relaxed">{product.description}</p>}
            </div>
            {product.longDescription && <div className="text-ink-muted leading-relaxed [&_a]:text-brand [&_strong]:text-ink" dangerouslySetInnerHTML={{ __html: product.longDescription }} />}
            {features.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-ink mb-4">Características</h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {features.map((f, i) => (
                    <div key={i} className="flex items-start gap-3 rounded-xl border border-line bg-surface p-4">
                      <Check className="w-5 h-5 text-wa mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-semibold text-ink text-sm">{f.name}</p>
                        {f.value !== '✓' && <p className="text-sm text-ink-muted mt-0.5">{f.value}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'specs' && (
          <div className="grid sm:grid-cols-2 gap-3">
            {specs.map((s, i) => (
              <div key={i} className="flex items-center gap-4 rounded-xl border border-line bg-surface p-5">
                <span className="w-11 h-11 rounded-xl bg-brand-soft flex items-center justify-center flex-shrink-0">
                  <s.icon className="w-5 h-5 text-brand" />
                </span>
                <div className="min-w-0">
                  <dt className="text-sm text-ink-subtle">{s.label}</dt>
                  <dd className="text-lg font-bold text-ink truncate">{s.value}</dd>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-8">
            <div className="grid lg:grid-cols-3 gap-5">
              <div className="rounded-xl2 border border-line bg-surface-soft p-6 text-center">
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-5xl font-bold text-ink">{averageRatings.average.toFixed(1)}</span>
                  <span className="text-xl text-ink-subtle">/5</span>
                </div>
                <div className="flex justify-center gap-0.5 my-2">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-5 h-5 ${i < Math.round(averageRatings.average) ? 'fill-amber-400 text-amber-400' : 'text-line-strong'}`} />
                  ))}
                </div>
                <p className="text-sm text-ink-muted">{averageRatings.count} opiniones</p>
              </div>
              <div className="lg:col-span-2 rounded-xl2 border border-line bg-surface p-6">
                <div className="space-y-3">
                  {[5, 4, 3, 2, 1].map((stars) => {
                    const count = averageRatings.distribution[stars] || 0
                    const percent = averageRatings.count > 0 ? (count / averageRatings.count) * 100 : 0
                    return (
                      <div key={stars} className="flex items-center gap-3">
                        <span className="flex items-center gap-1 w-12 text-sm font-semibold text-ink">{stars}<Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /></span>
                        <div className="flex-1 h-2.5 bg-surface-softer rounded-full overflow-hidden">
                          <div className="h-full bg-amber-400 rounded-full" style={{ width: `${percent}%` }} role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} />
                        </div>
                        <span className="w-16 text-right text-sm text-ink-muted">{count} ({percent.toFixed(0)}%)</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
            <div className="space-y-3">
              {reviews.length > 0 ? (
                reviews.map((review, i) => (
                  <article key={review.id || i} className="rounded-xl2 border border-line bg-surface p-5">
                    <header className="flex items-center gap-3 mb-3">
                      <span className="w-10 h-10 rounded-full bg-brand-soft text-brand flex items-center justify-center font-bold">{(review.userName?.[0] || 'C').toUpperCase()}</span>
                      <div>
                        <p className="font-semibold text-ink">{review.userName || 'Cliente'}</p>
                        <div className="flex gap-0.5" role="img" aria-label={`${review.rating} de 5`}>
                          {[...Array(5)].map((_, j) => (
                            <Star key={j} className={`w-3.5 h-3.5 ${j < review.rating ? 'fill-amber-400 text-amber-400' : 'text-line-strong'}`} />
                          ))}
                        </div>
                      </div>
                      {review.verified && <BadgeCheck className="w-5 h-5 text-wa ml-auto" aria-label="Compra verificada" />}
                    </header>
                    {review.title && <h4 className="font-semibold text-ink mb-1">{review.title}</h4>}
                    <p className="text-ink-muted leading-relaxed">{review.comment}</p>
                  </article>
                ))
              ) : (
                <div className="text-center py-12 rounded-xl2 border border-line bg-surface-soft">
                  <Star className="w-8 h-8 text-ink-subtle mx-auto mb-3" />
                  <p className="text-ink-muted font-medium">Todavía no hay opiniones</p>
                  <p className="text-ink-subtle text-sm mt-1">Sé el primero en valorar este producto.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'faq' && (
          <div className="space-y-6">
            {faqs.length > 0 ? (
              <div className="space-y-3">
                {faqs.map((faq, i) => {
                  const open = expandedFaq === i
                  return (
                    <div key={i} className="rounded-xl border border-line bg-surface overflow-hidden">
                      <button onClick={() => toggleFaq(i)} className="w-full flex items-center justify-between gap-4 p-5 text-left hover:bg-surface-soft transition-colors" aria-expanded={open}>
                        <span className="font-semibold text-ink">{faq.q}</span>
                        <ChevronDown className={`w-5 h-5 text-ink-subtle flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                      </button>
                      {open && (
                        <div className="px-5 pb-5 pt-1 border-t border-line">
                          <p className="text-ink-muted leading-relaxed">{faq.a}</p>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-12 rounded-xl2 border border-line bg-surface-soft">
                <MessageCircle className="w-8 h-8 text-ink-subtle mx-auto mb-3" />
                <p className="text-ink-muted font-medium">No hay preguntas frecuentes todavía</p>
              </div>
            )}
            <div className="rounded-xl2 border border-line bg-brand-soft p-6 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
              <div>
                <h4 className="font-semibold text-ink">¿Tenés más preguntas?</h4>
                <p className="text-ink-muted text-sm mt-1">Escribinos y te respondemos rápido.</p>
              </div>
              <Button href="/contacto" variant="secondary" size="md">Contactar</Button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
