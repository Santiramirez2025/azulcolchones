'use client'
// Armá tu combo: colchón + sommier oficial + almohada/protector.
// Marketing honesto: el total es la suma real de precios de fábrica. SIN descuentos inventados.
import { useMemo, useState } from 'react'
import Image from 'next/image'
import { MessageCircle, ShoppingCart, Check } from 'lucide-react'
import { useCartStore } from '@/lib/store/cart-store'
import { formatARS } from '@/lib/utils/currency'
import type { ComboBuilderData, ComboProduct, ComboVariant } from '@/lib/catalog/combo'

const WHATSAPP = '5493534096566'

function variantByMeasure(p: ComboProduct | null, measure: string): ComboVariant | null {
  if (!p) return null
  return p.variants.find((v) => v.measure === measure) ?? null
}

export default function ComboBuilder({ data }: { data: ComboBuilderData }) {
  const addItem = useCartStore((s) => s.addItem)
  const { mattresses, pillows, protectors } = data

  // Por defecto, el primer colchón que tenga sommier de combo (mejor primera impresión).
  const defaultMattress =
    mattresses.find((m) => m.sommier && m.sommier.variants.length > 0) ?? mattresses[0]
  const [mattressId, setMattressId] = useState(defaultMattress?.id ?? '')
  const mattress = useMemo(
    () => mattresses.find((m) => m.id === mattressId) ?? mattresses[0],
    [mattresses, mattressId],
  )

  const [measure, setMeasure] = useState(mattress?.variants[0]?.measure ?? '')
  // Si cambia el colchón y la medida no existe, caigo a la primera disponible.
  const mVariant = useMemo(() => {
    const v = variantByMeasure(mattress, measure)
    return v ?? mattress?.variants[0] ?? null
  }, [mattress, measure])
  const activeMeasure = mVariant?.measure ?? ''

  const [includeSommier, setIncludeSommier] = useState(true)
  const [includeProtector, setIncludeProtector] = useState(false)
  const [pillowId, setPillowId] = useState<string>('')
  const [added, setAdded] = useState(false)

  const sommierVariant = includeSommier
    ? variantByMeasure(mattress?.sommier ?? null, activeMeasure)
    : null

  // Protector: tomamos el "Procol 4 Elásticos" (o el primero) en la medida.
  const protectorProduct = protectors[0] ?? null
  const protectorVariant = includeProtector
    ? variantByMeasure(protectorProduct, activeMeasure)
    : null

  const pillow = pillows.find((p) => p.id === pillowId) ?? null
  const pillowVariant = pillow?.variants[0] ?? null

  const total =
    (mVariant?.price ?? 0) +
    (sommierVariant?.price ?? 0) +
    (protectorVariant?.price ?? 0) +
    (pillowVariant?.price ?? 0)

  const listOf = (v: ComboVariant | null) => (v ? (v.priceList ?? v.price) : 0)
  const totalList =
    listOf(mVariant) + listOf(sommierVariant) + listOf(protectorVariant) + listOf(pillowVariant)
  const saving = Math.max(0, totalList - total)
  const savingPct = totalList > 0 ? Math.round((saving / totalList) * 100) : 0

  function addOne(p: ComboProduct, v: ComboVariant) {
    addItem({
      productId: p.id,
      slug: p.slug,
      name: p.name,
      price: v.price,
      image: p.image ?? '',
      size: v.plaza ?? v.measure,
      variant: v.measure,
      sku: v.sku,
      quantity: 1,
    })
  }

  function handleAddCombo() {
    if (mattress && mVariant) addOne(mattress, mVariant)
    if (mattress?.sommier && sommierVariant) addOne(mattress.sommier, sommierVariant)
    if (protectorProduct && protectorVariant) addOne(protectorProduct, protectorVariant)
    if (pillow && pillowVariant) addOne(pillow, pillowVariant)
    setAdded(true)
    setTimeout(() => setAdded(false), 2500)
  }

  const waText = encodeURIComponent(
    `¡Hola! Quiero consultar por un combo:\n` +
      `🛏️ ${mattress?.name} ${activeMeasure}\n` +
      (sommierVariant ? `📦 ${mattress?.sommier?.name} ${activeMeasure}\n` : '') +
      (protectorVariant ? `🛡️ ${protectorProduct?.name} ${activeMeasure}\n` : '') +
      (pillowVariant ? `💤 ${pillow?.name}\n` : '') +
      `💰 Total: ${formatARS(total)}`,
  )

  if (!mattress || !mVariant) {
    return <p className="text-ink-muted">No hay productos disponibles para armar el combo.</p>
  }

  const lineItems = [
    { label: mattress.name, sub: activeMeasure, price: mVariant.price, on: true },
    sommierVariant
      ? { label: mattress.sommier!.name, sub: `${activeMeasure} · sommier oficial`, price: sommierVariant.price, on: true }
      : null,
    protectorVariant
      ? { label: protectorProduct!.name, sub: activeMeasure, price: protectorVariant.price, on: true }
      : null,
    pillowVariant ? { label: pillow!.name, sub: pillow!.variants[0].measure, price: pillowVariant.price, on: true } : null,
  ].filter(Boolean) as { label: string; sub: string; price: number; on: boolean }[]

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      {/* Selección */}
      <div className="space-y-6">
        {/* Colchón */}
        <section>
          <h2 className="mb-3 text-sm font-black uppercase tracking-wider text-ink-muted">
            1 · Elegí el colchón
          </h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {mattresses.map((m) => {
              const sel = m.id === mattressId
              return (
                <button
                  key={m.id}
                  onClick={() => {
                    setMattressId(m.id)
                    const stillThere = m.variants.find((v) => v.measure === activeMeasure)
                    if (!stillThere) setMeasure(m.variants[0]?.measure ?? '')
                  }}
                  className={`flex items-center gap-2 rounded-xl border p-2 text-left text-sm transition-colors ${
                    sel ? 'border-brand bg-brand-soft text-ink' : 'border-line bg-surface text-ink-muted hover:border-brand'
                  }`}
                >
                  <span className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-md bg-surface-soft">
                    {m.image && <Image src={m.image} alt={m.name} fill sizes="40px" className="object-cover" />}
                  </span>
                  <span className="leading-tight">{m.name}</span>
                </button>
              )
            })}
          </div>
        </section>

        {/* Medida */}
        <section>
          <h2 className="mb-3 text-sm font-black uppercase tracking-wider text-ink-muted">2 · Medida</h2>
          <div className="flex flex-wrap gap-2">
            {mattress.variants.map((v) => {
              const sel = v.measure === activeMeasure
              return (
                <button
                  key={v.id}
                  onClick={() => setMeasure(v.measure)}
                  className={`rounded-xl border px-3 py-2 text-sm transition-colors ${
                    sel ? 'border-brand bg-brand-soft text-ink' : 'border-line bg-surface text-ink-muted hover:border-brand'
                  }`}
                >
                  <span className="font-semibold">{v.measure}</span>
                  {v.plaza && <span className="ml-1 text-xs text-ink-subtle">· {v.plaza}</span>}
                </button>
              )
            })}
          </div>
        </section>

        {/* Sommier oficial */}
        <section>
          <h2 className="mb-3 text-sm font-black uppercase tracking-wider text-ink-muted">
            3 · Sommier oficial
          </h2>
          {mattress.sommier ? (
            sommierVariant || mattress.sommier.variants.length > 0 ? (
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-line bg-surface p-3">
                <span className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={includeSommier}
                    onChange={(e) => setIncludeSommier(e.target.checked)}
                    className="h-5 w-5 accent-brand"
                  />
                  <span className="text-ink">{mattress.sommier.name}</span>
                </span>
                <span className="text-ink-muted">
                  {sommierVariant ? formatARS(sommierVariant.price) : 'Consultar medida'}
                </span>
              </label>
            ) : (
              <p className="text-sm text-ink-subtle">Consultá disponibilidad del sommier por WhatsApp.</p>
            )
          ) : (
            <p className="text-sm text-ink-subtle">Este modelo no tiene sommier de combo asignado.</p>
          )}
        </section>

        {/* Extras */}
        <section>
          <h2 className="mb-3 text-sm font-black uppercase tracking-wider text-ink-muted">
            4 · Sumá extras (opcional)
          </h2>
          <div className="space-y-2">
            {protectorProduct && (
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-line bg-surface p-3">
                <span className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={includeProtector}
                    onChange={(e) => setIncludeProtector(e.target.checked)}
                    className="h-5 w-5 accent-brand"
                  />
                  <span className="text-ink">{protectorProduct.name}</span>
                </span>
                <span className="text-ink-muted">
                  {protectorVariant
                    ? formatARS(protectorVariant.price)
                    : variantByMeasure(protectorProduct, activeMeasure)
                      ? ''
                      : 'Consultar medida'}
                </span>
              </label>
            )}
            <div className="rounded-xl border border-line bg-surface p-3">
              <label htmlFor="pillow" className="mb-2 block text-sm text-ink">
                Almohada
              </label>
              <select
                id="pillow"
                value={pillowId}
                onChange={(e) => setPillowId(e.target.value)}
                className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink"
              >
                <option value="">Sin almohada</option>
                {pillows.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {formatARS(p.variants[0]?.price ?? 0)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>
      </div>

      {/* Resumen */}
      <aside className="lg:sticky lg:top-24 h-fit rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5">
        <h2 className="mb-3 text-lg font-black text-ink">Tu combo</h2>
        <ul className="space-y-2 text-sm">
          {lineItems.map((li, i) => (
            <li key={i} className="flex justify-between gap-3">
              <span className="text-ink-muted">
                {li.label}
                <span className="block text-xs text-ink-subtle">{li.sub}</span>
              </span>
              <span className="text-ink">{formatARS(li.price)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 border-t border-line pt-3">
          {saving > 0 && (
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="text-ink-subtle">Precio sugerido</span>
              <span className="text-ink-subtle line-through">{formatARS(totalList)}</span>
            </div>
          )}
          <div className="flex items-baseline justify-between">
            <span className="font-bold text-ink">Total combo</span>
            <span className="text-2xl font-black text-ink">{formatARS(total)}</span>
          </div>
          {saving > 0 && (
            <p className="mt-1 text-right text-sm font-semibold text-wa-strong">
              Ahorrás {formatARS(saving)} ({savingPct}%)
            </p>
          )}
        </div>
        <p className="mt-1 text-xs text-ink-muted">
          Hasta 12 cuotas con tarjeta · directo de fábrica
        </p>

        <button
          onClick={handleAddCombo}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 font-bold text-white transition-colors hover:bg-brand-strong"
        >
          {added ? <Check className="h-5 w-5" /> : <ShoppingCart className="h-5 w-5" />}
          {added ? 'Agregado al carrito' : 'Agregar combo al carrito'}
        </button>
        <a
          href={`https://wa.me/${WHATSAPP}?text=${waText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-wa py-3 font-semibold text-white transition-colors hover:bg-wa-strong"
        >
          <MessageCircle className="h-5 w-5" /> Consultar por WhatsApp
        </a>
        <p className="mt-3 text-center text-xs text-ink-subtle">
          Entrega inmediata con stock en Villa María y Villa Nueva · sin stock, 24-72 hs
        </p>
      </aside>
    </div>
  )
}
