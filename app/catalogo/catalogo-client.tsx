'use client'

// Catálogo Light premium — lean, mobile-first, filtros HUMANOS.
// Reemplaza la orquestación anterior (parallax framer + drawer técnico). Reusa
// components/product/ProductCard. Los productos llegan normalizados (pesos).
import { useState, useMemo, useEffect } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { Container, Button, cn } from '@/components/ds'
import { ProductCard } from '@/components/product/ProductCard'
import type { NormalizedProduct, CatalogoClientProps } from './components/types'

const CATS = [
  { id: 'todos', label: 'Todos' },
  { id: 'Colchones', label: 'Colchones' },
  { id: 'Combos', label: 'Combos' },
  { id: 'Sommiers', label: 'Sommiers' },
  { id: 'Almohadas', label: 'Almohadas' },
  { id: 'Protectores', label: 'Protectores' },
]

const PRICE_BUCKETS = [
  { id: 'all', label: 'Cualquier precio', min: 0, max: Infinity },
  { id: 'lt400', label: 'Hasta $400.000', min: 0, max: 400_000 },
  { id: 'mid', label: '$400.000 a $800.000', min: 400_000, max: 800_000 },
  { id: 'gt800', label: 'Más de $800.000', min: 800_000, max: Infinity },
]

const TIPOS = [
  { id: 'espuma', label: 'Espuma', hint: 'Más firme y económico' },
  { id: 'resorte-continuo', label: 'Resortes', hint: 'Fresco y aireado' },
  { id: 'pocket', label: 'Pocket', hint: 'Premium, se adapta al cuerpo' },
]

const PLAZA_LABELS: Record<string, string> = {
  '1pl': '1 plaza',
  '1½': '1½ plaza',
  '2pl': '2 plazas',
  Queen: 'Queen',
  'Queen XL': 'Queen XL',
  King: 'King',
}

const SORTS = [
  { id: 'featured', label: 'Destacados' },
  { id: 'price-asc', label: 'Menor precio' },
  { id: 'price-desc', label: 'Mayor precio' },
]

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'inline-flex items-center h-10 px-4 rounded-full text-sm font-medium whitespace-nowrap transition-colors border',
        active
          ? 'bg-brand text-white border-brand'
          : 'bg-white text-ink-muted border-line hover:border-line-strong hover:text-ink',
      )}
    >
      {children}
    </button>
  )
}

