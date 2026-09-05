// lib/funnel.ts — Eventos del funnel e-commerce (GA4 + Meta + TikTok), en ARS.
// Un único lugar para disparar cada paso, consistente en las 3 plataformas.
// Se llama desde el cliente; en SSR no hace nada (guardas por window).

export interface FunnelItem {
  id: string
  name: string
  price: number
  quantity?: number
  category?: string
}

const CURRENCY = 'ARS'

function ga(event: string, params: Record<string, unknown>) {
  if (typeof window !== 'undefined' && (window as any).gtag) {
    ;(window as any).gtag('event', event, params)
  }
}
function fb(event: string, params: Record<string, unknown>) {
  if (typeof window !== 'undefined' && (window as any).fbq) {
    ;(window as any).fbq('track', event, params)
  }
}
function tt(event: string, params: Record<string, unknown>) {
  if (typeof window !== 'undefined' && (window as any).ttq) {
    ;(window as any).ttq.track(event, params)
  }
}

const gaItems = (items: FunnelItem[]) =>
  items.map((i) => ({
    item_id: i.id,
    item_name: i.name,
    item_category: i.category,
    price: i.price,
    quantity: i.quantity ?? 1,
  }))

const ttContents = (items: FunnelItem[]) =>
  items.map((i) => ({
    content_id: i.id,
    content_type: 'product',
    content_name: i.name,
    quantity: i.quantity ?? 1,
    price: i.price,
  }))

const sumTotal = (items: FunnelItem[]) => items.reduce((s, i) => s + i.price * (i.quantity ?? 1), 0)

/** Paso 1 — vio un producto. */
export function trackViewItem(item: FunnelItem) {
  const value = item.price
  ga('view_item', { currency: CURRENCY, value, items: gaItems([{ ...item, quantity: 1 }]) })
  fb('ViewContent', { content_ids: [item.id], content_name: item.name, content_type: 'product', value, currency: CURRENCY })
  tt('ViewContent', { contents: ttContents([{ ...item, quantity: 1 }]), value, currency: CURRENCY })
}

/** Paso 2 — agregó al carrito. */
export function trackAddToCart(item: FunnelItem) {
  const qty = item.quantity ?? 1
  const value = item.price * qty
  ga('add_to_cart', { currency: CURRENCY, value, items: gaItems([item]) })
  fb('AddToCart', { content_ids: [item.id], content_name: item.name, content_type: 'product', value, currency: CURRENCY })
  tt('AddToCart', { contents: ttContents([item]), value, currency: CURRENCY })
}

/** Paso 3 — inició el checkout. */
export function trackBeginCheckout(items: FunnelItem[]) {
  if (!items.length) return
  const value = sumTotal(items)
  ga('begin_checkout', { currency: CURRENCY, value, items: gaItems(items) })
  fb('InitiateCheckout', {
    content_ids: items.map((i) => i.id),
    contents: items.map((i) => ({ id: i.id, quantity: i.quantity ?? 1 })),
    content_type: 'product',
    num_items: items.reduce((s, i) => s + (i.quantity ?? 1), 0),
    value,
    currency: CURRENCY,
  })
  tt('InitiateCheckout', { contents: ttContents(items), value, currency: CURRENCY })
}

/**
 * Paso 4 — compra confirmada. Cubre GA4 + TikTok.
 * El Purchase de Meta lo dispara PurchaseTracker (lib/pixel) con dedup por orden,
 * así que acá NO lo repetimos para no duplicar.
 */
export function trackPurchase(order: { orderId: string; items: FunnelItem[]; total: number }) {
  ga('purchase', {
    transaction_id: order.orderId,
    currency: CURRENCY,
    value: order.total,
    items: gaItems(order.items),
  })
  tt('CompletePayment', { contents: ttContents(order.items), value: order.total, currency: CURRENCY })
}
