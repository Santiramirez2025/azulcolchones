'use client'
// Form de edición de producto (admin): datos, flags, fotos y medidas/precios.
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Check, Save } from 'lucide-react'
import ImageUploader from '../_components/ImageUploader'
import VariantsEditor, { VariantRow } from '../_components/VariantsEditor'

export interface ProductDTO {
  id: string
  name: string
  subtitle: string
  description: string
  line: string
  springType: string
  height: number
  warranty: number
  isActive: boolean
  isFeatured: boolean
  isBestSeller: boolean
  bajoPedido: boolean
  category: string
  images: string[]
  variants: VariantRow[]
}

const LINEAS = ['', 'entrada', 'media', 'premium', 'ultra']
const TIPOS = ['', 'espuma', 'resorte-continuo', 'pocket']
const input = 'w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-base text-white outline-none focus:border-blue-500'
const label = 'mb-1.5 block text-base font-semibold text-zinc-200'

export default function ProductEditForm({ product }: { product: ProductDTO }) {
  const router = useRouter()
  const [p, setP] = useState(product)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [dirty, setDirty] = useState(false)

  const set = (patch: Partial<ProductDTO>) => {
    setP((prev) => ({ ...prev, ...patch }))
    setDirty(true)
  }

  // Avisar si intenta salir con cambios sin guardar.
  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])

  async function save() {
    setError('')
    const cleanVariants = p.variants.filter((v) => String(v.measure).trim() !== '')
    if (cleanVariants.length === 0) return setError('Tiene que haber al menos una medida con precio.')
    for (const v of cleanVariants) {
      if (!v.priceARS || Number(v.priceARS) <= 0) return setError(`Poné el precio de la medida ${v.measure}.`)
    }

    setSaving(true)
    setSaved(false)
    try {
      const res = await fetch(`/api/admin/products/${p.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: p.name,
          subtitle: p.subtitle,
          description: p.description,
          line: p.line || null,
          springType: p.springType || null,
          height: Number(p.height) || 25,
          warranty: Number(p.warranty) || 0,
          isActive: p.isActive,
          isFeatured: p.isFeatured,
          isBestSeller: p.isBestSeller,
          bajoPedido: p.bajoPedido,
          images: p.images,
          variants: cleanVariants.map((v) => ({
            id: v.id,
            measure: String(v.measure),
            plaza: v.plaza || undefined,
            priceARS: Number(v.priceARS) || 0,
            priceListARS: v.priceListARS ? Number(v.priceListARS) : null,
            stock: Number(v.stock) || 0,
            available: v.available,
          })),
        }),
      })
      const d = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(d.error || 'No se pudo guardar')
      } else {
        setSaved(true)
        setDirty(false)
        router.refresh()
        setTimeout(() => setSaved(false), 3000)
      }
    } catch {
      setError('Error de conexión')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6 pb-28">
      <div>
        <h1 className="text-3xl font-black">{p.name}</h1>
        <p className="text-base text-zinc-500">{p.category}</p>
      </div>

      {/* Datos */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6">
        <h2 className="mb-5 text-xl font-bold">Datos</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={label}>Nombre</label>
            <input className={input} value={p.name} onChange={(e) => set({ name: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className={label}>Subtítulo</label>
            <input className={input} value={p.subtitle} onChange={(e) => set({ subtitle: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className={label}>Descripción</label>
            <textarea rows={3} className={input} value={p.description} onChange={(e) => set({ description: e.target.value })} />
          </div>
          <div>
            <label className={label}>Línea</label>
            <select className={input} value={p.line} onChange={(e) => set({ line: e.target.value })}>
              {LINEAS.map((l) => (
                <option key={l} value={l}>{l || '—'}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label}>Tipo</label>
            <select className={input} value={p.springType} onChange={(e) => set({ springType: e.target.value })}>
              {TIPOS.map((t) => (
                <option key={t} value={t}>{t || '—'}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label}>Altura (cm)</label>
            <input type="number" inputMode="numeric" className={input} value={p.height} onChange={(e) => set({ height: Number(e.target.value) })} />
          </div>
          <div>
            <label className={label}>Garantía (años)</label>
            <input type="number" inputMode="numeric" className={input} value={p.warranty} onChange={(e) => set({ warranty: Number(e.target.value) })} />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
          {([
            ['isActive', 'Mostrar en la web'],
            ['isFeatured', 'Destacado'],
            ['isBestSeller', 'Más vendido'],
            ['bajoPedido', 'Bajo pedido'],
          ] as const).map(([key, lbl]) => (
            <label key={key} className="flex items-center gap-2.5 text-base text-zinc-200">
              <input
                type="checkbox"
                checked={p[key] as boolean}
                onChange={(e) => set({ [key]: e.target.checked } as Partial<ProductDTO>)}
                className="h-5 w-5 accent-blue-600"
              />
              {lbl}
            </label>
          ))}
        </div>
      </section>

      {/* Fotos */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6">
        <h2 className="mb-5 text-xl font-bold">Fotos</h2>
        <ImageUploader images={p.images} onChange={(images) => set({ images })} />
      </section>

      {/* Medidas y precios */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6">
        <h2 className="mb-2 text-xl font-bold">Medidas y precios</h2>
        <p className="mb-4 text-sm text-zinc-400">
          Precio = lo que cobrás. El &quot;precio tachado&quot; es opcional (dejalo vacío para no mostrarlo).
        </p>
        <VariantsEditor variants={p.variants} onChange={(variants) => set({ variants })} />
      </section>

      {/* Barra de guardar (sticky) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-zinc-800 bg-zinc-950/95 p-3 backdrop-blur lg:pl-72">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-1">
          <span className="text-sm">
            {error ? (
              <span className="font-semibold text-red-400">{error}</span>
            ) : saved ? (
              <span className="font-semibold text-emerald-400">Guardado ✓</span>
            ) : dirty ? (
              <span className="text-amber-400">Tenés cambios sin guardar.</span>
            ) : (
              <span className="text-zinc-500">Todo guardado.</span>
            )}
          </span>
          <button
            onClick={save}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-base font-bold text-white hover:bg-blue-500 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : saved ? <Check className="h-5 w-5" /> : <Save className="h-5 w-5" />}
            {saving ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </div>
      </div>
    </div>
  )
}
