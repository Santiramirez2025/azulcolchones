'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import type { Range } from '@/lib/analytics/panel'

const OPTS: { key: Range; label: string }[] = [
  { key: 'hoy', label: 'Hoy' },
  { key: '7d', label: '7 días' },
  { key: '30d', label: '30 días' },
]

export default function PanelControls({ range }: { range: Range }) {
  const router = useRouter()
  const pathname = usePathname()
  const [ago, setAgo] = useState(0)

  const go = (r: Range) => router.replace(`${pathname}?r=${r}`)
  const refresh = () => {
    setAgo(0)
    router.refresh()
  }

  // Auto-refresh cada 30s + contador "hace Xs".
  useEffect(() => {
    const tick = setInterval(() => setAgo((a) => a + 1), 1000)
    return () => clearInterval(tick)
  }, [])
  useEffect(() => {
    if (ago >= 30) refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ago])

  return (
    <div className="flex items-center gap-2">
      <span className="mr-1 hidden text-xs text-zinc-500 sm:inline">hace {ago}s</span>
      <div className="flex overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900/60">
        {OPTS.map((o) => (
          <button
            key={o.key}
            onClick={() => go(o.key)}
            className={`px-3 py-1.5 text-sm font-medium transition-colors ${
              range === o.key
                ? 'bg-emerald-500/90 text-black'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
      <button
        onClick={refresh}
        aria-label="Actualizar"
        className="rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-1.5 text-sm text-zinc-400 transition-colors hover:text-white"
      >
        ↻
      </button>
    </div>
  )
}
