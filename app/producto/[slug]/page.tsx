// app/producto/[slug]/page.tsx - ULTRA OPTIMIZED ⚡ MOBILE-FIRST 📱 SEO BEAST 🚀
import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import {
  getProductBySlug,
  getRelatedProducts,
  getSimilarProducts,
  getPopularProducts,
  getOfficialSommier
} from '@/lib/api/products'
import CompletaTuDescanso from './components/CompletaTuDescanso'
import { trackProductView } from '@/lib/analytics'
import { centavosToARS, formatARS } from '@/lib/utils/currency'
import ProductClient from './product-client'
import { generateFaqs } from '@/lib/helpers/product-utils'

type Params = Promise<{ slug: string }>

const SITE = 'https://www.azulcolchones.com'

// Nombre de categoría legible a partir del slug ('colchones' → 'Colchones').
function categoryLabel(cat?: string | null): string {
  if (!cat) return 'Colchones'
  return cat.charAt(0).toUpperCase() + cat.slice(1)
}

// Recorta a un máximo de caracteres sin cortar palabras a la mitad.
function trimTo(text: string, max: number): string {
  if (text.length <= max) return text
  return text.slice(0, max - 1).replace(/\s+\S*$/, '').trimEnd() + '…'
}

// ============================================================================
// PERFORMANCE CONFIGURATION - ISR
// ============================================================================
// ISR cada 1 hora. Páginas se generan on-demand y se cachean en CDN.
// dynamicParams permite slugs no pre-generados (no usamos generateStaticParams
// para evitar dependencia de DB en build).
export const revalidate = 3600
export const dynamicParams = true

// ============================================================================
// HELPER: PRICE CONVERSION
// ============================================================================
function convertirPreciosProducto(product: any) {
  if (!product) return null
  
  return {
    ...product,
    price: centavosToARS(product.price),
    originalPrice: product.originalPrice ? centavosToARS(product.originalPrice) : null,
    compareAtPrice: product.compareAtPrice ? centavosToARS(product.compareAtPrice) : null,
    shippingCost: product.shippingCost ? centavosToARS(product.shippingCost) : 0,
    variants: product.variants?.map((variant: any) => ({
      ...variant,
      price: centavosToARS(variant.price),
      originalPrice: variant.originalPrice ? centavosToARS(variant.originalPrice) : null,
    })) || [],
  }
}

