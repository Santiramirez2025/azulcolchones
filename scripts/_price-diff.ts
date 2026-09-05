// One-off (read-only): compara la lista VENTA del PDF (julio 2026) contra la DB.
import { PrismaClient } from '@prisma/client'
import fs from 'node:fs'
const p = new PrismaClient()

const TXT = process.argv[2]
const raw = fs.readFileSync(TXT, 'utf8')

// PDF header (normalizado, MAYÚS sin acentos) → nombre exacto en la DB.
const NAME_MAP: Record<string, string> = {
  'SMART TECH ESPUMA': 'Smart Tech Espuma',
  'SMART TECH RESORTES': 'Smart Tech Resortes',
  'SOMMIER SMART TECH': 'Sommier Smart Tech',
  'MAX TECH ESPUMA': 'Max Tech Espuma',
  'MAX TECH RESORTES': 'Max Tech Resortes',
  'SOMMIER LE': 'Sommier LE',
  'MEDITARE EP': 'Meditare EuroPillow',
  'SOMMIER SOGNARE': 'Sommier Sognare',
  'NIRVANA 2.0': 'Nirvana 2.0',
  'SOMMIER GREY': 'Sommier Grey',
  'REGNO CON PILLOW': 'Regno con Pillow',
  'DREAM TECH ESPUMA EP': 'Dream Tech Espuma EP',
  'DREAM TECH RESORTES PT': 'Dream Tech Resortes PT',
  'SOMMIER EXCLUSIVO': 'Sommier Exclusivo',
  'DREAM FIT I POCKET': 'Dream Fit I Pocket',
  'DREAM FIT II FOAM': 'Dream Fit II Foam',
  'DREAM FIT FOAM': 'Dream Fit Foam',
  'DREAM FIT POCKET': 'Dream Fit Pocket',
  'SOMMIER DREAM FIT': 'Sommier Dream Fit',
  'COLCHON NAMASTE': 'Namaste',
  'COLCHON MONTREAUX PILLOW TOP': 'Montreaux Pillow Top',
  'MONTREAUX': 'Montreaux',
  'COLCHON REGNO': 'Regno',
  'COLCHON SONNO EURO PILLOW': 'Sonno EuroPillow',
  'VISCO DREAM FIT CLASICA': 'Almohada Visco Dream Fit Clásica',
  'VISCO DREAM FIT CERVICAL': 'Almohada Visco Dream Fit Cervical',
  'VISCO DREAM TECH': 'Almohada Visco Dream Tech',
  'MICRO MAX TECH ROLLO': 'Almohada Micro Max Tech Rollo',
  'FIBRA SMART TECH PLUS': 'Almohada Fibra Smart Tech Plus',
  'MICRO MAX TECH NUCLEO': 'Almohada Micro Max Tech Núcleo',
  'FIBRA SMART TECH CONFORT': 'Almohada Fibra Smart Tech Confort',
  'CUATRO ELASTICOS': 'Procol 4 Elásticos',
  'LATERAL DE SABANA': 'Cubre Lateral',
}
// Secciones del PDF que NO están en la DB (productos nuevos → solo se listan).
const KEYS = Object.keys(NAME_MAP).sort((a, b) => b.length - a.length) // más largo primero

const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .replace(/\s+/g, ' ')
    .trim()

const baseMeasure = (m: string) => {
  const mm = m.replace(/×/g, 'x').toLowerCase().match(/(\d{2,3})x0*(\d{2,3})/)
  return mm ? `${parseInt(mm[1])}x${parseInt(mm[2])}` : m
}

// Parseo del PDF → { dbName: { baseMeasure: venta } }
const pdf: Record<string, Record<string, number>> = {}
const unmappedSections = new Set<string>()
let current: string | null = null
for (const line of raw.split('\n')) {
  const t = line.trim()
  if (!t) continue
  const tokens = t.split(/\s+/)
  const measRe = /^\d{2,3}[Xx]0*\d{2,3}([Xx]\d{2,3})?$/
  if (measRe.test(tokens[0])) {
    // fila de datos: venta = primer token 100% numérico de >=4 dígitos
    const venta = tokens.slice(1).find((x) => /^\d{4,}$/.test(x))
    if (current && venta) {
      const bm = baseMeasure(tokens[0])
      ;(pdf[current] ||= {})[bm] = parseInt(venta)
    }
    continue
  }
  // ¿header? buscamos la key más larga con la que empiece la línea normalizada
  const n = norm(t)
  const key = KEYS.find((k) => n.startsWith(k))
  if (key) {
    current = NAME_MAP[key]
  } else if (/^[A-ZÁÉÍÓÚÑ0-9.\-–]/.test(t) && !/CUOTAS|VENTA|DENSIDAD|kg|Negro|jackard|Cuero|^Lista|Vigencia|ALMOHADAS|PROTECTORES/i.test(t) && tokens.length <= 5 && !/^\d/.test(t)) {
    // posible sección nueva no mapeada
    unmappedSections.add(t)
    current = '__NEW__'
  }
}

async function main() {
  const prods = await p.product.findMany({
    where: { isActive: true, category: { not: 'combos' } },
    select: { name: true, variants: { select: { measure: true, price: true } } },
    orderBy: { name: 'asc' },
  })

  let changed = 0, same = 0
  const noMatch: string[] = []
  const changes: string[] = []

  for (const pr of prods) {
    const map = pdf[pr.name]
    for (const v of pr.variants) {
      if (v.measure == null) continue
      const bm = baseMeasure(v.measure)
      const old = Math.round(v.price / 100)
      const nw = map?.[bm]
      if (nw == null) {
        noMatch.push(`${pr.name} ${v.measure} (DB $${old.toLocaleString('es-AR')})`)
        continue
      }
      if (nw === old) { same++; continue }
      changed++
      const pct = (((nw - old) / old) * 100).toFixed(1)
      changes.push(`${pr.name}\t${v.measure}\t${old}\t→ ${nw}\t${pct}%`)
    }
  }

  // PDF measures sin match en DB (tamaños nuevos)
  const dbByName: Record<string, Set<string>> = {}
  for (const pr of prods) dbByName[pr.name] = new Set(pr.variants.filter((v) => v.measure != null).map((v) => baseMeasure(v.measure as string)))
  const pdfExtra: string[] = []
  for (const [name, meas] of Object.entries(pdf)) {
    if (name === '__NEW__') continue
    for (const bm of Object.keys(meas)) {
      if (!dbByName[name]?.has(bm)) pdfExtra.push(`${name} ${bm} (PDF $${meas[bm].toLocaleString('es-AR')})`)
    }
  }

  console.log('===== CAMBIOS DE PRECIO (DB → PDF julio) =====')
  console.log(`Cambian: ${changed} | Iguales: ${same}\n`)
  console.log(changes.sort().join('\n'))
  console.log(`\n===== EN LA DB PERO NO EN EL PDF (${noMatch.length}) =====`)
  console.log(noMatch.sort().join('\n') || '(ninguno)')
  console.log(`\n===== TAMAÑOS EN EL PDF PERO NO EN LA DB (${pdfExtra.length}) =====`)
  console.log(pdfExtra.sort().join('\n') || '(ninguno)')
  console.log(`\n===== SECCIONES DEL PDF NO MAPEADAS / PRODUCTOS NUEVOS =====`)
  console.log([...unmappedSections].join('\n') || '(ninguna)')
}
main().finally(() => p.$disconnect())
