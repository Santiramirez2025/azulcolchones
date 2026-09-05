'use client'
// Dispara el evento Purchase de Meta Pixel una vez, al confirmarse la compra.
import { useEffect, useRef } from 'react'
import { trackPurchase } from '@/lib/pixel'
import { trackPurchase as trackPurchaseFunnel } from '@/lib/funnel'

export interface PurchaseTrackerProps {
  value: number
  orderId: string
  contents: { id: string; quantity: number; item_price: number }[]
}

export default function PurchaseTracker({ value, orderId, contents }: PurchaseTrackerProps) {
  const fired = useRef(false)
  useEffect(() => {
    if (fired.current) return
    fired.current = true
    // Meta Purchase (con dedup por orden).
    trackPurchase({ value, orderId, contents, numItems: contents.length })
    // GA4 purchase + TikTok CompletePayment.
    trackPurchaseFunnel({
      orderId,
      total: value,
      items: contents.map((c) => ({ id: c.id, name: c.id, price: c.item_price, quantity: c.quantity })),
    })
  }, [value, orderId, contents])
  return null
}
