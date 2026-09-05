'use client'
// Editor de medidas (variantes) de un producto. Agregar / editar / quitar.
// Senior-friendly: cada medida es una tarjeta con campos grandes y etiquetados.
import { Plus, Trash2 } from 'lucide-react'
import { plazaFor, normalizeMeasure } from '@/lib/catalog/measure'

export interface VariantRow {
  id?: string
  measure: string
  plaza: string
  priceARS: number | ''
  priceListARS: number | '' | null
  stock: number | ''
  available: boolean
}

export function emptyVariant(): VariantRow {
  return { measure: '', plaza: '', priceARS: '', priceListARS: '', stock: 0, available: true }
}

const field = 'w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-3 text-base text-white outline-none focus:border-blue-500'
const lbl = 'mb-1 block text-sm font-semibold text-zinc-300'

export default function VariantsEditor({
  variants,
  onChange,
}: {
  variants: VariantRow[]
  onChange: (v: VariantRow[]) => void
}) {
  const update = (i: number, patch: Partial<VariantRow>) =>
    onChange(variants.map((v, idx) => (idx === i ? { ...v, ...patch } : v)))
  const add = () => onChange([...variants, emptyVariant()])
  const remove = (i: number) => onChange(variants.filter((_, idx) => idx !== i))

  return (
    <div className="space-y-3">
      {variants.map((v, i) => (
        <div key={v.id ?? `new-${i}`} className="rounded-2xl border border-zinc-800 bg-zinc-950/40 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-base font-bold text-white">
              Medida {i + 1}
              {v.plaza && <span className="ml-2 text-sm font-medium text-blue-300">({v.plaza})</span>}
            </span>
            <button
              type="button"
              onClick={() => remove(i)}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-red-300 hover:bg-red-950/40"
            >
              <Trash2 className="h-4 w-4" /> Quitar
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-1">
              <label className={lbl}>Medida (ej. 190×140)</label>
              <input
                className={field}
                value={v.measure}
                placeholder="190×140"
                onChange={(e) => update(i, { measure: e.target.value })}
                onBlur={(e) => {
                  const m = normalizeMeasure(e.target.value)
                  update(i, { measure: m, plaza: v.plaza || (m ? plazaFor(m) : '') })
                }}
              />
            </div>
            <div>
              <label className={lbl}>Precio ($)</label>
              <input
                type="number"
                inputMode="numeric"
                className={field}
                value={v.priceARS}
                placeholder="0"
                onChange={(e) => update(i, { priceARS: e.target.value === '' ? '' : Number(e.target.value) })}
              />
            </div>
            <div>
              <label className={lbl}>
                Precio tachado <span className="font-normal text-zinc-500">(opcional)</span>
              </label>
              <input
                type="number"
                inputMode="numeric"
                className={field}
                value={v.priceListARS ?? ''}
                placeholder="dejar vacío"
                onChange={(e) =>
                  update(i, { priceListARS: e.target.value === '' ? null : Number(e.target.value) })
                }
              />
            </div>
            <div>
              <label className={lbl}>Stock</label>
              <input
                type="number"
                inputMode="numeric"
                className={field}
                value={v.stock}
                placeholder="0"
                onChange={(e) => update(i, { stock: e.target.value === '' ? '' : Number(e.target.value) })}
              />
            </div>
          </div>

          <label className="mt-3 flex w-fit items-center gap-2.5 text-base text-zinc-300">
            <input
              type="checkbox"
              checked={v.available}
              onChange={(e) => update(i, { available: e.target.checked })}
              className="h-5 w-5 accent-blue-600"
            />
            Disponible para la venta
          </label>
        </div>
      ))}

      <button
        type="button"
        onClick={add}
        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-zinc-700 py-4 text-base font-bold text-zinc-300 hover:border-blue-500 hover:text-white"
      >
        <Plus className="h-5 w-5" /> Agregar otra medida
      </button>
    </div>
  )
}
