'use client'
// app/admin/(panel)/error.tsx — Pantalla de error amable del panel (senior-friendly).
import { useEffect } from 'react'
import { AlertTriangle, RotateCw } from 'lucide-react'

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[admin]', error)
  }, [error])

  return (
    <div className="mx-auto max-w-lg py-10 text-center">
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
        <AlertTriangle className="h-8 w-8" />
      </div>
      <h1 className="text-2xl font-black">Algo no cargó bien</h1>
      <p className="mt-2 text-base text-zinc-400">
        No pudimos mostrar esta pantalla. No te preocupes, no se rompió nada. Probá de nuevo.
      </p>
      <button
        onClick={reset}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-base font-bold text-white hover:bg-blue-500"
      >
        <RotateCw className="h-5 w-5" /> Reintentar
      </button>
    </div>
  )
}
