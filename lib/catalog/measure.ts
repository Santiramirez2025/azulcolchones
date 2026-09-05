// lib/catalog/measure.ts — Helpers puros de medidas/slug (usables en server y cliente).

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\./g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

/** "190×140" → {length:190, width:140}. Acepta x/X/× como separador. */
export function parseMeasure(measure: string): { length: number; width: number } {
  const m = measure.replace(/\s/g, '').split(/[×xX]/)
  const length = Number.parseInt(m[0] ?? '', 10)
  const width = Number.parseInt(m[1] ?? '', 10)
  return {
    length: Number.isFinite(length) ? length : 0,
    width: Number.isFinite(width) ? width : 0,
  }
}

/** Plaza derivada de la medida (según lista Piero). */
export function plazaFor(measure: string): string {
  const map: Record<string, string> = {
    '190×80': '1pl',
    '190×90': '1pl',
    '190×100': '1pl',
    '190×130': '1½',
    '190×140': '2pl',
    '190×160': '2pl',
    '200×80': '1pl',
    '200×90': '1pl',
    '200×100': '1pl',
    '200×160': 'Queen',
    '200×180': 'Queen XL',
    '200×200': 'King',
  }
  const norm = measure.replace(/\s/g, '').replace(/[xX]/, '×')
  if (map[norm]) return map[norm]
  const { length, width } = parseMeasure(measure)
  if (width === 130) return '1½'
  if (width === 140) return '2pl'
  if (width === 160) return length >= 200 ? 'Queen' : '2pl'
  if (width === 180) return 'Queen XL'
  if (width >= 200) return 'King'
  return '1pl'
}

/** Normaliza el separador a "×" para guardar consistente. */
export function normalizeMeasure(measure: string): string {
  return measure.replace(/\s/g, '').replace(/[xX]/, '×')
}
