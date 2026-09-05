// components/ds/Input.tsx — Campo de formulario accesible.
// Label visible (no placeholder-only), target ≥48px, error con aria.
import type { InputHTMLAttributes, ReactNode } from 'react'
import { cn } from './cn'

export function Input({
  id,
  label,
  hint,
  error,
  className,
  leftIcon,
  ...rest
}: {
  label: string
  hint?: string
  error?: string
  leftIcon?: ReactNode
} & InputHTMLAttributes<HTMLInputElement>) {
  const inputId = id ?? rest.name ?? label.toLowerCase().replace(/\s+/g, '-')
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
  return (
    <div className={cn('w-full', className)}>
      <label htmlFor={inputId} className="block text-sm font-semibold text-ink mb-1.5">
        {label}
      </label>
      <div className="relative">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-subtle">
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'w-full h-12 rounded-xl border bg-white text-ink placeholder:text-ink-subtle',
            'px-4 text-base transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-brand focus:border-brand',
            Boolean(leftIcon) && 'pl-11',
            error ? 'border-red-400' : 'border-line',
          )}
          {...rest}
        />
      </div>
      {error ? (
        <p id={`${inputId}-error`} className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="mt-1.5 text-sm text-ink-subtle">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
