// lib/analytics/panel.ts — Agregaciones del panel de comportamiento (Neon).
// Todo filtra bots. Buckets de día y horas en zona horaria de Argentina.
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'

export type Range = 'hoy' | '7d' | '30d'
const TZ = 'America/Argentina/Buenos_Aires'

export function normalizeRange(r?: string): Range {
  return r === 'hoy' || r === '30d' ? r : '7d'
}

function sinceFor(range: Range): Date {
  const AR = -3 * 60 * 60 * 1000 // UTC-3, sin DST
  if (range === 'hoy') {
    const ar = new Date(Date.now() + AR)
    ar.setUTCHours(0, 0, 0, 0)
    return new Date(ar.getTime() - AR)
  }
  const days = range === '30d' ? 30 : 7
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000)
}

export type PanelData = Awaited<ReturnType<typeof getPanelData>>

export async function getPanelData(range: Range) {
  const since = sinceFor(range)
  const base = Prisma.sql`FROM "TrackEvent" WHERE "isBot" = false AND "createdAt" >= ${since}`

  const [kpisRows, byDay, devices, sources, scroll, buttons, pages, live] =
    await Promise.all([
      prisma.$queryRaw<any[]>(Prisma.sql`
        SELECT
          COUNT(DISTINCT "visitorId")::int AS visitors,
          COUNT(DISTINCT "sessionId")::int AS sessions,
          COUNT(*) FILTER (WHERE type='whatsapp')::int AS whatsapp,
          COUNT(*) FILTER (WHERE type='checkout')::int AS checkout,
          COUNT(DISTINCT "sessionId") FILTER (WHERE type='engage')::int AS engaged,
          COUNT(*) FILTER (WHERE type='rage')::int AS rage
        ${base}
      `),
      prisma.$queryRaw<any[]>(Prisma.sql`
        SELECT to_char(date_trunc('day', "createdAt" AT TIME ZONE ${TZ}), 'YYYY-MM-DD') AS day,
          COUNT(DISTINCT "sessionId") FILTER (WHERE type='pageview')::int AS visits,
          COUNT(*) FILTER (WHERE type='whatsapp')::int AS wa
        ${base}
        GROUP BY 1 ORDER BY 1
      `),
      prisma.$queryRaw<any[]>(Prisma.sql`
        SELECT COALESCE(device,'?') AS name, COUNT(DISTINCT "sessionId")::int AS n
        ${base} GROUP BY device ORDER BY n DESC
      `),
      prisma.$queryRaw<any[]>(Prisma.sql`
        SELECT COALESCE(source,'?') AS name, COUNT(DISTINCT "sessionId")::int AS n
        ${base} GROUP BY source ORDER BY n DESC LIMIT 8
      `),
      prisma.$queryRaw<any[]>(Prisma.sql`
        SELECT "scrollPct" AS pct, COUNT(DISTINCT "sessionId")::int AS n
        ${base} AND type='scroll' AND "scrollPct" IS NOT NULL
        GROUP BY "scrollPct" ORDER BY "scrollPct"
      `),
      prisma.$queryRaw<any[]>(Prisma.sql`
        SELECT label AS name, COUNT(*)::int AS n
        ${base} AND type IN ('click','whatsapp') AND label IS NOT NULL AND label <> ''
        GROUP BY label ORDER BY n DESC LIMIT 10
      `),
      prisma.$queryRaw<any[]>(Prisma.sql`
        SELECT path AS name, COUNT(*)::int AS n
        ${base} AND type='pageview'
        GROUP BY path ORDER BY n DESC LIMIT 8
      `),
      prisma.$queryRaw<any[]>(Prisma.sql`
        SELECT type, path, COALESCE(device,'?') AS device,
          to_char("createdAt" AT TIME ZONE ${TZ}, 'HH24:MI:SS') AS t
        FROM "TrackEvent" WHERE "isBot" = false
        ORDER BY "createdAt" DESC LIMIT 30
      `),
    ])

  const k = kpisRows[0] || {}
  const sessions = Number(k.sessions || 0)
  const whatsapp = Number(k.whatsapp || 0)
  const engaged = Number(k.engaged || 0)

  return {
    range,
    kpis: {
      visitors: Number(k.visitors || 0),
      sessions,
      whatsapp,
      checkout: Number(k.checkout || 0),
      engaged,
      rage: Number(k.rage || 0),
      convRate: sessions > 0 ? (whatsapp / sessions) * 100 : 0,
      engagedRate: sessions > 0 ? (engaged / sessions) * 100 : 0,
    },
    byDay: byDay.map((d) => ({ day: d.day as string, visits: Number(d.visits), wa: Number(d.wa) })),
    devices: devices.map((d) => ({ name: d.name as string, n: Number(d.n) })),
    sources: sources.map((s) => ({ name: s.name as string, n: Number(s.n) })),
    scroll: scroll.map((s) => ({ pct: Number(s.pct), n: Number(s.n) })),
    buttons: buttons.map((b) => ({ name: b.name as string, n: Number(b.n) })),
    pages: pages.map((p) => ({ name: p.name as string, n: Number(p.n) })),
    live: live.map((e) => ({
      type: e.type as string,
      path: e.path as string,
      device: e.device as string,
      t: e.t as string,
    })),
  }
}
