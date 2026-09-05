// app/admin/layout.tsx — Envoltura de todo /admin. Convierte el panel en una PWA
// instalable (app de escritorio) y lo marca noindex. No cambia la UI.
import type { Metadata, Viewport } from 'next'
import InstallApp from '@/components/admin/InstallApp'

export const metadata: Metadata = {
  title: { absolute: 'Azul Panel — Administración' },
  manifest: '/admin.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Azul Panel',
  },
  icons: {
    icon: '/icon-192x192.png',
    apple: '/icon-192x192.png',
  },
  robots: { index: false, follow: false },
}

export const viewport: Viewport = {
  themeColor: '#09090b',
}

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <InstallApp />
    </>
  )
}
