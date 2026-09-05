'use client'
// Tarjeta de una consulta (lead). WhatsApp directo + marcar como contactado.
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { MessageCircle, Check, Loader2, Circle } from 'lucide-react'

export interface LeadDTO {
  id: string
  name: string
  phone: string
  reco: string
  date: string
  source: string
  wa: string | null
  contacted: boolean
}

export default function LeadCard({ lead }: { lead: LeadDTO }) {
  const router = useRouter()
  const [contacted, setContacted] = useState(lead.contacted)
  const [saving, setSaving] = useState(false)

  async function toggle() {
    const next = !contacted
    setSaving(true)
    setContacted(next) // optimista
    try {
      const res = await fetch(`/api/admin/leads/${lead.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contacted: next }),
      })
      if (!res.ok) {
        setContacted(!next) // revertir
      } else {
        router.refresh()
      }
    } catch {
      setContacted(!next)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 ${
        contacted ? 'border-zinc-800 bg-zinc-900/30' : 'border-blue-500/25 bg-zinc-900/60'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-lg font-bold text-white">{lead.name || 'Sin nombre'}</span>
            <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs font-semibold text-zinc-300">
              {lead.source}
            </span>
            {contacted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                <Check className="h-3.5 w-3.5" /> Contactado
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-zinc-500">{lead.date}</p>
          {lead.reco && lead.reco !== '—' && (
            <p className="mt-2 text-sm text-zinc-300">
              <span className="text-zinc-500">Le interesa:</span> {lead.reco}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2.5">
        {lead.wa ? (
          <a
            href={lead.wa}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-base font-bold text-white hover:bg-green-500"
          >
            <MessageCircle className="h-5 w-5" /> WhatsApp {lead.phone && `· ${lead.phone}`}
          </a>
        ) : (
          <span className="inline-flex items-center gap-2 rounded-xl bg-zinc-800 px-4 py-2.5 text-base text-zinc-500">
            Sin teléfono
          </span>
        )}

        <button
          onClick={toggle}
          disabled={saving}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-base font-bold disabled:opacity-60 ${
            contacted
              ? 'border border-zinc-700 text-zinc-300 hover:bg-zinc-800'
              : 'bg-blue-600 text-white hover:bg-blue-500'
          }`}
        >
          {saving ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : contacted ? (
            <Circle className="h-5 w-5" />
          ) : (
            <Check className="h-5 w-5" />
          )}
          {contacted ? 'Marcar sin contactar' : 'Marcar como contactado'}
        </button>
      </div>
    </div>
  )
}
