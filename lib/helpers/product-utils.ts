// @/lib/helpers/product-utils.ts

/**
 * Calcula el precio con descuento aplicado.
 * @param price Precio original
 * @param discount Porcentaje de descuento (0-100)
 * @returns Precio con descuento aplicado
 */
export function calculateDiscount(price: number, discount: number): number {
  if (discount < 0 || discount > 100) {
    throw new Error('El descuento debe estar entre 0 y 100')
  }
  return price - (price * discount / 100)
}

/**
 * Formatea un precio en pesos argentinos.
 * Determinista (sin Intl currency) para evitar el mismatch de hidratación
 * server/cliente que dispara React #418 + CLS. Ver lib/utils/currency.ts.
 * @param price Precio en pesos enteros
 * @returns Precio formateado "$210.000"
 */
export { formatARS as formatPrice } from '../utils/currency'

/**
 * Calcula el porcentaje de descuento entre dos precios.
 * @param originalPrice Precio original
 * @param currentPrice Precio actual
 * @returns Porcentaje de descuento redondeado
 */
export function getDiscountPercentage(originalPrice: number, currentPrice: number): number {
  if (currentPrice >= originalPrice) return 0
  return Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
}

/**
 * Filtra productos por nivel de firmeza.
 * @param products Array de productos
 * @param firmness Nivel de firmeza opcional
 * @returns Array de productos filtrados
 */
export function filterProductsByFirmness(products: any[], firmness?: string) {
  if (!firmness) return products
  return products.filter(p => p.firmness === firmness)
}

/**
 * Ordena productos según el criterio especificado.
 * @param products Array de productos
 * @param sortBy Criterio de ordenación
 * @returns Array de productos ordenados
 */
export function sortProducts(products: any[], sortBy: string) {
  const sorted = [...products]
  switch (sortBy) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price)
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name))
    default:
      return sorted
  }
}

/**
 * Calcula el promedio de las valoraciones y su distribución.
 * @param reviews Array de objetos de review.
 * @param productRating Valoración por defecto del producto si no hay reviews.
 * @returns Objeto con ratings promedio, conteo y distribución.
 */
export function calculateRatings(reviews: any[], productRating?: number) {
  // Asegura que reviews sea un array y no nulo.
  const validReviews = Array.isArray(reviews) ? reviews.filter(r => r && typeof r.rating === 'number') : [];
  
  const averageRating = validReviews.length > 0 
    ? validReviews.reduce((acc, r) => acc + r.rating, 0) / validReviews.length 
    : productRating || 4.8

  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } as Record<number, number>;
  
  validReviews.forEach(r => {
    const rating = Math.floor(r.rating); // Usamos el entero para la distribución
    if (rating >= 1 && rating <= 5) {
      distribution[rating as keyof typeof distribution]++
    }
  })

  // Calcula promedios para sub-ratings si existen
  const getSubRatingAverage = (key: string, defaultValue: number) => 
    validReviews.length > 0 
      ? validReviews.reduce((acc, r) => acc + (r[key] || 0), 0) / validReviews.length 
      : defaultValue;

  return {
    average: averageRating,
    count: validReviews.length,
    // Sub-ratings, si tu modelo de reviews los incluye:
    comfort: getSubRatingAverage('comfortRating', 4.5),
    quality: getSubRatingAverage('qualityRating', 4.7),
    value: getSubRatingAverage('valueRating', 4.6),
    delivery: getSubRatingAverage('deliveryRating', 4.8),
    distribution
  }
}

/** Detecta si el producto es un combo 5 en 1. */
export function isComboProduct(product: any): boolean {
  const name = String(product?.name ?? '').toLowerCase()
  const cat = String(product?.category ?? product?.categoryName ?? '').toLowerCase()
  return name.startsWith('combo') || cat.includes('combo')
}

/**
 * Genera Preguntas Frecuentes reales de Azul Colchones (Villa María, Argentina).
 * Honesto: entrega el mismo día o 48 hs hábiles, cuotas reales, sin claims falsos.
 */