export default function CatalogoClient({
  initialProducts,
  initialCategory = 'todos',
  initialSearch = '',
}: CatalogoClientProps) {
  const products = useMemo(() => initialProducts || [], [initialProducts])

  const [search, setSearch] = useState(initialSearch)
  useEffect(() => setSearch(initialSearch), [initialSearch])

  const [category, setCategory] = useState(initialCategory)
  const [bucket, setBucket] = useState('all')
  const [tipos, setTipos] = useState<string[]>([])
  const [plazas, setPlazas] = useState<string[]>([])
  const [sort, setSort] = useState('featured')
  const [filtersOpen, setFiltersOpen] = useState(false)

  // Categorías con stock (para no mostrar chips vacíos).
  const catsWithCount = useMemo(() => {
    return CATS.filter((c) => c.id === 'todos' || products.some((p) => p.category === c.id && p.isActive !== false))
  }, [products])

  // Plazas realmente disponibles.
  const availablePlazas = useMemo(() => {
    const set = new Set<string>()
    products.forEach((p) => (p.plazas || []).forEach((pl) => set.add(pl)))
    return Object.keys(PLAZA_LABELS).filter((pl) => set.has(pl))
  }, [products])

  const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])

  const activeFilters = (category !== 'todos' ? 1 : 0) + (bucket !== 'all' ? 1 : 0) + tipos.length + plazas.length + (search ? 1 : 0)

  const clearAll = () => {
    setSearch('')
    setCategory('todos')
    setBucket('all')
    setTipos([])
    setPlazas([])
    setSort('featured')
  }

  const filtered = useMemo(() => {
    const b = PRICE_BUCKETS.find((x) => x.id === bucket)!
    const term = search.trim().toLowerCase()
    const out = products.filter((p) => {
      if (p.isActive === false) return false
      if (category !== 'todos' && p.category !== category) return false
      if (term) {
        const hit =
          p.name.toLowerCase().includes(term) ||
          p.subtitle?.toLowerCase().includes(term) ||
          p.description?.toLowerCase().includes(term) ||
          p.category?.toLowerCase().includes(term)
        if (!hit) return false
      }
      if (p.price < b.min || p.price > b.max) return false
      if (tipos.length && (!p.springType || !tipos.includes(p.springType))) return false
      if (plazas.length && !(p.plazas || []).some((pl) => plazas.includes(pl))) return false
      return true
    })

    const sorted = [...out]
    if (sort === 'price-asc') sorted.sort((a, b2) => a.price - b2.price)
    else if (sort === 'price-desc') sorted.sort((a, b2) => b2.price - a.price)
    else
      sorted.sort((a, b2) => {
        if (a.isBestSeller !== b2.isBestSeller) return a.isBestSeller ? -1 : 1
        if (a.isNew !== b2.isNew) return a.isNew ? -1 : 1
        return b2.price - a.price
      })
    return sorted
  }, [products, category, search, bucket, tipos, plazas, sort])

  return (
    <div className="bg-white">
      {/* Encabezado */}
      <div className="bg-surface-soft border-b border-line">
        <Container>
          <div className="py-8 sm:py-10">
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">Colchones y más</h1>
            <p className="mt-2 text-ink-muted text-lg">Piero directo de fábrica. Elegí por medida, sensación o presupuesto.</p>
          </div>
        </Container>
      </div>

      {/* Barra sticky: buscador + categorías + filtros/orden */}
      <div className="sticky top-16 lg:top-[76px] z-30 bg-white/95 backdrop-blur-md border-b border-line">
        <Container>
          <div className="py-3 space-y-3">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-subtle" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar: 2 plazas, firme, 140x190…"
                  aria-label="Buscar productos"
                  className="h-11 w-full rounded-xl border border-line bg-white pl-10 pr-3 text-[15px] text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25"
                />
              </div>
              <button
                onClick={() => setFiltersOpen((v) => !v)}
                className={cn(
                  'inline-flex items-center gap-2 h-11 px-4 rounded-xl border text-sm font-semibold transition-colors',
                  filtersOpen || activeFilters > 0 ? 'border-brand text-brand bg-brand-soft' : 'border-line text-ink-muted hover:text-ink',
                )}
                aria-expanded={filtersOpen}
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filtros
                {activeFilters > 0 && (
                  <span className="min-w-5 h-5 px-1 rounded-full bg-brand text-white text-xs font-bold flex items-center justify-center">{activeFilters}</span>
                )}
              </button>
            </div>

            {/* Categorías */}
            <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-1 px-1">
              {catsWithCount.map((c) => (
                <Chip key={c.id} active={category === c.id} onClick={() => setCategory(c.id)}>
                  {c.label}
                </Chip>
              ))}
            </div>
          </div>
        </Container>
      </div>

      {/* Panel de filtros humanos (colapsable) */}
      {filtersOpen && (
        <div className="border-b border-line bg-surface-soft">
          <Container>
            <div className="py-6 space-y-6">
              <FilterGroup title="¿Cuánto querés gastar?">
                {PRICE_BUCKETS.map((b) => (
                  <Chip key={b.id} active={bucket === b.id} onClick={() => setBucket(b.id)}>
                    {b.label}
                  </Chip>
                ))}
              </FilterGroup>

              {availablePlazas.length > 0 && (
                <FilterGroup title="¿Qué medida necesitás?">
                  {availablePlazas.map((pl) => (
                    <Chip key={pl} active={plazas.includes(pl)} onClick={() => setPlazas((a) => toggle(a, pl))}>
                      {PLAZA_LABELS[pl]}
                    </Chip>
                  ))}
                </FilterGroup>
              )}

              <FilterGroup title="¿Qué sensación buscás?">
                {TIPOS.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTipos((a) => toggle(a, t.id))}
                    className={cn(
                      'text-left rounded-xl border px-4 py-3 transition-colors',
                      tipos.includes(t.id) ? 'border-brand bg-brand-soft' : 'border-line bg-white hover:border-line-strong',
                    )}
                  >
                    <span className="block font-semibold text-ink text-sm">{t.label}</span>
                    <span className="block text-xs text-ink-muted mt-0.5">{t.hint}</span>
                  </button>
                ))}
              </FilterGroup>

              {activeFilters > 0 && (
                <button onClick={clearAll} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-strong">
                  <X className="w-4 h-4" /> Limpiar filtros
                </button>
              )}
            </div>
          </Container>
        </div>
      )}

      {/* Resultados */}
      <Container>
        <div className="py-6 sm:py-8">
          <div className="flex items-center justify-between mb-5">
            <p className="text-sm text-ink-muted">
              {filtered.length} {filtered.length === 1 ? 'producto' : 'productos'}
            </p>
            <label className="flex items-center gap-2 text-sm text-ink-muted">
              <span className="hidden sm:inline">Ordenar por</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="h-10 rounded-lg border border-line bg-white pl-3 pr-8 text-sm text-ink font-medium focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25"
              >
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 max-w-md mx-auto">
              <div className="mx-auto w-14 h-14 rounded-full bg-surface-softer flex items-center justify-center mb-4">
                <Search className="w-6 h-6 text-ink-subtle" />
              </div>
              <h2 className="text-xl font-semibold text-ink">No encontramos productos con esos filtros</h2>
              <p className="mt-2 text-ink-muted">Probá quitar algún filtro o escribinos y te ayudamos a encontrar lo que buscás.</p>
              <div className="mt-6">
                <Button onClick={clearAll} variant="secondary" size="md">
                  Limpiar filtros
                </Button>
              </div>
            </div>
          )}
        </div>
      </Container>

      {/* CTA WhatsApp */}
      <section className="bg-brand-soft border-t border-line">
        <Container>
          <div className="py-12 text-center max-w-2xl mx-auto">
            <h2 className="font-display text-2xl font-bold text-ink">¿No sabés cuál elegir?</h2>
            <p className="mt-2 text-ink-muted text-lg">Contanos cómo dormís y te recomendamos el ideal, sin compromiso.</p>
            <div className="mt-6">
              <Button href="/asesor" size="lg">
                Usar el asesor de descanso
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </div>
  )
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-sm font-bold text-ink mb-3">{title}</h3>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}
