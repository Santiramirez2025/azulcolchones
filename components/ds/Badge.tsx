// components/ds/Badge.tsx — Etiqueta compacta. Tonos con contraste AA.
import type { ReactNode } from 'react'
import { cn } from './cn'

type Tone = 'neutral' | 'brand' | 'sale' | 'new' | 'wa'

const TONES: Record<Tone, string> = {
  neutral: 'bg-surface-softer text-ink-muted',
  brand: 'bg-brand-soft text-brand-ink',
  sale: 'bg-red-50 text-red-700',
  new: 'bg-emerald-50 text-emerald-700',
  wa: 'bg-wa-soft text-wa-strong',
}

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode
  tone?: Tone
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