export function generateFaqs(product: any) {
  const warranty = product?.warranty || 5
  const combo = isComboProduct(product)
  const faqs: { q: string; a: string }[] = []

  if (combo) {
    faqs.push({
      q: '¿Qué incluye el combo 5 en 1?',
      a: 'El combo trae 5 productos: colchón + sommier + almohada + respaldo + protector. Todo el descanso listo, a un solo precio.',
    })
    faqs.push({
      q: '¿El precio es por todo el combo?',
      a: 'Sí. El precio que ves es por el combo completo, con los 5 productos incluidos. No pagás nada por separado.',
    })
  }

  faqs.push({
    q: '¿Cuánto tarda en llegar?',
    a: 'En Villa María y Villa Nueva, si está en stock te lo entregamos el mismo día. Si no, lo tenés en un máximo de 48 hs hábiles. El envío es sin cargo en la zona.',
  })
  faqs.push({
    q: '¿Cómo puedo pagar? ¿Hay cuotas?',
    a: 'Podés pagar en efectivo o transferencia al precio de contado, o con tarjeta en hasta 12 cuotas a través de Mercado Pago (el interés de las cuotas lo define tu banco/tarjeta).',
  })
  faqs.push({
    q: `¿Qué cubre la garantía de ${warranty} años?`,
    a: `Garantía oficial Piero de ${warranty} años contra defectos de fabricación. Somos distribuidor oficial, así que la respalda directamente la fábrica.`,
  })
  faqs.push({
    q: '¿El colchón viene enrollado o comprimido?',
    a: 'No. Los colchones Piero se entregan armados y listos para usar. No vienen enrollados ni comprimidos al vacío.',
  })
  if (!combo) {
    faqs.push({
      q: '¿Sobre qué base lo puedo usar?',
      a: 'Va sobre cualquier base firme o sommier. Si querés, sumás el sommier oficial Piero y armás tu combo completo.',
    })
  }
  faqs.push({
    q: '¿Tienen local para ir a verlo?',
    a: 'Sí. Estamos en Balerdi 855, Villa María, Córdoba. Lunes a viernes de 9 a 19 hs y sábados de 9 a 13 hs. Te esperamos para que lo pruebes.',
  })

  return faqs
}

/**
 * Características de venta/marketing para mostrar en la ficha cuando el producto
 * no tiene features cargadas (típico en combos). Honesto, orientado a conversión.
 */
export function getMarketingFeatures(product: any): { name: string; value: string }[] {
  const warranty = product?.warranty || 5

  if (isComboProduct(product)) {
    return [
      { name: 'Colchón Piero', value: 'El colchón de la línea, con la calidad y la garantía oficial Piero.' },
      { name: 'Sommier (base)', value: 'Base sommier a juego, firme y lista para usar con tu colchón.' },
      { name: 'Respaldo', value: 'Respaldo para darle terminación y estilo a tu cama.' },
      { name: 'Almohada', value: 'Almohada incluida para completar tu descanso desde el día uno.' },
      { name: 'Protector', value: 'Protege el colchón y alarga su vida útil.' },
      { name: '5 productos, 1 solo precio', value: 'Te llevás todo junto, sin pagar cada cosa por separado.' },
      { name: 'Entrega rápida', value: 'Con stock, entrega el mismo día en Villa María y Villa Nueva.' },
      { name: `Garantía oficial ${warranty} años`, value: 'Distribuidor oficial Piero: la garantía la respalda la fábrica.' },
    ]
  }

  const feats: { name: string; value: string }[] = []
  const springMap: Record<string, { name: string; value: string }> = {
    espuma: { name: 'Núcleo de espuma', value: 'Espuma de alta densidad para un soporte parejo y firme.' },
    'resorte-continuo': { name: 'Resortes continuos', value: 'Distribuyen el peso de forma uniforme en toda la superficie.' },
    pocket: { name: 'Resortes Pocket', value: 'Resortes individuales: menos movimiento y más independencia de lecho.' },
  }
  if (product?.springType && springMap[product.springType]) feats.push(springMap[product.springType])
  if (product?.height) feats.push({ name: `${product.height} cm de altura`, value: 'Pensado para un descanso cómodo y de buen soporte.' })
  feats.push({ name: `Garantía oficial ${warranty} años`, value: 'Distribuidor oficial Piero: la garantía la respalda la fábrica.' })
  feats.push({ name: 'Entrega rápida', value: 'Con stock, entrega el mismo día en Villa María y Villa Nueva.' })
  feats.push({ name: 'Marca líder en Argentina', value: 'Piero: más de 90 años fabricando descanso de calidad.' })
  return feats
}