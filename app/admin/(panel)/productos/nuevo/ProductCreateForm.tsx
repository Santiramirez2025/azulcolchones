'use client'
// Alta de producto nuevo (admin). Senior-friendly: pasos claros, campos grandes.
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Check, Save, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import ImageUploader from '../_components/ImageUploader'
import VariantsEditor, { VariantRow, emptyVariant } from '../_components/VariantsEditor'

interface Category {
  slug: string
  name: string
  emoji: string | null
}

const LINEAS = ['', 'entrada', 'media', 'premium', 'ultra']
const TIPOS = ['', 'espuma', 'resorte-continuo', 'pocket']

const input = 'w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-base text-white outline-none focus:border-blue-500'
const label = 'mb-1.5 block text-base font-semibold text-zinc-200'

export default function ProductCreateForm({ categories }: { categories: Category[] }) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [categorySlug, setCategorySlug] = useState(categories[0]?.slug ?? '')
  const [subtitle, setSubtitle] = useState('')
  const [description, setDescription] = useState('')
  const [line, setLine] = useState('')
  const [springType, setSpringType] = useState('')
  const [height, setHeight] = useState<number | ''>(25)
  const [warranty, setWarranty] = useState<number | ''>(5)
  const [isActive, setIsActive] = useState(true)
  const [isFeatured, setIsFeatured] = useState(false)
  const [isBestSeller, setIsBestSeller] = useState(false)
  const [bajoPedido, setBajoPedido] = useState(false)
  const [images, setImages] = useState<string[]>([])
  const [variants, setVariants] = useState<VariantRow[]>([emptyVariant()])

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function save() {
    setError('')
    if (name.trim().length < 2) return setError('Poné un nombre para el producto.')
    if (!categorySlug) return setError('Elegí una categoría.')
    const cleanVariants = variants.filter((v) => String(v.measure).trim() !== '')
    if (cleanVariants.length === 0) return setError('Agregá al menos una medida con su precio.')
    for (const v of cleanVariants) {
      if (!v.priceARS || Number(v.priceARS) <= 0) return setError(`Poné el precio de la medida ${v.measure}.`)
    }

    setSaving(true)
    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          categorySlug,
          subtitle,
          description,
          line: line || null,
          springType: springType || null,
          height: Number(height) || 25,
          warranty: Number(warranty) || 5,
          isActive,
          isFeatured,
          isBestSeller,
          bajoPedido,
          images,
          variants: cleanVariants.map((v) => ({
            measure: String(v.measure),
            plaza: v.plaza || undefined,
            priceARS: Number(v.priceARS) || 0,
            priceListARS: v.priceListARS ? Number(v.priceListARS) : null,
            stock: Number(v.stock) || 0,
          })),
        }),
      })
      const d = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(d.error || 'No se pudo crear el producto.')
        setSaving(false)
        return
      }
      router.push(`/admin/productos/${d.id}`)
      router.refresh()
    } catch {
      setError('Error de conexión. Intentá de nuevo.')
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-28">
      <Link href="/admin/productos" className="inline-flex items-center gap-1.5 text-base text-zinc-400 hover:text-white">
        <ArrowLeft className="h-5 w-5" /> Volver a productos
      </Link>

      <h1 className="text-3xl font-black">Nuevo producto</h1>

      {/* Paso 1: datos */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6">
        <h2 className="mb-5 text-xl font-bold">1. Datos del producto</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={label}>Nombre *</label>
            <input className={input} value={name} placeholder="Ej: Colchón Piero Sonno" onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className={label}>Categoría *</label>
            <select className={input} value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)}>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.emoji ? `${c.emoji} ` : ''}
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={label}>Altura (cm)</label>
            <input type="number" inputMode="numeric" className={input} value={height} onChange={(e) => setHeight(e.target.value === '' ? '' : Number(e.target.value))} />
          </div>
          <div className="sm:col-span-2">
            <label className={label}>Subtítulo <span className="font-normal text-zinc-500">(opcional)</span></label>
            <input className={input} value={subtitle} placeholder="Ej: Resortes Pocket · 28 cm" onChange={(e) => setSubtitle(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label className={label}>Descripción <span className="font-normal text-zinc-500">(opcional)</span></label>
            <textarea rows={3} className={input} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div>
            <label className={label}>Línea <span className="font-normal text-zinc-500">(opcional)</span></label>
            <select className={input} value={line} onChange={(e) => setLine(e.target.value)}>
              {LINEAS.map((l) => (
                <option key={l} value={l}>{l || '—'}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label}>Tipo <span className="font-normal text-zinc-500">(opcional)</span></label>
            <select className={input} value={springType} onChange={(e) => setSpringType(e.target.value)}>
              {TIPOS.map((t) => (
                <option key={t} value={t}>{t || '—'}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label}>Garantía (años)</label>
            <input type="number" inputMode="numeric" className={input} value={warranty} onChange={(e) => setWarranty(e.target.value === '' ? '' : Number(e.target.value))} />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
          {([
            ['isActive', 'Mostrar en la web', isActive, setIsActive],
            ['isFeatured', 'Destacado', isFeatured, setIsFeatured],
            ['isBestSeller', 'Más vendido', isBestSeller, setIsBestSeller],
            ['bajoPedido', 'Bajo pedido', bajoPedido, setBajoPedido],
          ] as const).map(([key, lbl, val, setter]) => (
            <label key={key} className="flex items-center gap-2.5 text-base text-zinc-200">
              <input type="checkbox" checked={val} onChange={(e) => (setter as (b: boolean) => void)(e.target.checked)} className="h-5 w-5 accent-blue-600" />
              {lbl}
            </label>
          ))}
        </div>
      </section>

      {/* Paso 2: fotos */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6">
        <h2 className="mb-5 text-xl font-bold">2. Fotos</h2>
        <ImageUploader images={images} onChange={setImages} />
      </section>

      {/* Paso 3: medidas y precios */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6">
        <h2 className="mb-2 text-xl font-bold">3. Medidas y precios</h2>
        <p className="mb-4 text-sm text-zinc-400">
          Agregá cada medida con su precio. La plaza se completa sola. El &quot;precio tachado&quot; es opcional.
        </p>
        <VariantsEditor variants={variants} onChange={setVariants} />
      </section>

      {/* Barra guardar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-zinc-800 bg-zinc-950/95 p-3 backdrop-blur lg:pl-72">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-1">
          <span className="text-sm">
            {error ? <span className="font-semibold text-red-400">{error}</span> : <span className="text-zinc-500">Completá los pasos y guardá.</span>}
          </span>
          <button
            onClick={save}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-base font-bold text-white hover:bg-blue-500 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
            {saving ? 'Creando…' : 'Crear producto'}
          </button>
        </div>
      </div>
    </div>
  )
}
