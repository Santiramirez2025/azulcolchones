// components/product/ProductCard.tsx — Card de producto liviana del rediseño.
// Server-safe (sin hooks). Muestra: imagen → nombre → beneficio → medida → precio
// → 1 acción (Ver colchón) + WhatsApp secundario. El selector de medidas y cuotas
// viven en el detalle, NO en la card. Precios en PESOS (NormalizedProduct).
import Image from 'next/image'
import Link from 'next/link'
import { Card, Badge, Price, Button, waLink, waProductMessage } from '@/components/ds'
import type { NormalizedProduct } from '@/app/catalogo/components/types'

function WaIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className="h-5 w-5">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.71.306 1.263.489 1.694.625.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.002-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  )
}

export function ProductCard({ product }: { product: NormalizedProduct }) {
  const href = `/producto/${product.slug}`
  const img = product.image ?? product.images?.[0] ?? null
  const variants = product.variants ?? []
  const multi = variants.length > 1
  const minVariant = variants.length
    ? variants.reduce((a, b) => (b.price < a.price ? b : a))
    : null
  const benefit = product.subtitle || product.highlights?.split('\n')[0] || ''

  return (
    <Card interactive padded={false} className="flex flex-col h-full">
      <Link href={href} className="relative block aspect-[4/3] bg-surface-soft" aria-label={product.name}>
        {img ? (
          <Image src={img} alt={product.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" />
        ) : (
          <span className="flex h-full items-center justify-center text-sm text-ink-subtle">Foto en preparación</span>
        )}
        <span className="absolute top-3 left-3">
          {product.isBestSeller ? (
            <Badge tone="brand">Más vendido</Badge>
          ) : product.isNew ? (
            <Badge tone="new">Nuevo</Badge>
          ) : product.badge ? (
            <Badge tone="neutral">{product.badge}</Badge>
          ) : null}
        </span>
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <Link href={href}>
            <h3 className="text-[17px] font-semibold leading-snug text-ink transition-colors hover:text-brand">{product.name}</h3>
          </Link>
          {benefit && <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{benefit}</p>}
        </div>

        {minVariant?.size && (
          <span className="self-start rounded-lg border border-line px-2.5 py-1 text-[13px] font-medium text-ink-muted">
            {multi ? `${variants.length} medidas` : `${minVariant.size} cm`}
          </span>
        )}

        <div className="mt-auto">
          <Price pesos={product.price} originalPesos={product.originalPrice} from={multi} installments size="md" />
        </div>

        <div className="flex gap-2">
          <Button href={href} variant="primary" size="md" className="flex-1">
            Ver colchón
          </Button>
          <a
            href={waLink(waProductMessage(product.name))}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Consultar ${product.name} por WhatsApp`}
            title="Consultar por WhatsApp"
            className="inline-flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-wa text-white transition-colors hover:bg-wa-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wa focus-visible:ring-offset-2"
          >
            <WaIcon />
          </a>
        </div>
      </div>
    </Card>
  )
}
