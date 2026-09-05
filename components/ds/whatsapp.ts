// components/ds/whatsapp.ts — Fuente única para armar links de WhatsApp.
// El número canónico y los mensajes viven en lib/constants. La conversión se
// trackea sola: BehaviorTracker escucha (listener delegado) cualquier <a href>
// que matchee /wa\.me|whatsapp/i y usa el TEXTO del link como label. Por eso
// SIEMPRE renderizamos un <a href="https://wa.me/..."> con texto claro.
import { WHATSAPP_MESSAGES } from '@/lib/constants'

// Número en formato API (sin +, sin espacios). Coincide con SITE_CONFIG.social.whatsapp.
export const WA_NUMBER = '5493534096566'

/** Arma la URL de WhatsApp con un mensaje pre-cargado opcional. */
export function waLink(message?: string): string {
  const base = `https://wa.me/${WA_NUMBER}`
  const text = (message ?? '').trim()
  return text ? `${base}?text=${encodeURIComponent(text)}` : base
}

/** Mensaje pre-armado por producto (reusa el copy de lib/constants). */
export function waProductMessage(productName: string): string {
  return WHATSAPP_MESSAGES.product(productName)
}

export const WA_DEFAULT_MESSAGE = WHATSAPP_MESSAGES.general
