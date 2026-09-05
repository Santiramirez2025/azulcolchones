// lib/admin/guard.ts — Guard defensivo para rutas admin: auth de sesión + CSRF.
// No confía solo en el middleware (defensa en profundidad).
import { NextRequest, NextResponse } from 'next/server'
import { verifySessionToken, ADMIN_COOKIE } from './session'

/**
 * Devuelve una NextResponse de error si la petición NO está autorizada, o null si está OK.
 * - CSRF: en métodos mutadores exige que el header Origin (si viene) sea el mismo host.
 * - Auth: valida la cookie de sesión firmada (no depende solo del matcher del middleware).
 */
export async function guardAdmin(req: NextRequest): Promise<NextResponse | null> {
  const method = req.method.toUpperCase()
  if (method !== 'GET' && method !== 'HEAD') {
    const origin = req.headers.get('origin')
    if (origin) {
      const host = req.headers.get('host')
      let originHost: string | null = null
      try {
        originHost = new URL(origin).host
      } catch {
        originHost = null
      }
      if (!originHost || originHost !== host) {
        return NextResponse.json({ error: 'Origen no permitido.' }, { status: 403 })
      }
    }
  }

  const token = req.cookies.get(ADMIN_COOKIE)?.value ?? ''
  const ok = await verifySessionToken(token, process.env.ADMIN_SESSION_SECRET || '')
  if (!ok) return NextResponse.json({ error: 'No autorizado.' }, { status: 401 })

  return null
}
