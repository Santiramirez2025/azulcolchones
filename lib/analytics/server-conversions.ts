// lib/analytics/server-conversions.ts
// Conversiones SERVER-SIDE de compra (a prueba de ad-blockers), disparadas una
// vez por orden pagada desde confirmPaymentById. Envía a:
//   - GA4 (Measurement Protocol)
//   - Meta (Conversions API / CAPI)
//   - TikTok (Events API)
// Cada plataforma se activa SOLO si su token está en env (Vercel dashboard, server-side).
// Dedup con los eventos client-side usando el mismo event_id = "purchase-<orderId>".
import crypto from 'node:crypto'
import { prisma } from '@/lib/prisma'
import { logger } from '@/lib/logger'

// IDs públicos (con fallback al valor real; el build de Vercel no lee el .env del repo).
const GA4_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-BTPV00LG0N'
const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || '521139968588985'
const TIKTOK_PIXEL_ID = process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID || 'D9H6JU3C77U9GBM272UG'

// Tokens SECRETOS (solo server-side, cargar en Vercel dashboard, NO NEXT_PUBLIC).
const GA4_API_SECRET = process.env.GA4_API_SECRET
const META_CAPI_TOKEN = process.env.META_CAPI_TOKEN
const TIKTOK_EVENTS_TOKEN = process.env.TIKTOK_EVENTS_TOKEN

const SITE = 'https://www.azulcolchones.com'
const CURRENCY = 'ARS'

/** SHA-256 en minúsculas y sin espacios (formato que piden Meta/TikTok para PII). */
function hash(value?: string | null): string | undefined {
  if (!value) return undefined
  const v = value.trim().toLowerCase()
  if (!v) return undefined
  return crypto.createHash('sha256').update(v).digest('hex')
}

/** Teléfono a E.164 numérico (sin +, con código de país AR si falta) antes de hashear. */
function normalizePhone(phone?: string | null): string | undefined {
  if (!phone) return undefined
  const digits = phone.replace(/[^0-9]/g, '')
  if (!digits) return undefined
  return digits.startsWith('54') ? digits : `54${digits}`
}

type OrderForConversion = {
  id: string
  orderNumber: string
  total: number
  customerEmail: string | null
  customerPhone: string | null
  items: { productId: string; price: number; quantity: number; product: { name: string } | null }[]
}

export async function sendServerConversions(orderId: string): Promise<void> {
  let order: OrderForConversion | null = null
  try {
    order = (await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        orderNumber: true,
        total: true,
        customerEmail: true,
        customerPhone: true,
        items: {
          select: { productId: true, price: true, quantity: true, product: { select: { name: true } } },
        },
      },
    })) as OrderForConversion | null
  } catch (e) {
    logger.error('[conversions] no se pudo leer la orden', { orderId, error: String(e) })
    return
  }
  if (!order) return

  const value = order.total // en PESOS (Order.total)
  const eventId = `purchase-${order.id}`
  const eventTime = Math.floor(Date.now() / 1000)
  const emailHash = hash(order.customerEmail)
  const phoneHash = hash(normalizePhone(order.customerPhone))

  const results = await Promise.allSettled([
    sendGA4(order, value, eventId),
    sendMetaCAPI(order, value, eventId, eventTime, emailHash, phoneHash),
    sendTikTok(order, value, eventId, eventTime, emailHash, phoneHash),
  ])

  results.forEach((r, i) => {
    const platform = ['GA4', 'Meta CAPI', 'TikTok'][i]
    if (r.status === 'rejected') logger.error(`[conversions] ${platform} falló`, { orderId, error: String(r.reason) })
  })
}

// ── GA4 Measurement Protocol ────────────────────────────────────────────────
async function sendGA4(order: OrderForConversion, value: number, eventId: string) {
  if (!GA4_API_SECRET) return
  // client_id sintético estable por orden. GA4 dedupe la compra por transaction_id,
  // así que aunque no empalme con la sesión, no se duplica con el evento client-side.
  const clientId = crypto.createHash('md5').update(order.id).digest('hex').slice(0, 16) + '.' + Math.floor(eventTimeFrom(order))
  const body = {
    client_id: clientId,
    non_personalized_ads: false,
    events: [
      {
        name: 'purchase',
        params: {
          transaction_id: order.id,
          value,
          currency: CURRENCY,
          items: order.items.map((it) => ({
            item_id: it.productId,
            item_name: it.product?.name ?? 'Producto',
            price: it.price,
            quantity: it.quantity,
          })),
        },
      },
    ],
  }
  const url = `https://www.google-analytics.com/mp/collect?measurement_id=${GA4_MEASUREMENT_ID}&api_secret=${GA4_API_SECRET}`
  await fetchJson(url, body)
}
function eventTimeFrom(order: OrderForConversion) {
  // Valor estable derivado del id (evita depender de la hora exacta para el client_id).
  return parseInt(crypto.createHash('md5').update(order.orderNumber).digest('hex').slice(0, 8), 16)
}

// ── Meta Conversions API ────────────────────────────────────────────────────
async function sendMetaCAPI(
  order: OrderForConversion,
  value: number,
  eventId: string,
  eventTime: number,
  emailHash?: string,
  phoneHash?: string,
) {
  if (!META_CAPI_TOKEN) return
  const body = {
    data: [
      {
        event_name: 'Purchase',
        event_time: eventTime,
        event_id: eventId, // dedup con el pixel client-side
        action_source: 'website',
        event_source_url: `${SITE}/checkout/exito`,
        user_data: {
          ...(emailHash ? { em: [emailHash] } : {}),
          ...(phoneHash ? { ph: [phoneHash] } : {}),
        },
        custom_data: {
          currency: CURRENCY,
          value,
          order_id: order.orderNumber,
          content_type: 'product',
          contents: order.items.map((it) => ({ id: it.productId, quantity: it.quantity, item_price: it.price })),
        },
      },
    ],
  }
  const url = `https://graph.facebook.com/v19.0/${META_PIXEL_ID}/events?access_token=${META_CAPI_TOKEN}`
  await fetchJson(url, body)
}

// ── TikTok Events API ───────────────────────────────────────────────────────
async function sendTikTok(
  order: OrderForConversion,
  value: number,
  eventId: string,
  eventTime: number,
  emailHash?: string,
  phoneHash?: string,
) {
  if (!TIKTOK_EVENTS_TOKEN) return
  const body = {
    event_source: 'web',
    event_source_id: TIKTOK_PIXEL_ID,
    data: [
      {
        event: 'CompletePayment',
        event_time: eventTime,
        event_id: eventId, // dedup con el pixel client-side
        user: {
          ...(emailHash ? { email: emailHash } : {}),
          ...(phoneHash ? { phone: phoneHash } : {}),
        },
        properties: {
          currency: CURRENCY,
          value,
          content_type: 'product',
          contents: order.items.map((it) => ({
            content_id: it.productId,
            content_name: it.product?.name ?? 'Producto',
            quantity: it.quantity,
            price: it.price,
          })),
        },
        page: { url: `${SITE}/checkout/exito` },
      },
    ],
  }
  await fetchJson('https://business-api.tiktok.com/open_api/v1.3/event/track/', body, {
    'Access-Token': TIKTOK_EVENTS_TOKEN,
  })
}

async function fetchJson(url: string, body: unknown, extraHeaders?: Record<string, string>) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(extraHeaders ?? {}) },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`HTTP ${res.status} ${text.slice(0, 200)}`)
  }
}
