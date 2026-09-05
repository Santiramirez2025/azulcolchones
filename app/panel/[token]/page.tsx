// app/panel/[token]/page.tsx — Panel de comportamiento (link secreto).
// Acceso: /panel/<PANEL_SECRET>. Sin login; el token va en la URL. noindex.
// Se dibuja como overlay fijo full-screen para tapar el chrome del sitio.
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { getPanelData, normalizeRange } from '@/lib/analytics/panel'
import PanelControls from './PanelControls'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { robots: { index: false, follow: false } }

const RANGE_LABEL: Record<string, string> = {
  hoy: 'hoy',
  '7d': 'últimos 7 días',
  '30d': 'últimos 30 días',
}

const EV_LABEL: Record<string, string> = {
  pageview: 'visita',
  click: 'click',
  whatsapp: 'whatsapp',
  checkout: 'compra',
  engage: 'enganche',
  scroll: 'scroll',
  rage: 'rage',
}

// ── helpers de UI ────────────────────────────────────────────────────────────
function Card({ title, children, className = '' }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-zinc-800/70 bg-zinc-900/40 p-5 ${className}`}>
      {title && <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">{title}</h2>}
      {children}
    </div>
  )
}

function Kpi({ value, label, sub, tone }: { value: string; label: string; sub?: string; tone?: 'green' | 'red' }) {
  const color = tone === 'green' ? 'text-emerald-400' : tone === 'red' ? 'text-red-400' : 'text-white'
  return (
    <div className="rounded-xl border border-zinc-800/70 bg-zinc-900/40 p-4">
      <div className={`text-3xl font-bold leading-none ${color}`}>{value}</div>
      <div className="mt-2 text-[13px] leading-tight text-zinc-400">{label}</div>
      {sub && <div className="mt-0.5 text-[11px] text-zinc-600">{sub}</div>}
    </div>
  )
}

function Bar({ name, value, max, mono }: { name: string; value: number; max: number; mono?: boolean }) {
  const pct = max > 0 ? Math.max(3, (value / max) * 100) : 0
  return (
    <div className="mb-3 last:mb-0">
      <div className="mb-1 flex items-center justify-between gap-3">
        <span className={`truncate text-sm text-zinc-300 ${mono ? 'font-mono text-[13px]' : ''}`}>{name}</span>
        <span className="shrink-0 text-sm font-semibold text-zinc-400">{value}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800">
        <div className="h-full rounded-full bg-emerald-500/80" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

function FunnelRow({ label, value, pct }: { label: string; value: number; pct: number }) {
  return (
    <div className="relative mb-2 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900/60 last:mb-0">
      <div className="absolute inset-y-0 left-0 bg-emerald-500/25" style={{ width: `${Math.max(4, pct)}%` }} />
      <div className="relative flex items-center justify-between px-4 py-3">
        <span className="text-sm text-zinc-200">{label}</span>
        <span className="text-sm">
          <span className="font-bold text-white">{value}</span>{' '}
          <span className="text-zinc-500">{pct.toFixed(1)}%</span>
        </span>
      </div>
    </div>
  )
}

export default async function PanelPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>
  searchParams: Promise<{ r?: string }>
}) {
  const { token } = await params
  if (!process.env.PANEL_SECRET || token !== process.env.PANEL_SECRET) notFound()

  const range = normalizeRange((await searchParams).r)
  const d = await getPanelData(range)
  const k = d.kpis

  const dayMax = Math.max(1, ...d.byDay.map((x) => x.visits))
  const devMax = Math.max(1, ...d.devices.map((x) => x.n))
  const srcMax = Math.max(1, ...d.sources.map((x) => x.n))
  const scrMax = Math.max(1, ...d.scroll.map((x) => x.n))
  const btnMax = Math.max(1, ...d.buttons.map((x) => x.n))
  const pgMax = Math.max(1, ...d.pages.map((x) => x.n))

  const engaged = k.engaged
  const fmtPct = (n: number, tot: number) => (tot > 0 ? (n / tot) * 100 : 0)

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#0a0a0a] text-zinc-100">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px] shadow-emerald-500/60" />
            <div>
              <h1 className="text-lg font-bold text-white">Panel de comportamiento</h1>
              <p className="text-xs text-zinc-500">Azul Colchones · {RANGE_LABEL[range]}</p>
            </div>
          </div>
          <PanelControls range={range} />
        </div>

        {/* KPIs */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Kpi value={String(k.visitors)} label="Visitantes únicos" />
          <Kpi value={String(k.sessions)} label="Sesiones" />
          <Kpi value={String(k.whatsapp)} label="Contactos WhatsApp" sub="conversión" tone="green" />
          <Kpi value={String(k.checkout)} label="Compras MP" sub="checkout éxito" tone="green" />
          <Kpi value={`${k.convRate.toFixed(1)}%`} label="Tasa de conversión" sub={`${k.whatsapp}/${k.sessions} sesiones`} tone="green" />
          <Kpi value={String(k.rage)} label="Rage clicks ⚠" sub="frustración / bug UX" tone={k.rage > 0 ? 'red' : undefined} />
        </div>

        {/* Visitas por día + Embudo */}
        <div className="mb-6 grid gap-4 lg:grid-cols-2">
          <Card title="Visitas por día">
            {d.byDay.length === 0 ? (
              <Empty />
            ) : (
              <>
                <div className="flex h-40 items-end gap-1.5">
                  {d.byDay.map((x) => (
                    <div key={x.day} className="group flex flex-1 flex-col items-center justify-end gap-1">
                      <div className="w-full rounded-t bg-emerald-500/80" style={{ height: `${(x.visits / dayMax) * 100}%` }} title={`${x.visits} visitas · ${x.wa} WhatsApp`} />
                      {x.wa > 0 && <div className="h-1 w-full rounded-t bg-emerald-300" style={{ height: `${(x.wa / dayMax) * 100}%` }} />}
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex items-center gap-4 text-[11px] text-zinc-500">
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-emerald-500/80" /> Visitas</span>
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-emerald-300" /> WhatsApp</span>
                </div>
              </>
            )}
          </Card>

          <Card title="Embudo">
            <FunnelRow label="Visitaron" value={k.sessions} pct={100} />
            <FunnelRow label="Se engancharon" value={engaged} pct={fmtPct(engaged, k.sessions)} />
            <FunnelRow label="Contactaron por WhatsApp" value={k.whatsapp} pct={fmtPct(k.whatsapp, k.sessions)} />
            <FunnelRow label="Compraron (checkout MP)" value={k.checkout} pct={fmtPct(k.checkout, k.sessions)} />
          </Card>
        </div>

        {/* Dispositivo / Fuente / Scroll */}
        <div className="mb-6 grid gap-4 md:grid-cols-3">
          <Card title="Dispositivo">
            {d.devices.length === 0 ? <Empty /> : d.devices.map((x) => <Bar key={x.name} name={x.name} value={x.n} max={devMax} />)}
          </Card>
          <Card title="Fuente de tráfico">
            {d.sources.length === 0 ? <Empty /> : d.sources.map((x) => <Bar key={x.name} name={x.name} value={x.n} max={srcMax} />)}
          </Card>
          <Card title="Hasta dónde leen">
            {d.scroll.length === 0 ? <Empty /> : d.scroll.map((x) => <Bar key={x.pct} name={`${x.pct}%`} value={x.n} max={scrMax} />)}
          </Card>
        </div>

        {/* Botones / Páginas */}
        <div className="mb-6 grid gap-4 lg:grid-cols-2">
          <Card title="Botones más tocados">
            {d.buttons.length === 0 ? <Empty /> : d.buttons.map((x) => <Bar key={x.name} name={x.name} value={x.n} max={btnMax} />)}
          </Card>
          <Card title="Páginas más vistas">
            {d.pages.length === 0 ? <Empty /> : d.pages.map((x) => <Bar key={x.name} name={x.name} value={x.n} max={pgMax} mono />)}
          </Card>
        </div>

        {/* Actividad en vivo */}
        <Card title={`Actividad en vivo (${d.live.length})`}>
          {d.live.length === 0 ? (
            <Empty />
          ) : (
            <div className="space-y-1">
              {d.live.map((e, i) => (
                <div key={i} className="flex items-center justify-between gap-3 border-b border-zinc-800/50 py-1.5 text-sm last:border-0">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0 rounded border border-zinc-700 px-1.5 py-0.5 text-[10px] uppercase text-zinc-400">
                      {EV_LABEL[e.type] || e.type}
                    </span>
                    <span className="truncate font-mono text-[13px] text-zinc-400">{e.path}</span>
                    <span className="shrink-0 text-zinc-600">· {e.device}</span>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-zinc-600">{e.t}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <p className="mt-6 text-center text-xs text-zinc-600">
          Datos propios (Neon) · se actualiza cada 30s · conversión = contacto WhatsApp + checkout MP
        </p>
      </div>
    </div>
  )
}

function Empty() {
  return <p className="py-6 text-center text-sm text-zinc-600">Sin datos todavía en este período.</p>
}
