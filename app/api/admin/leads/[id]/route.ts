// app/api/admin/leads/[id]/route.ts — Marca una consulta como contactada / sin contactar.
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { guardAdmin } from '@/lib/admin/guard'

export const runtime = 'nodejs'

const Schema = z.object({ contacted: z.boolean() })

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
    await prisma.lead.update({
      where: { id },
      data: { contactedAt: data.contacted ? new Date() : null },
    })
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('[admin] marcar lead', e)
    return NextResponse.json({ error: 'No se pudo guardar.' }, { status: 500 })
  }
}
