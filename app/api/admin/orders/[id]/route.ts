// app/api/admin/orders/[id]/route.ts — Actualiza el estado de envío de un pedido (admin).
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { guardAdmin } from '@/lib/admin/guard'

export const runtime = 'nodejs'

const ORDER_STATUSES = ['pending', 'preparing', 'shipped', 'delivered', 'cancelled'] as const

const Schema = z.object({
  status: z.enum(ORDER_STATUSES),
  trackingNumber: z.string().max(120).optional().default(''),
  carrier: z.string().max(80).optional().default(''),
})

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const denied = await guardAdmin(req)
  if (denied) return denied

  const { id } = await ctx.params
  let data: z.infer<typeof Schema>
  try {
    data = Schema.parse(await req.json())
  } catch {
    return NextResponse.json({ error: 'Datos inválidos.' }, { status: 400 })
  }

  try {
    await prisma.order.update({
      where: { id },
      data: {
        status: data.status,
        trackingNumber: data.trackingNumber || null,
        carrier: data.carrier || null,
        deliveredAt: data.status === 'delivered' ? new Date() : null,
      },
    })
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('[admin] actualizar pedido', e)
    return NextResponse.json({ error: 'No se pudo guardar.' }, { status: 500 })
  }
}
