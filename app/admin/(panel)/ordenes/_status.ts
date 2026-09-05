// Estados de envío y pago de un pedido, con etiqueta en español y color.
export const ORDER_STATUS_META: Record<string, { label: string; badge: string }> = {
  pending: { label: 'Pendiente', badge: 'bg-amber-500/15 text-amber-300' },
  preparing: { label: 'En preparación', badge: 'bg-blue-500/15 text-blue-300' },
  shipped: { label: 'Enviado', badge: 'bg-violet-500/15 text-violet-300' },
  delivered: { label: 'Entregado', badge: 'bg-emerald-500/15 text-emerald-300' },
  cancelled: { label: 'Cancelado', badge: 'bg-red-500/15 text-red-300' },
}

export const ORDER_STATUS_ORDER = ['pending', 'preparing', 'shipped', 'delivered', 'cancelled'] as const

export function orderStatusMeta(status: string) {
  return ORDER_STATUS_META[status] ?? { label: status, badge: 'bg-zinc-700/40 text-zinc-300' }
}

export function paymentMeta(status: string): { label: string; badge: string } {
  const map: Record<string, { label: string; badge: string }> = {
    paid: { label: 'Pagado', badge: 'bg-emerald-500/15 text-emerald-300' },
    pending: { label: 'Pendiente', badge: 'bg-amber-500/15 text-amber-300' },
    failed: { label: 'Rechazado', badge: 'bg-red-500/15 text-red-300' },
  }
  return map[status] ?? { label: status, badge: 'bg-zinc-700/40 text-zinc-300' }
}
