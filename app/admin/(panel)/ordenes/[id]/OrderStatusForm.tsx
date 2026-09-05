'use client'
// Actualizar el estado de envío de un pedido. Botones grandes, guardado claro.
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Check, Save } from 'lucide-react'
import { ORDER_STATUS_ORDER, ORDER_STATUS_META } from '../_status'

export default function OrderStatusForm({
  orderId,
  initialStatus,
  initialTracking,
  initialCarrier,
}: {
  orderId: string
  initialStatus: string
  initialTracking: string
  initialCarrier: string
}) {
  const router = useRouter()
  const [status, setStatus] = useState(initialStatus)
  const [tracking, setTracking] = useState(initialTracking)
  const [carrier, setCarrier] = useState(initialCarrier)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  async function save() {
    setSaving(true)
    setSaved(false)
    setError('')
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, trackingNumber: tracking, carrier }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        setError(d.error || 'No se pudo guardar')
      } else {
        setSaved(true)
        router.refresh()
        setTimeout(() => setSaved(false), 3000)
      }
    } catch {
      setError('Error de conexión')
    } finally {
      setSaving(false)
    }
  }

  const input = 'w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-base text-white outline-none focus:border-blue-500'

  return (
    <div>
      <p className="mb-2 text-base font-semibold text-zinc-200">Estado del envío</p>
      <div className="flex flex-wrap gap-2">
        {ORDER_STATUS_ORDER.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatus(s)}
            className={`rounded-xl px-4 py-2.5 text-base font-bold transition-colors ${
              status === s ? 'bg-blue-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
            }`}
          >
            {ORDER_STATUS_META[s].label}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-base font-semibold text-zinc-200">
            Transporte <span className="font-normal text-zinc-500">(opcional)</span>
          </label>
          <input className={input} value={carrier} placeholder="Ej: Andreani" onChange={(e) => setCarrier(e.target.value)} />
        </div>
        <div>
          <label className="mb-1.5 block text-base font-semibold text-zinc-200">
            N° de seguimiento <span className="font-normal text-zinc-500">(opcional)</span>
          </label>
          <input className={input} value={tracking} placeholder="Código de rastreo" onChange={(e) => setTracking(e.target.value)} />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          onClick={save}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-base font-bold text-white hover:bg-blue-500 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : saved ? <Check className="h-5 w-5" /> : <Save className="h-5 w-5" />}
          {saving ? 'Guardando…' : 'Guardar estado'}
        </button>
        {error && <span className="text-sm font-semibold text-red-400">{error}</span>}
        {saved && <span className="text-sm font-semibold text-emerald-400">Guardado ✓</span>}
      </div>
    </div>
  )
}