// ============================================================================
// METADATA GENERATION - SEO ULTRA OPTIMIZADO
// ============================================================================
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  try {
    const { slug } = await params
    const product = await getProductBySlug(slug)

    if (!product) {
      return {
        title: 'Producto no encontrado | Azul Colchones Villa María',
        description: 'El producto que buscás no está disponible. Explorá nuestro catálogo de colchones en Villa María, Córdoba',
        robots: { index: false, follow: true },
      }
    }

    // Price calculations
    const pricePesos = centavosToARS(product.price)
    const originalPricePesos = product.originalPrice ? centavosToARS(product.originalPrice) : null
    const savingsAmount = originalPricePesos && originalPricePesos > pricePesos
      ? originalPricePesos - pricePesos
      : 0
    
    const savingsPercentage = savingsAmount > 0 && originalPricePesos
      ? Math.round((savingsAmount / originalPricePesos) * 100)
      : 0

    // SEO Texts
    const priceText = savingsPercentage > 0
      ? `${formatARS(pricePesos)} (${savingsPercentage}% OFF)`
      : formatARS(pricePesos)
    
    const financingText = 'Hasta 12 cuotas con tarjeta'
    const warrantyText = product.warranty ? `${product.warranty} años garantía` : '3 años garantía'
    // Solo mostramos rating si hay reseñas reales (sin inventar estrellas).
    const ratingText = product.reviewCount > 0 && product.rating ? `⭐ ${product.rating}/5` : null

    // Images
    const images = Array.isArray(product.images) && product.images.length > 0 
      ? product.images 
      : ['/og-default.jpg']
    const imageUrl = images[0]

    // Keywords optimizados para producto + local
    const keywords = [
      // Producto específico
      product.name,
      `${product.name} precio`,
      `${product.name} Argentina`,
      `comprar ${product.name}`,
      `${product.name} en cuotas`,
      
      // Local - Villa María
      `${product.name} Villa María`,
      `${product.name} Córdoba`,
      `comprar ${product.name} Villa María`,
      `${product.name} envío gratis Villa María`,
      
      // Categoría
      product.category || 'colchón',
      `${product.category} Villa María`,
      
      // Marca
      'colchones Piero',
      'Piero Argentina',
      
      // Tienda
      'Azul Colchones',
      'colchonería Villa María',
      'tienda colchones Córdoba',
      
      // Beneficios
      'envío gratis Villa María',
      'hasta 12 cuotas',
      'garantía oficial Piero',
    ].filter(Boolean).join(', ')

    // Meta description natural (≤160 chars, sin cortar palabras).
    const metaDescription = trimTo(
      [
        `${product.name} en Azul Colchones, distribuidor oficial Piero en Villa María.`,
        savingsPercentage >= 15 ? `${priceText}.` : `${formatARS(pricePesos)}.`,
        `${financingText}.`,
        `Envío gratis y ${warrantyText}.`,
      ].join(' '),
      160,
    )

    // Title ≤ 60 chars, sin cortar a mitad de palabra ni el precio.
    let seoTitle = `${product.name} | Azul Colchones Villa María`
    if (seoTitle.length > 60) seoTitle = `${product.name} | Azul Colchones`
    if (seoTitle.length > 60) seoTitle = product.name.slice(0, 60)

    return {
      title: { absolute: seoTitle },
      description: metaDescription,
      keywords,
      
      openGraph: {
        title: `${product.name} - ${priceText}`,
        description: metaDescription,
        url: `https://www.azulcolchones.com/producto/${slug}`,
        siteName: 'Azul Colchones',
        locale: 'es_AR',
        type: 'website',
        images: images.map((img, index) => ({
          url: img,
          width: 1200,
          height: 630,
          alt: `${product.name} - Vista ${index + 1} | Azul Colchones Villa María`,
        })),
      },
      
      twitter: {
        card: 'summary_large_image',
        title: seoTitle,
        description: metaDescription,
        images: [imageUrl],
      },
      
      robots: { 
        index: Boolean(product.isActive && product.inStock), 
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
      
      alternates: { 
        canonical: `https://www.azulcolchones.com/producto/${slug}`,
      },

      other: {
        'product:price:amount': pricePesos.toString(),
        'product:price:currency': 'ARS',
        'product:availability': product.inStock ? 'in stock' : 'out of stock',
        'product:condition': 'new',
        'product:brand': 'Piero',
        'product:retailer_item_id': product.id,
      },
    }
  } catch (error) {
    console.error('❌ Error generating metadata:', error)
    return {
      title: 'Error | Azul Colchones',
      description: 'Ha ocurrido un error',
      robots: { index: false, follow: false },
    }
  }
}

