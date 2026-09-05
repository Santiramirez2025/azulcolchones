// components/ds/Container.tsx — Ancho de contenido consistente + padding lateral.
import type { ReactNode } from 'react'
import { cn } from './cn'

export function Container({
  children,
  className,
  size = 'default',
}: {
  children: ReactNode
  className?: string
  size?: 'default' | 'narrow' | 'wide'
}) {
  const width =
    size === 'narrow' ? 'max-w-3xl' : size === 'wide' ? 'max-w-[1360px]' : 'max-w-content'
  return <div className={cn('mx-auto w-full px-5 sm:px-6 lg:px-8', width, className)}>{children}</div>
}
