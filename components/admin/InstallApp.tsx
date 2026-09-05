'use client'
// Botón "Instalar app" siempre visible (hasta que esté instalada) + instructivo
// paso a paso según el navegador. Registra el service worker del admin.
// Pensado para uso senior: texto grande, pasos claros, sin fricción.
import { useEffect, useState } from 'react'
import { Download, X, Share, MoreVertical, PlusSquare, CheckCircle2 } from 'lucide-react'

type PromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

type Browser = 'chrome' | 'edge' | 'safari' | 'firefox' | 'other'

function detectBrowser(): Browser {
  const ua = navigator.userAgent.toLowerCase()
  if (ua.includes('edg/')) return 'edge'
  if (ua.includes('firefox')) return 'firefox'
  if (ua.includes('chrome') || ua.includes('crios')) return 'chrome'
  if (ua.includes('safari')) return 'safari'
  return 'other'
}

export default function InstallApp() {
  const [deferred, setDeferred] = useState<PromptEvent | null>(null)
  const [installed, setInstalled] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [browser, setBrowser] = useState<Browser>('other')

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/admin-sw.js', { scope: '/admin' }).catch(() => {})
    }
    setBrowser(detectBrowser())

    if (window.matchMedia('(display-mode: standalone)').matches) {
      setInstalled(true)
      return
    }

    const onPrompt = (e: Event) => {
      e.preventDefault()
      setDeferred(e as PromptEvent)
    }
    const onInstalled = () => {
      setInstalled(true)
      setDeferred(null)
      setShowHelp(false)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  if (installed) return null

  async function handleClick() {
    // Si el navegador permite instalación directa, la disparamos.
    if (deferred) {
      await deferred.prompt()
      const choice = await deferred.userChoice.catch(() => null)
      if (choice?.outcome === 'accepted') setInstalled(true)
      setDeferred(null)
      return
    }
    // Si no, mostramos el instructivo paso a paso.
    setShowHelp(true)
  }

  return (
    <>
      {/* Botón flotante siempre visible hasta instalar */}
      <button
        onClick={handleClick}
        className="fixed bottom-4 right-4 z-[100] inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-3.5 text-base font-bold text-white shadow-2xl shadow-blue-600/40 transition-colors hover:bg-blue-500"
        aria-label="Instalar el panel como app en esta computadora"
      >
        <Download className="h-5 w-5" /> Instalar app
      </button>

      {showHelp && <HelpModal browser={browser} onClose={() => setShowHelp(false)} />}
    </>
  )
}

function HelpModal({ browser, onClose }: { browser: Browser; onClose: () => void }) {
  const steps = getSteps(browser)

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Cómo instalar la app"
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-3 top-3 rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          aria-label="Cerrar"
        >
          <X className="h-6 w-6" />
        </button>

        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600/20 text-blue-400">
            <Download className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-black">Instalá el panel como app</h2>
        </div>

        <p className="mb-5 text-base text-zinc-300">{steps.intro}</p>

        <ol className="space-y-3">
          {steps.list.map((s, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-base font-black text-white">
                {i + 1}
              </span>
              <span className="pt-1 text-base leading-snug text-zinc-100">{s}</span>
            </li>
          ))}
        </ol>

        <div className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          Después vas a poder abrir el panel desde el ícono, sin escribir la dirección.
        </div>

        <button
          onClick={onClose}
          className="mt-5 w-full rounded-xl bg-blue-600 py-3.5 text-base font-bold text-white hover:bg-blue-500"
        >
          Entendido
        </button>
      </div>
    </div>
  )
}

function getSteps(browser: Browser): { intro: string; list: React.ReactNode[] } {
  if (browser === 'safari') {
    return {
      intro: 'En Safari, la app se agrega al Dock (la barra de abajo).',
      list: [
        <>Tocá el botón <b>Compartir</b> <Share className="inline h-4 w-4 align-text-bottom" /> (arriba, el cuadradito con la flecha ↑).</>,
        <>En el menú, elegí <b>“Añadir al Dock”</b> (o “Agregar al Dock”).</>,
        <>Confirmá con <b>Añadir</b>. Listo: el ícono queda en el Dock.</>,
      ],
    }
  }
  if (browser === 'firefox') {
    return {
      intro: 'Firefox no instala apps de escritorio. Para la mejor experiencia, abrí el panel en Google Chrome o Microsoft Edge y volvé a tocar “Instalar app”.',
      list: [
        <>Abrí <b>Google Chrome</b> o <b>Microsoft Edge</b>.</>,
        <>Entrá a <b>azulcolchones.com/admin</b>.</>,
        <>Tocá el botón azul <b>“Instalar app”</b>.</>,
      ],
    }
  }
  // Chrome / Edge / otros con soporte
  return {
    intro: 'Instalar es muy fácil, se hace una sola vez:',
    list: [
      <>Mirá la <b>barra de direcciones</b> (arriba). Vas a ver un ícono de instalar <PlusSquare className="inline h-4 w-4 align-text-bottom" /> a la derecha.</>,
      <>Si no lo ves, tocá el menú <b>⋮</b> <MoreVertical className="inline h-4 w-4 align-text-bottom" /> (arriba a la derecha) y elegí <b>“Instalar…”</b>.</>,
      <>Confirmá con <b>Instalar</b>. El ícono queda en el escritorio.</>,
    ],
  }
}