// ============================================================================
// JSON-LD SCHEMAS - COMPREHENSIVE SEO
// ============================================================================
function generateProductSchema(product: any) {
  const images = Array.isArray(product.images) ? product.images : []
  const pricePesos = centavosToARS(product.price)
  const originalPricePesos = product.originalPrice ? centavosToARS(product.originalPrice) : null

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description || product.subtitle || `${product.name} - Colchón de calidad premium`,
    image: images,
    sku: product.id,
    mpn: product.id,
    brand: {
      '@type': 'Brand',
      name: 'Piero',
      logo: 'https://www.azulcolchones.com/logo-piero.png',
    },
    manufacturer: {
      '@type': 'Organization',
      name: 'Piero',
    },
    offers: {
      '@type': 'Offer',
      url: `https://www.azulcolchones.com/producto/${product.slug}`,
      priceCurrency: 'ARS',
      price: pricePesos.toFixed(2),
      priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      availability: product.inStock 
        ? 'https://schema.org/InStock' 
        : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'LocalBusiness',
        '@id': 'https://www.azulcolchones.com',
        name: 'Azul Colchones',
        image: 'https://www.azulcolchones.com/logo.png',
        telephone: '+54 9 3534 09-6566',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Balerdi 855',
          addressLocality: 'Villa María',
          addressRegion: 'Córdoba',
          postalCode: '5900',
          addressCountry: 'AR'
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: -32.4117,
          longitude: -63.2402,
        },
      },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: {
          '@type': 'MonetaryAmount',
          value: '0',
          currency: 'ARS'
        },
        shippingDestination: {
          '@type': 'DefinedRegion',
          addressCountry: 'AR',
          addressRegion: 'Córdoba'
        },
        deliveryTime: {
          '@type': 'ShippingDeliveryTime',
          handlingTime: {
            '@type': 'QuantitativeValue',
            minValue: 1,
            maxValue: 2,
            unitCode: 'DAY'
          },
          transitTime: {
            '@type': 'QuantitativeValue',
            minValue: 3,
            maxValue: 7,
            unitCode: 'DAY'
          }
        }
      },
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 10,
        returnMethod: 'https://schema.org/ReturnByMail',
        returnFees: 'https://schema.org/FreeReturn'
      },
    },
    // AggregateRating SOLO si hay reseñas reales (schema.org honesto).
    ...(product.reviewCount > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
  }
}

function generateBreadcrumbSchema(product: any) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { 
        '@type': 'ListItem', 
        position: 1, 
        name: 'Inicio', 
        item: 'https://www.azulcolchones.com' 
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Catálogo',
        item: 'https://www.azulcolchones.com/catalogo'
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: categoryLabel(product.category),
        item: `https://www.azulcolchones.com/catalogo?category=${encodeURIComponent(product.category || '')}`
      },
      { 
        '@type': 'ListItem', 
        position: 4, 
        name: product.name, 
        item: `https://www.azulcolchones.com/producto/${product.slug}` 
      }
    ]
  }
}

// FAQPage schema a partir de las MISMAS FAQ reales que se muestran en la página.
function generateFaqSchema(product: any) {
  const faqs = generateFaqs(product)
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
}

function generateOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': 'https://www.azulcolchones.com',
    name: 'Azul Colchones',
    image: 'https://www.azulcolchones.com/logo.png',
    url: 'https://www.azulcolchones.com',
    telephone: '+54 9 3534 09-6566',
    email: 'ventas@azulcolchones.com.ar',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Balerdi 855',
      addressLocality: 'Villa María',
      addressRegion: 'Córdoba',
      postalCode: '5900',
      addressCountry: 'AR'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: -32.4117,
      longitude: -63.2402,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '19:00'
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: 'Saturday',
        opens: '09:00',
        closes: '13:00'
      }
    ],
    priceRange: '$$',
  }
}

