// components/ds/Price.tsx — Precio protagonista del sistema.
// IMPORTANTE (no romper precios): recibe SIEMPRE centavos crudos de la DB y
// convierte con los helpers existentes:
//   - centavosToARS(centavos) → pesos  (la conversión ÷100 load-bearing del sitio)
//   - formatARS(pesos)         → "$620.535"  (determinista, evita React #418)
// No usa Intl ni hardcodea valores.
import { centavosToARS, formatARS, calculateDiscount } from '@/lib/utils/currency'
import { TEXTO_CUOTAS } from '@/lib/utils/pricing'
import { cn } from './cn'

type Size = 'sm' | 'md' | 'lg' | 'xl'

const SIZE: Record<Size, string> = {
  sm: 'text-lg',
  md: 'text-2xl',
  lg: 'text-3xl sm:text-4xl',
  xl: 'text-4xl sm:text-5xl',
}

export function Price({
  cents,
  originalCents,
  pesos: pesosProp,
  originalPesos,
  size = 'lg',
  from = false,
  installments = false,
  className,
}: {
  // Pasá centavos crudos de la DB (cents) O pesos ya convertidos (pesos) — no ambos.
  cents?: number
  originalCents?: number | null
  pesos?: number
  originalPesos?: number | null
  size?: Size
  from?: boolean
  installments?: boolean
  className?: string
}) {
  const pesos = pesosProp ?? centavosToARS(cents ?? 0)
  const originalPesosValue =
    originalPesos ?? (typeof originalCents === 'number' ? centavosToARS(originalCents) : null)
  const hasOriginal = typeof originalPesosValue === 'number' && originalPesosValue > pesos
  const discount = hasOriginal ? calculateDiscount(originalPesosValue!, pesos) : 0

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      {hasOriginal && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-ink-subtle line-through">
            {formatARS(originalPesosValue!)}
          </span>
          {discount > 0 && (
            <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-bold text-red-700">
              −{discount}%
            </span>
          )}
        </div>
      )}
      <div className="flex items-baseline gap-1.5">
        {from && <span className="text-sm font-medium text-ink-subtle">Desde</span>}
        <span className={cn('font-bold tracking-tight text-ink tabular-nums', SIZE[size])}>
          {formatARS(pesos)}
        </span>
      </div>
      {installments && <span className="text-sm text-ink-muted">{TEXTO_CUOTAS}</span>}
    </div>
  )
}
