'use client'
// Subida de imágenes a Vercel Blob con validación en el cliente y vista previa.
// Senior-friendly: botón grande, mensajes claros, marcar principal / quitar.
import Image from 'next/image'
import { useState } from 'react'
import { Upload, Trash2, Star, Loader2, ImagePlus } from 'lucide-react'

const MAX_BYTES = 6 * 1024 * 1024
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']

export default function ImageUploader({
  images,
  onChange,
}: {
  images: string[]
  onChange: (images: string[]) => void
}) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    if (!files.length) return
    setError('')
    setUploading(true)
    const next = [...images]
    try {
      for (const file of files) {
        if (!ALLOWED.includes(file.type)) {
          setError(`"${file.name}": ese tipo de archivo no sirve. Usá una foto JPG, PNG o WebP.`)
          continue
        }
        if (file.size > MAX_BYTES) {
          setError(`"${file.name}": la foto pesa más de 6 MB. Probá con una más liviana.`)
          continue
        }
        const fd = new FormData()
        fd.append('file', file)
        const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
        const d = await res.json().catch(() => ({}))
        if (!res.ok) {
          setError(d.error || 'No se pudo subir la foto. Probá de nuevo.')
          continue
        }
        next.push(d.url)
      }
      onChange(next)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const remove = (url: string) => onChange(images.filter((i) => i !== url))
  const makeMain = (url: string) => onChange([url, ...images.filter((i) => i !== url)])

  return (
    <div>
      <label className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-zinc-700 bg-zinc-950/50 px-4 py-8 text-center hover:border-blue-500 hover:bg-zinc-900">
        {uploading ? (
          <>
            <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
            <span className="text-base font-semibold text-zinc-300">Subiendo foto…</span>
          </>
        ) : (
          <>
            <ImagePlus className="h-8 w-8 text-blue-400" />
            <span className="text-base font-bold text-white">Tocá acá para subir fotos</span>
            <span className="text-sm text-zinc-500">JPG, PNG o WebP · hasta 6 MB cada una</span>
          </>
        )}
        <input
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleUpload}
          disabled={uploading}
        />
      </label>

      {error && (
        <p className="mt-3 rounded-xl bg-red-950/40 px-4 py-2.5 text-sm font-medium text-red-300">{error}</p>
      )}

      {images.length > 0 && (
        <>
          <p className="mt-4 text-sm text-zinc-400">
            La <b className="text-white">primera</b> es la foto principal. Tocá la estrella para elegir cuál.
          </p>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {images.map((url, i) => (
              <div
                key={url}
                className="group relative aspect-square overflow-hidden rounded-xl border border-zinc-800 bg-zinc-800"
              >
                <Image src={url} alt="" fill sizes="180px" className="object-cover" />
                {i === 0 && (
                  <span className="absolute left-2 top-2 rounded-md bg-blue-600 px-2 py-0.5 text-xs font-bold text-white">
                    Principal
                  </span>
                )}
                <div className="absolute inset-x-0 bottom-0 flex justify-center gap-2 bg-black/70 p-2 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
                  {i !== 0 && (
                    <button
                      type="button"
                      onClick={() => makeMain(url)}
                      title="Hacer principal"
                      className="rounded-lg bg-white/20 p-2 hover:bg-white/30"
                    >
                      <Star className="h-4 w-4 text-white" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => remove(url)}
                    title="Quitar foto"
                    className="rounded-lg bg-red-600/90 p-2 hover:bg-red-600"
                  >
                    <Trash2 className="h-4 w-4 text-white" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