// ============================================================================
// LOADING SKELETON - MOBILE-FIRST OPTIMIZADO
// ============================================================================
function ProductPageSkeleton() {
  return (
    <div className="min-h-screen w-full bg-white">
      {/* Background - Desktop only */}
      <div className="hidden md:block fixed inset-0 bg-transparent pointer-events-none" aria-hidden="true" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 md:py-8">
        {/* Breadcrumbs */}
        <div className="py-3 sm:py-4 mb-4 sm:mb-6">
          <div className="flex items-center gap-2 animate-pulse">
            <div className="h-4 w-16 bg-surface-softer rounded" />
            <div className="h-4 w-4 bg-surface-soft rounded" />
            <div className="h-4 w-24 bg-surface-softer rounded" />
          </div>
        </div>

        {/* Main Grid - Mobile-first */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 animate-pulse">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-square w-full bg-surface-soft rounded-2xl border border-line" />
            <div className="grid grid-cols-4 gap-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="aspect-square bg-surface-soft border border-line rounded-lg" />
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div className="h-8 bg-surface-softer rounded-lg w-3/4" />
            <div className="h-6 bg-surface-soft rounded w-1/2" />
            
            {/* Price Box */}
            <div className="p-6 bg-surface-soft border border-line rounded-2xl space-y-3">
              <div className="h-12 bg-surface-softer rounded-lg w-2/3" />
              <div className="h-4 bg-surface-soft rounded w-1/2" />
            </div>
            
            {/* Buttons */}
            <div className="grid grid-cols-2 gap-4">
              <div className="h-14 bg-surface-softer rounded-xl" />
              <div className="h-14 bg-surface-soft rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// MAIN PAGE - ULTRA OPTIMIZED
// ============================================================================
export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Params
  searchParams: Promise<{ variant?: string | string[] }>
}) {
  try {
    const { slug } = await params
    const productRaw = await getProductBySlug(slug)
    
    if (!productRaw) notFound()

    const product = convertirPreciosProducto(productRaw)
    const { variant } = await searchParams

    // Track view async (non-blocking)
    void trackProductView(product.id, {
      productId: product.id,
      productName: product.name,
      price: product.price,
      category: product.category
    })

    // Parallel fetching with error handling
    const [relatedProductsRaw, similarProductsRaw] = await Promise.allSettled([
      getRelatedProducts(product.id, product.category, 4),
      getSimilarProducts(product.id, product.category, 4),
    ]).then(results => [
      results[0].status === 'fulfilled' ? results[0].value : [],
      results[1].status === 'fulfilled' ? results[1].value : [],
    ])

    const relatedProducts = relatedProductsRaw.map(convertirPreciosProducto).filter(Boolean)
    const similarProducts = similarProductsRaw.map(convertirPreciosProducto).filter(Boolean)

    // Cross-sell: sommier oficial (ComboSuggestion). Precio "desde" en pesos.
    const sommierRaw = await getOfficialSommier(product.id)
    const officialSommier = sommierRaw
      ? {
          name: sommierRaw.name,
          slug: sommierRaw.slug,
          image: sommierRaw.image || sommierRaw.images?.[0] || null,
          price: centavosToARS(
            Math.min(
              ...(sommierRaw.variants?.length
                ? sommierRaw.variants.map((v) => v.price)
                : [sommierRaw.price]),
            ),
          ),
          bajoPedido: sommierRaw.bajoPedido,
        }
      : null

    // Stock information
    const stockInfo = {
      available: product.inStock ?? false,
      quantity: product.stock ?? 0,
      lowStock: (product.stock ?? 0) < 10,
      availableVariantsCount: product.variants?.filter((v: any) => v.stock > 0).length || 0,
      totalVariantsCount: product.variants?.length || 0,
    }

    // Breadcrumbs
    const catLabel = categoryLabel(product.category)
    const breadcrumbs = [
      { name: 'Inicio', href: '/', current: false },
      { name: 'Catálogo', href: '/catalogo', current: false },
      { name: catLabel, href: `/catalogo?category=${encodeURIComponent(product.category || '')}`, current: false },
      { name: product.name, href: `/producto/${slug}`, current: true }
    ]

    // Generate schemas
    const productSchema = generateProductSchema(productRaw)
    const breadcrumbSchema = generateBreadcrumbSchema(product)
    const organizationSchema = generateOrganizationSchema()
    const faqSchema = generateFaqSchema(product)

    return (
      <>
        {/* JSON-LD Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
          key="product-schema"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
          key="breadcrumb-schema"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
          key="organization-schema"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
          key="faq-schema"
        />

        {/* Main Container - Mobile-first */}
        <Suspense fallback={<ProductPageSkeleton />}>
          <ProductClient
            key={typeof variant === 'string' ? variant : product.id}
            initialSku={typeof variant === 'string' ? variant : undefined}
            product={product}
            relatedProducts={relatedProducts}
            similarProducts={similarProducts}
            reviews={[]}
            stockInfo={stockInfo}
            breadcrumbs={breadcrumbs}
          />
        </Suspense>

        {/* Cross-sell sommier oficial (solo si el combo existe) */}
        {officialSommier && <CompletaTuDescanso sommier={officialSommier} />}
      </>
    )
  } catch (error) {
    console.error('❌ Error loading product page:', error)
    notFound()
  }
}