// lib/utils/pricing.ts — Cuotas Argentina.
// El negocio NO ofrece cuotas "sin interés" → CERO costo para el negocio. El
// interés de las cuotas lo aplica Mercado Pago / el banco y se muestra en el
// checkout de MP. La web muestra el precio CONTADO + "hasta 12 cuotas con tarjeta"
// (SIN monto por cuota, porque el interés lo define el banco). Cero recargos inventados.
import { formatARS } from './currency'

export const MAX_CUOTAS = 12
export const TEXTO_CUOTAS = `Hasta ${MAX_CUOTAS} cuotas con tarjeta`

/**
 * Compat: se mantiene la config pero SIN recargo (todo 0). No infla precios.
 * El detalle de cuotas e interés lo maneja Mercado Pago en su checkout.
 */
export const CUOTAS_CONFIG = {
  3: { recargo: 0, label: '3 cuotas' },
  6: { recargo: 0, label: '6 cuotas' },
  9: { recargo: 0, label: '9 cuotas' },
  12: { recargo: 0, label: '12 cuotas' },
} as const

export type CuotasOption = keyof typeof CUOTAS_CONFIG

export interface CuotaCalculation {
  cuotas: number
  precioTotal: number
  precioCuota: number
  recargo: number
  recargoPercentage: string
  label: string
  formatted: {
    precioTotal: string
    precioCuota: string
    recargo: string
  }
}

/** Calcula la cuota SIN recargo (precioTotal = contado). */
export function calcularPrecioCuotas(
  precioBase: number,
  cuotas: CuotasOption,
): CuotaCalculation {
  const precioTotal = precioBase
  const precioCuota = precioTotal / cuotas
  return {
    cuotas,
    precioTotal,
    precioCuota,
    recargo: 0,
    recargoPercentage: '0%',
    label: CUOTAS_CONFIG[cuotas].label,
    formatted: {
      precioTotal: formatARS(precioTotal),
      precioCuota: formatARS(precioCuota),
      recargo: formatARS(0),
    },
  }
}

export function calcularTodasLasCuotas(precioBase: number): CuotaCalculation[] {
  return Object.keys(CUOTAS_CONFIG).map((cuotas) =>
    calcularPrecioCuotas(precioBase, Number(cuotas) as CuotasOption),
  )
}

export function getMejorCuota(precioBase: number): CuotaCalculation {
  return calcularPrecioCuotas(precioBase, 3)
}

export function formatPrecioContado(precio: number): string {
  return formatARS(precio)
}

/** Texto honesto de cuotas (sin monto: el interés lo pone Mercado Pago / el banco). */
export function getTextoPromocional(_precioBase?: number): string {
  return TEXTO_CUOTAS
}
