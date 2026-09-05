// components/ds/Button.tsx — Botón/enlace único del sistema.
// - Sin "use client": es puro markup, se puede usar en Server Components.
// - Touch targets grandes (md=44px, lg=56px) para todas las edades.
// - Renderiza <button>, <Link> (interno) o <a> (externo, ej. wa.me) según href.
import Link from 'next/link'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from './cn'

type Variant = 'primary' | 'secondary' | 'ghost' | 'wa'
type Size = 'md' | 'lg'

const BASE =
  'inline-flex items-center justify-center gap-2 font-semibold rounded-xl leading-none ' +
  'transition-[background-color,box-shadow,transform] duration-150 ease-out select-none ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-white ' +
  'active:translate-y-px disabled:opacity-50 disabled:pointer-events-none'

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-strong shadow-sm',
  secondary: 'bg-white text-ink border border-line hover:bg-surface-soft',
  ghost: 'bg-transparent text-ink hover:bg-surface-soft',
  wa: 'bg-wa text-white hover:bg-wa-strong shadow-sm',
}

const SIZES: Record<Size, string> = {
  md: 'h-11 px-5 text-[15px]',
  lg: 'h-14 px-7 text-base',
}

interface CommonProps {
  variant?: Variant
  size?: Size
  fullWidth?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  className?: string
  children: ReactNode
}

type AsButton = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps> & { href?: undefined }
type AsLink = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof CommonProps> & { href: string }

export type ButtonProps = AsButton | AsLink

function classes(p: CommonProps) {
  return cn(
    BASE,
    VARIANTS[p.variant ?? 'primary'],
    SIZES[p.size ?? 'lg'],
    p.fullWidth && 'w-full',
    p.className,
  )
}

export function Button(props: ButtonProps) {
  const { variant, size, fullWidth, leftIcon, rightIcon, className, children } = props
  const cls = classes({ variant, size, fullWidth, className, children })
  const inner = (
    <>
      {leftIcon}
      {children}
      {rightIcon}
    </>
  )

  if (props.href !== undefined) {
    const { href, ...rest } = props as AsLink
    const external = /^(https?:)?\/\//.test(href) || href.startsWith('mailto:') || href.startsWith('tel:')
    if (external) {
      return (
        <a
          href={href}
          className={cls}
          {...(/^https?:\/\//.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          {...stripCommon(rest)}
        >
          {inner}
        </a>
      )
    }
    return (
      <Link href={href} className={cls} {...stripCommon(rest)}>
        {inner}
      </Link>
    )
  }

  const { type = 'button', ...rest } = props as AsButton
  return (
    <button type={type} className={cls} {...stripCommon(rest)}>
      {inner}
    </button>
  )
}

// Quita las props propias del componente para no derramarlas al DOM.
function stripCommon<T extends Record<string, unknown>>(rest: T) {
  const { variant, size, fullWidth, leftIcon, rightIcon, className, children, ...dom } = rest as Record<
    string,
    unknown
  >
  void variant
  void size
  void fullWidth
  void leftIcon
  void rightIcon
  void className
  void children
  return dom
}
