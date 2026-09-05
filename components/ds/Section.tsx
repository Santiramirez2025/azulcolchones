// components/ds/Section.tsx — Bloque vertical con ritmo consistente y encabezado
// opcional. 'tone' controla el fondo (blanco / gris suave / marca suave).
import type { ReactNode } from 'react'
import { cn } from './cn'
import { Container } from './Container'

type Tone = 'default' | 'soft' | 'brand'

const TONES: Record<Tone, string> = {
  default: 'bg-surface',
  soft: 'bg-surface-soft',
  brand: 'bg-brand-soft',
}

export function Section({
  children,
  className,
  tone = 'default',
  containerSize = 'default',
  title,
  subtitle,
  as: As = 'section',
  id,
}: {
  children: ReactNode
  className?: string
  tone?: Tone
  containerSize?: 'default' | 'narrow' | 'wide'
  title?: ReactNode
  subtitle?: ReactNode
  as?: 'section' | 'div'
  id?: string
}) {
  return (
    <As id={id} className={cn('py-14 sm:py-20', TONES[tone], className)}>
      <Container size={containerSize}>
        {(title || subtitle) && (
          <header className="mb-8 sm:mb-12 max-w-2xl">
            {title && (
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink text-balance">
                {title}
              </h2>
            )}
            {subtitle && <p className="mt-3 text-base sm:text-lg text-ink-muted leading-relaxed">{subtitle}</p>}
          </header>
        )}
        {children}
      </Container>
    </As>
  )
}
