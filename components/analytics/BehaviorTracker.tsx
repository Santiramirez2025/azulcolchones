// components/analytics/BehaviorTracker.tsx — Tracker propio de comportamiento.
// Liviano (sendBeacon, cola con flush), sin PII. Captura pageview, conversiones
// (WhatsApp + checkout), engagement, scroll depth, clicks de botones y rage
// clicks mediante un ÚNICO listener delegado (no hay que instrumentar cada
// componente). Alimenta el panel /panel/[token]. NO corre en localhost.
'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

type Ev = {
  type: string
  path: string
  label?: string
  scrollPct?: number
}

// ── storage seguro (Safari privado tira en localStorage) ─────────────────────
function safeGet(store: Storage | null, k: string): string | null {
  try {
    return store?.getItem(k) ?? null
  } catch {
    return null
  }
}
function safeSet(store: Storage | null, k: string, v: string) {
  try {
    store?.setItem(k, v)
  } catch {
    /* noop */
  }
}
function uid(): string {
  try {
    if (crypto?.randomUUID) return crypto.randomUUID()
  } catch {
    /* noop */
  }
  return `${Date.now().toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}`
}

const SESSION_MS = 30 * 60 * 1000

function classifySource(ref: string): string {
  if (!ref) return 'directo/orgánico'
  try {
    const h = new URL(ref).hostname.replace(/^www\./, '')
    if (h.includes('instagram')) return 'instagram'
    if (h.includes('facebook') || h.startsWith('fb') || h.includes('.fb.')) return 'facebook'
    if (h.includes('google')) return 'google'
    if (h.includes('tiktok')) return 'tiktok'
    if (h.includes('bing')) return 'bing'
    if (h.includes('threads')) return 'threads'
    if (h === 't.co' || h.includes('twitter') || h === 'x.com') return 'twitter'
    if (h.endsWith('azulcolchones.com')) return 'directo/orgánico'
    return h
  } catch {
    return 'directo/orgánico'
  }
}

export default function BehaviorTracker() {
  const pathname = usePathname()

  useEffect(() => {
    if (typeof window === 'undefined') return
    const host = window.location.hostname
    if (host === 'localhost' || host === '127.0.0.1') return
    // No trackear páginas internas (panel/admin) para no ensuciar los datos.
    if (pathname.startsWith('/panel') || pathname.startsWith('/admin')) return

    const ls = window.localStorage
    const ss = window.sessionStorage

    // Identidad
    let vid = safeGet(ls, 'az_vid')
    if (!vid) {
      vid = uid()
      safeSet(ls, 'az_vid', vid)
    }
    const now = Date.now()
    let sid = safeGet(ss, 'az_sid')
    const lastTs = Number(safeGet(ss, 'az_sid_ts') || 0)
    if (!sid || now - lastTs > SESSION_MS) {
      sid = uid()
      safeSet(ss, 'az_sid', sid)
    }
    safeSet(ss, 'az_sid_ts', String(now))

    let src = safeGet(ss, 'az_src')
    if (!src) {
      src = classifySource(document.referrer || '')
      safeSet(ss, 'az_src', src)
    }

    // ── cola + flush ───────────────────────────────────────────────────────
    let queue: Ev[] = []
    const send = (evs: Ev[]) => {
      if (evs.length === 0) return
      const payload = JSON.stringify({
        events: evs.map((e) => ({ ...e, sid, vid, src })),
      })
      try {
        if (navigator.sendBeacon) {
          navigator.sendBeacon('/api/track', new Blob([payload], { type: 'application/json' }))
          return
        }
      } catch {
        /* cae al fetch */
      }
      fetch('/api/track', {
        method: 'POST',
        body: payload,
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
      }).catch(() => {})
    }
    const flush = () => {
      if (queue.length === 0) return
      const batch = queue
      queue = []
      send(batch)
    }
    const enqueue = (e: Ev, immediate = false) => {
      queue.push(e)
      if (immediate) flush()
    }

    const path = () => window.location.pathname

    // ── pageview + conversión checkout ─────────────────────────────────────
    enqueue({ type: 'pageview', path: pathname })
    if (pathname === '/checkout/exito') {
      enqueue({ type: 'checkout', path: pathname }, true)
    }

    // ── engagement (una vez por sesión) ────────────────────────────────────
    const markEngaged = () => {
      if (safeGet(ss, 'az_eng') === '1') return
      safeSet(ss, 'az_eng', '1')
      enqueue({ type: 'engage', path: path() })
    }
    const engageTimer = window.setTimeout(markEngaged, 8000)

    // ── scroll depth (hitos por pageview) ──────────────────────────────────
    const milestones = [25, 50, 75, 100]
    const hit = new Set<number>()
    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        ticking = false
        const doc = document.documentElement
        const total = doc.scrollHeight - window.innerHeight
        const pct = total <= 0 ? 100 : ((window.scrollY || doc.scrollTop) / total) * 100
        for (const m of milestones) {
          if (pct >= m && !hit.has(m)) {
            hit.add(m)
            enqueue({ type: 'scroll', path: path(), scrollPct: m })
            if (m >= 50) markEngaged()
          }
        }
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    // ── listener delegado: WhatsApp / clicks / rage ────────────────────────
    const labelOf = (el: Element | null): string => {
      if (!el) return ''
      const dt = el.getAttribute('data-track')
      if (dt) return dt.slice(0, 60)
      const al = el.getAttribute('aria-label')
      if (al) return al.slice(0, 60)
      const txt = (el.textContent || '').replace(/\s+/g, ' ').trim()
      if (txt) return txt.slice(0, 40)
      return el.tagName.toLowerCase()
    }
    let clickTimes: number[] = []
    const onClick = (e: MouseEvent) => {
      markEngaged()
      const target = e.target as HTMLElement | null
      if (!target || !target.closest) return

      // WhatsApp = conversión (flush inmediato: navega fuera)
      const a = target.closest('a') as HTMLAnchorElement | null
      const href = a?.getAttribute('href') || ''
      if (/wa\.me|whatsapp/i.test(href)) {
        enqueue({ type: 'whatsapp', path: path(), label: labelOf(a) || 'WhatsApp' }, true)
        return
      }

      // Click de botón/link con etiqueta
      const btn = target.closest('button, a, [role="button"]')
      if (btn) enqueue({ type: 'click', path: path(), label: labelOf(btn) })

      // Rage: ≥3 clicks en <700ms
      const t = Date.now()
      clickTimes = clickTimes.filter((x) => t - x < 700)
      clickTimes.push(t)
      if (clickTimes.length >= 3) {
        clickTimes = []
        enqueue({ type: 'rage', path: path() })
      }
    }
    document.addEventListener('click', onClick, true)

    // ── flush periódico + al salir ─────────────────────────────────────────
    const interval = window.setInterval(flush, 3000)
    const onHide = () => flush()
    window.addEventListener('pagehide', onHide)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flush()
    })

    return () => {
      flush()
      window.clearTimeout(engageTimer)
      window.clearInterval(interval)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('pagehide', onHide)
    }
  }, [pathname])

  return null
}
