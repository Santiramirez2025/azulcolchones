// app/producto/[slug]/components/Breadcrumbs.tsx — Light, sin animaciones.
// Conserva el microdata schema.org/BreadcrumbList (SEO).
'use client'

import Link from 'next/link'
import { ChevronRight, Home } from 'lucide-react'

export default function Breadcrumbs({ productName }: { productName: string }) {
  const crumbs = [
    { name: 'Inicio', href: '/', current: false },
    { name: 'Catálogo', href: '/catalogo', current: false },
    { name: productName, href: '', current: true },
  ]

  return (
    <nav aria-label="Breadcrumb" className="mb-6 md:mb-8">
      <ol className="flex flex-wrap items-center gap-1 text-sm" itemScope itemType="https://schema.org/BreadcrumbList">
        {crumbs.map((crumb, index) => (
          <li key={`bc-${index}`} itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem" className="flex items-center">
            {index > 0 && <ChevronRight className="w-4 h-4 text-line-strong mx-0.5" aria-hidden="true" />}
            {crumb.current ? (
              <span itemProp="name" aria-current="page" className="px-1 font-semibold text-ink truncate max-w-[180px] sm:max-w-xs">
                {crumb.name}
              </span>
            ) : (
              <Link href={crumb.href} itemProp="item" className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-soft transition-colors">
                {index === 0 && <Home className="w-4 h-4" aria-hidden="true" />}
                <span itemProp="name" className={index === 0 ? 'hidden sm:inline' : ''}>
                  {crumb.name}
                </span>
              </Link>
            )}
            <meta itemProp="position" content={String(index + 1)} />
          </li>
        ))}
      </ol>
    </nav>
  )
}
