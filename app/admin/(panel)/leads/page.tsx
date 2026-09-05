// app/admin/(panel)/leads/page.tsx — Consultas (leads): WhatsApp + marcar contactado.
import Link from 'next/link'
import { Search } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import LeadCard, { LeadDTO } from './LeadCard'
import type { Prisma } from '@prisma/client'

export const dynamic = 'force-dynamic'

function fmtDate(d: Date) {
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}

function waLink(phone: string | null): string | null {
  if (!phone) return null
  const clean = phone.replace(/[^0-9]/g, '')
  if (!clean) return null
  const withCc = clean.startsWith('54') ? clean : `54${clean}`
  const msg = encodeURIComponent('Hola! Te escribo de Azul Colchones por tu consulta. ¿Cómo estás?')
  return `https://wa.me/${withCc}?text=${msg}`
}

function reco(rec: unknown): string {
  if (!rec || typeof rec !== 'object') return '—'
  const r = rec as Record<string, unknown>
  const modelo = r.modelo ?? r.model
  const medida = r.medida ?? r.medidaDisplay ?? r.size
  if (modelo || medida) return [modelo, medida].filter(Boolean).join(' · ')
  try {
    return JSON.stringify(rec).slice(0, 60)
  } catch {
    return '—'
  }
}

type Estado = 'todas' | 'pendientes' | 'contactadas'

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string; q?: string }>
}) {
  const sp = await searchParams
  const estado: Estado =
    sp.estado === 'pendientes' || sp.estado === 'contactadas' ? sp.estado : 'todas'
  const q = (sp.q ?? '').trim()

  const where: Prisma.LeadWhereInput = {}
  if (estado === 'pendientes') where.contactedAt = null
  if (estado === 'contactadas') where.contactedAt = { not: null }
  if (q) {
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { phone: { contains: q } },
      { email: { contains: q, mode: 'insensitive' } },
    ]
  }

  let leads
  let pendingCount = 0
  try {
    ;[leads, pendingCount] = await Promise.all([
      prisma.lead.findMany({ where, orderBy: { createdAt: 'desc' }, take: 200 }),
      prisma.lead.count({ where: { contactedAt: null } }),
    ])
  } catch {
    return <p className="text-lg text-zinc-400">No se pudieron cargar las consultas. Reintentá.</p>
  }

  const dtos: LeadDTO[] = leads.map((l) => ({
    id: l.id,
    name: l.name ?? '',
    phone: l.phone ?? '',
    reco: reco(l.recommendation),
    date: fmtDate(l.createdAt),
    source: l.source,
    wa: waLink(l.phone),
    contacted: l.contactedAt != null,
  }))

  const tabs: { key: Estado; label: string }[] = [
    { key: 'todas', label: 'Todas' },
    { key: 'pendientes', label: 'Sin contactar' },
    { key: 'contactadas', label: 'Contactadas' },
  ]
  const qs = (e: Estado) => `/admin/leads?estado=${e}${q ? `&q=${encodeURIComponent(q)}` : ''}`

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-3xl font-black">Consultas</h1>
      <p className="mt-1 text-base text-zinc-400">
        Personas que dejaron sus datos.{' '}
        {pendingCount > 0 ? (
          <span className="font-bold text-amber-400">{pendingCount} sin contactar.</span>
        ) : (
          <span className="text-emerald-400">Todas contactadas 👌</span>
        )}
      </p>

      {/* Filtros + búsqueda */}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="flex gap-1.5 rounded-xl bg-zinc-900 p-1">
          {tabs.map((t) => (
            <Link
              key={t.key}
              href={qs(t.key)}
              className={`rounded-lg px-4 py-2 text-sm font-bold ${
                estado === t.key ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {t.label}
            </Link>
          ))}
        </div>
        <form action="/admin/leads" method="get" className="flex flex-1 items-center gap-2">
          <input type="hidden" name="estado" value={estado} />
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-500" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Buscar por nombre o teléfono…"
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 py-2.5 pl-11 pr-3 text-base text-white outline-none focus:border-blue-500"
            />
          </div>
        </form>
      </div>

      <div className="mt-5 space-y-3">
        {dtos.length === 0 ? (
          <p className="rounded-2xl border border-zinc-800 bg-zinc-900/40 px-4 py-10 text-center text-base text-zinc-500">
            {q ? 'No hay consultas que coincidan con la búsqueda.' : 'Todavía no hay consultas.'}
          </p>
        ) : (
          dtos.map((l) => <LeadCard key={l.id} lead={l} />)
        )}
      </div>
    </div>
  )
}
