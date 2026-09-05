'use client'
// app/admin/(panel)/layout.tsx — Layout del panel. Diseño senior-friendly:
// navegación grande, alto contraste, textos claros. Drawer móvil con Esc + backdrop.
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  FileText,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react'

const NAV = [
  { href: '/admin', label: 'Inicio', icon: LayoutDashboard, exact: true },
  { href: '/admin/productos', label: 'Productos', icon: Package },
  { href: '/admin/ordenes', label: 'Pedidos', icon: ShoppingBag },
  { href: '/admin/leads', label: 'Consultas', icon: Users },
  { href: '/admin/contenido', label: 'Contenido', icon: FileText },
  { href: '/admin/configuracion', label: 'Configuración', icon: Settings },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + '/')

  // Cerrar el menú móvil con Escape.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' })
    router.replace('/admin/login')
    router.refresh()
  }

  const Nav = (
    <nav className="flex flex-1 flex-col gap-1.5">
      {NAV.map((it) => {
        const Icon = it.icon
        const active = isActive(it.href, it.exact)
        return (
          <Link
            key={it.href}
            href={it.href}
            onClick={() => setOpen(false)}
            aria-current={active ? 'page' : undefined}
            className={`flex items-center gap-3.5 rounded-xl px-4 py-3.5 text-base font-semibold transition-colors ${
              active
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
            }`}
          >
            <Icon className="h-6 w-6 shrink-0" />
            {it.label}
          </Link>
        )
      })}
    </nav>
  )

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Topbar mobile */}
      <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3.5 lg:hidden">
        <span className="text-lg font-black">Azul · Panel</span>
        <button
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
          className="rounded-xl bg-zinc-800 p-2.5 active:scale-95"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Backdrop mobile */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 top-[61px] z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          aria-hidden="true"
        />
      )}

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`${
            open ? 'block' : 'hidden'
          } fixed inset-x-0 top-[61px] z-40 border-b border-zinc-800 bg-zinc-950 p-4 lg:static lg:top-0 lg:block lg:h-screen lg:w-72 lg:shrink-0 lg:border-b-0 lg:border-r`}
        >
          <div className="flex h-full flex-col">
            <div className="mb-7 hidden px-2 lg:block">
              <p className="text-xl font-black">Azul Colchones</p>
              <p className="text-sm text-zinc-500">Panel de tu negocio</p>
            </div>
            {Nav}
            <div className="mt-4 space-y-1.5 border-t border-zinc-800 pt-4">
              <a
                href="/"
                target="_blank"
                className="flex items-center gap-3.5 rounded-xl px-4 py-3.5 text-base font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white"
              >
                <ExternalLink className="h-6 w-6 shrink-0" /> Ver el sitio
              </a>
              <button
                onClick={logout}
                className="flex w-full items-center gap-3.5 rounded-xl px-4 py-3.5 text-base font-medium text-zinc-300 hover:bg-red-950/40 hover:text-red-300"
              >
                <LogOut className="h-6 w-6 shrink-0" /> Cerrar sesión
              </button>
            </div>
          </div>
        </aside>

        {/* Main */}
        <main className="min-w-0 flex-1 p-4 text-[15px] sm:p-6 lg:p-10">{children}</main>
      </div>
    </div>
  )
}
