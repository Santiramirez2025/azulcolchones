// components/ds/Card.tsx — Superficie elevada del sistema. Opcionalmente
// interactiva (hover sutil que comunica "clickeable", sin efectos decorativos).
import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from './cn'

export function Card({
  children,
  className,
  interactive = false,
  padded = true,
  ...rest
}: {
  children: ReactNode
  className?: string
  interactive?: boolean
  padded?: boolean
} & HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-xl2 bg-surface border border-line shadow-card overflow-hidden',
        padded && 'p-5',
        interactive &&
          'transition-shadow duration-200 hover:shadow-pop focus-within:shadow-pop',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  )
}
