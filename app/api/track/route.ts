// app/api/track/route.ts — Ingesta de eventos de comportamiento (panel propio).
// Recibe lotes desde components/analytics/BehaviorTracker.tsx (sendBeacon) y los
// guarda en Neon. Deriva device/isBot del User-Agent (server, confiable); source
// lo manda el cliente (referrer externo capturado al inicio de sesión). SIN PII.
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const runtime = 'nodejs'

const TYPES = new Set([
  'pageview',
  'click',
  'whatsapp',
  'checkout',
  'engage',
  'scroll',
  'rage',
])

const clamp = (s: unknown, max: number): string | null =>
  typeof s === 'string' && s.length > 0 ? s.slice(0, max) : null

function deriveDevice(ua: string): 'mobile' | 'desktop' {
  return /Mobi|Android|iPhone|iPad|iPod|Windows Phone/i.test(ua) ? 'mobile' : 'desktop'
}

function isBotUA(ua: string): boolean {
  if (!ua) return true
  return /bot|crawler|spider|crawl|slurp|headless|lighthouse|pagespeed|gtmetrix|preview|facebookexternalhit|bingpreview|whatsapp|telegrambot|embedly|monitor|uptime|python-requests|axios|curl|wget/i.test(
    ua
  )
}

export async function POST(req: NextRequest) {
  try {
    const ua = req.headers.get('user-agent') || ''
    const device = deriveDevice(ua)
    const isBot = isBotUA(ua)

    const body = await req.json().catch(() => null)
    const rawEvents: unknown[] = Array.isArray(body?.events)
      ? body.events
      : body
        ? [body]
        : []
    if (rawEvents.length === 0) return new NextResponse(null, { status: 204 })

    const now = Date.now()
    const rows = rawEvents
      .slice(0, 50)
      .map((e: any) => {
        const type = typeof e?.type === 'string' && TYPES.has(e.type) ? e.type : null
        const sessionId = clamp(e?.sid, 40)
        const visitorId = clamp(e?.vid, 40)
        const path = clamp(e?.path, 300) ?? '/'
        if (!type || !sessionId || !visitorId) return null
        const scrollPct =
          typeof e?.scrollPct === 'number' && e.scrollPct >= 0 && e.scrollPct <= 100
            ? Math.round(e.scrollPct)
            : null
        return {
          type,
          path,
          label: clamp(e?.label, 120),
          sessionId,
          visitorId,
          device,
          source: clamp(e?.src, 80),
          scrollPct,
          isBot,
        }
      })
      .filter((r): r is NonNullable<typeof r> => r !== null)

    if (rows.length > 0) {
      await prisma.trackEvent.createMany({ data: rows })
    }
    // Evita que el navegador reintente/loguee; sendBeacon no lee la respuesta.
    void now
    return new NextResponse(null, { status: 204 })
  } catch {
    // Nunca romper el sitio por analítica.
    return new NextResponse(null, { status: 204 })
  }
}
