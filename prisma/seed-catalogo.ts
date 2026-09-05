/**
 * ============================================================================
 * SEED CATÁLOGO AZUL COLCHONES — Lista Exclusivos Piero · Vigencia JUNIO 2026
 * ============================================================================
 * Precios en ARS (columna VENTA) → se guardan en CENTAVOS (×100).
 * Idempotente: upsert por slug. Desactiva productos que no estén en esta lista.
 *
 *   npm run db:seed:catalogo
 * ============================================================================
 */
import { PrismaClient, Prisma } from '@prisma/client'
import fs from 'node:fs'
import path from 'node:path'

const prisma = new PrismaClient()

const ARS = (pesos: number) => Math.round(pesos * 100) // → centavos

// PVP sugerido Piero = precio directo de fábrica + 30% (tachado honesto).
const PVP_MARKUP = 1.3
const pvp = (priceCents: number) => Math.round(priceCents * PVP_MARKUP)

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\./g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

/** "190×140" → {length:190, width:140}. */
function parseMeasure(measure: string): { length: number; width: number } {
  const m = measure.replace(/\s/g, '').split('×')
  const length = Number.parseInt(m[0] ?? '', 10)
  const width = Number.parseInt(m[1] ?? '', 10)
  return { length: Number.isFinite(length) ? length : 0, width: Number.isFinite(width) ? width : 0 }
}

/** Plaza derivada de la medida (según lista Piero). */
function plazaFor(measure: string): string {
  const { length, width } = parseMeasure(measure)
  if (width === 130) return '1½'
  if (width === 140 || width === 160) return length >= 200 ? (width === 160 ? 'Queen' : '2pl') : '2pl'
  if (width === 180) return 'Queen XL'
  if (width === 200) return 'King'
  if (length >= 200 && width === 160) return 'Queen'
  return '1pl' // 80 / 90 / 100
}
// Nota: 200×160 → Queen, 190×140/160 → 2pl, manejado abajo con overrides explícitos.
function plaza(measure: string): string {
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
  return map[measure] ?? plazaFor(measure)
}

// ── Imágenes en /public/images por prefijo (los nuevos se suben desde el panel) ──
const IMG_PREFIX: Record<string, string> = {
  'meditare-europillow': 'meditare-ep',
  'sonno-europillow': 'sonno-ep',
  'nirvana-20': 'nirvana',
  namaste: 'namaste',
  regno: 'regno',
  'regno-con-pillow': 'regno-pillow',
  montreaux: 'montreaux',
  'montreaux-pillow-top': 'montreaux-pillow',
  'dream-fit-pocket': 'dreamfit-pocket',
  'dream-fit-foam': 'dreamfit-foam',
  'dream-fit-i-pocket': 'dreamfit-pocket',
  'dream-fit-ii-foam': 'dreamfit-foam',
  'sommier-grey': 'sommier-grey',
  'sommier-sognare': 'sommier-sognare',
  'sommier-exclusivo': 'sommier-exclusivo',
  'sommier-dream-fit': 'sommier-dreamfit',
  'procol-4-elasticos': 'protector',
  'cubre-lateral': 'protector-lateral',
  'almohada-visco-dream-fit-clasica': 'almohada-visco-clasica',
  'almohada-visco-dream-fit-cervical': 'almohada-visco-cervical',
  'almohada-visco-dream-tech': 'almohada-visco-tech',
  'almohada-micro-max-tech-rollo': 'almohada-micro-rollo',
  'almohada-micro-max-tech-nucleo': 'almohada-micro-nucleo',
  'almohada-fibra-smart-tech-plus': 'almohada-fibra-plus',
  'almohada-fibra-smart-tech-confort': 'almohada-fibra-confort',
}

const IMAGES_DIR = path.join(process.cwd(), 'public', 'images')
let _imgCache: string[] | null = null
function listImages(): string[] {
  if (_imgCache) return _imgCache
  try {
    _imgCache = fs.readdirSync(IMAGES_DIR)
  } catch {
    _imgCache = []
  }
  return _imgCache
}
function imagesForSlug(slug: string): string[] {
  const prefix = IMG_PREFIX[slug]
  if (!prefix) return []
  const re = new RegExp(`^${prefix}(-[a-z0-9]+)?\\.jpg$`, 'i')
  return listImages()
    .filter((f) => re.test(f))
    .sort()
    .map((f) => `/images/${f}`)
}

// [ medida, precioVENTA ]
type Row = [string, number]

interface ProductSeed {
  name: string
  slug?: string
  category: 'colchones' | 'sommiers' | 'protectores' | 'almohadas' | 'combos'
  subtitle: string
  description: string
  line?: 'entrada' | 'media' | 'premium' | 'ultra'
  springType?: 'espuma' | 'resorte-continuo' | 'pocket'
  densityKgM3?: number
  supportKg?: number
  height: number
  pillowTop?: boolean
  bajoPedido?: boolean
  warranty?: number
  isBestSeller?: boolean
  isFeatured?: boolean
  badge?: string
  highlights?: string[]
  rows: Row[]
}

// ============================================================================
// CATEGORÍAS
// ============================================================================
const CATEGORIES = [
  { name: 'Combos', slug: 'combos', emoji: '🎁', order: 0 },
  { name: 'Colchones', slug: 'colchones', emoji: '🛏️', order: 1 },
  { name: 'Sommiers', slug: 'sommiers', emoji: '📦', order: 2 },
  { name: 'Protectores', slug: 'protectores', emoji: '🛡️', order: 3 },
  { name: 'Almohadas', slug: 'almohadas', emoji: '💤', order: 4 },
]

// ============================================================================
// COLCHONES
// ============================================================================
const COLCHONES: ProductSeed[] = [
  {
    name: 'Smart Tech Espuma',
    category: 'colchones',
    subtitle: 'Espuma 25 kg/m³ · Soporte hasta 85 kg',
    description: 'Colchón de espuma Smart Tech, densidad 25 kg/m³. Soporte recomendado hasta 85 kg. Línea de entrada Piero.',
    line: 'entrada',
    springType: 'espuma',
    densityKgM3: 25,
    supportKg: 85,
    height: 21,
    highlights: ['Espuma 25 kg/m³', 'Hasta 85 kg'],
    rows: [
      ['190×80', 245231],
      ['190×90', 272592],
      ['190×100', 300167],
      ['190×140', 411269],
    ],
  },
  {
    name: 'Smart Tech Resortes',
    category: 'colchones',
    subtitle: 'Resortes Ultra Coil · 26 cm',
    description: 'Colchón de resortes Ultra Coil continuos Smart Tech, 26 cm. Línea de entrada Piero.',
    line: 'entrada',
    springType: 'resorte-continuo',
    height: 26,
    highlights: ['Resortes Ultra Coil', '26 cm'],
    rows: [
      ['190×80', 321045],
      ['190×90', 333624],
      ['190×100', 361801],
      ['190×140', 486732],
      ['200×160', 542445],
    ],
  },
  {
    name: 'Max Tech Espuma',
    category: 'colchones',
    subtitle: 'Espuma 30 kg/m³ · 27 cm',
    description: 'Colchón de espuma Max Tech, densidad 30 kg/m³, 27 cm. Línea media Piero.',
    line: 'media',
    springType: 'espuma',
    densityKgM3: 30,
    height: 27,
    highlights: ['Espuma 30 kg/m³', '27 cm'],
    rows: [
      ['190×140', 568351],
      ['200×160', 645196],
      ['200×200', 773139],
    ],
  },
  {
    name: 'Max Tech Resortes',
    category: 'colchones',
    subtitle: 'Resortes Pocket · 30 cm',
    description: 'Colchón de resortes Pocket Max Tech, 30 cm. Línea media Piero.',
    line: 'media',
    springType: 'pocket',
    height: 30,
    highlights: ['Resortes Pocket', '30 cm'],
    rows: [
      ['190×140', 894956],
      ['200×160', 1120397],
      ['200×200', 1291700],
    ],
  },
  {
    name: 'Meditare EuroPillow',
    category: 'colchones',
    subtitle: 'Espuma · Euro Pillow',
    description: 'Colchón de espuma con Euro Pillow, 23 cm. Línea de entrada Piero.',
    line: 'entrada',
    springType: 'espuma',
    height: 23,
    pillowTop: true,
    highlights: ['Euro Pillow', '23 cm'],
    rows: [
      ['190×80', 272480],
      ['190×90', 302880],
      ['190×100', 333519],
      ['190×130', 424674],
      ['190×140', 456965],
    ],
  },
  {
    name: 'Nirvana 2.0',
    category: 'colchones',
    subtitle: 'Espuma alta densidad · Soporte hasta 120 kg',
    description: 'Colchón de espuma de alta densidad Nirvana 2.0. La mejor opción para persona de mayor peso en 1 plaza: la espuma compacta distribuye mejor el peso.',
    line: 'media',
    springType: 'espuma',
    densityKgM3: 35,
    supportKg: 120,
    height: 25,
    highlights: ['Alta densidad', 'Hasta 120 kg', 'Sin resortes'],
    rows: [
      ['190×80', 467894],
      ['190×90', 521458],
      ['190×100', 592499],
      ['190×140', 792517],
      ['200×160', 1010106],
      ['200×180', 1111117],
      ['200×200', 1200022],
    ],
  },
  {
    name: 'Regno',
    category: 'colchones',
    subtitle: 'Resortes · Soporte superior',
    description: 'Colchón de resortes Regno con soporte superior, 27 cm.',
    line: 'media',
    springType: 'resorte-continuo',
    height: 27,
    highlights: ['Resortes', 'Soporte superior'],
    rows: [
      ['190×80', 394729],
      ['190×140', 608332],
    ],
  },
  {
    name: 'Regno con Pillow',
    category: 'colchones',
    subtitle: 'Resortes + Pillow · 29 cm',
    description: 'Colchón Regno con Pillow Top, resortes, 29 cm.',
    line: 'media',
    springType: 'resorte-continuo',
    height: 29,
    pillowTop: true,
    highlights: ['Resortes + Pillow', '29 cm'],
    rows: [
      ['190×140', 764073],
      ['200×160', 876532],
      ['200×180', 971958],
      ['200×200', 1066489],
    ],
  },
  {
    name: 'Sonno EuroPillow',
    category: 'colchones',
    subtitle: 'Resortes Ultra Coil · Euro Pillow',
    description: 'Colchón de resortes Ultra Coil con Euro Pillow, 26 cm. El más vendido.',
    line: 'entrada',
    springType: 'resorte-continuo',
    height: 26,
    pillowTop: true,
    isBestSeller: true,
    isFeatured: true,
    badge: 'Más vendido',
    highlights: ['Resortes Ultra Coil', 'Euro Pillow', 'Más vendido'],
    rows: [
      ['190×90', 416382],
      ['190×100', 451549],
      ['190×130', 571611],
      ['190×140', 620535],
      ['190×160', 677003],
    ],
  },
  {
    name: 'Namaste',
    category: 'colchones',
    subtitle: 'Espuma · Firme',
    description: 'Colchón de espuma Namaste, firme, 24 cm.',
    line: 'entrada',
    springType: 'espuma',
    height: 24,
    highlights: ['Espuma', 'Firme'],
    rows: [['200×160', 714312]],
  },
  {
    name: 'Dream Tech Espuma EP',
    category: 'colchones',
    subtitle: 'Espuma 30 kg/m³ · Euro Pillow · 32 cm',
    description: 'Colchón Dream Tech de espuma 30 kg/m³ con Euro Pillow, 32 cm. Línea premium.',
    line: 'premium',
    springType: 'espuma',
    densityKgM3: 30,
    height: 32,
    pillowTop: true,
    highlights: ['Espuma 30 kg/m³', 'Euro Pillow', '32 cm'],
    rows: [
      ['190×80', 733643],
      ['190×140', 1065817],
      ['200×160', 1206025],
      ['200×180', 1323973],
      ['200×200', 1424931],
    ],
  },
  {
    name: 'Dream Tech Resortes PT',
    category: 'colchones',
    subtitle: 'Resortes Pocket · Pillow Top · Hasta 130 kg',
    description: 'Colchón Dream Tech de resortes Pocket con Pillow Top, 36 cm. Soporte hasta 130 kg. Línea premium.',
    line: 'premium',
    springType: 'pocket',
    supportKg: 130,
    height: 36,
    pillowTop: true,
    highlights: ['Resortes Pocket', 'Pillow Top', 'Hasta 130 kg'],
    rows: [
      ['190×80', 838972],
      ['190×140', 1218782],
      ['200×160', 1485178],
      ['200×180', 1593476],
      ['200×200', 1690117],
    ],
  },
  {
    name: 'Montreaux',
    category: 'colchones',
    subtitle: 'Resortes Pocket · 30 cm · Premium',
    description: 'Colchón Montreaux con resortes Pocket, 30 cm. Línea premium.',
    line: 'premium',
    springType: 'pocket',
    supportKg: 130,
    height: 30,
    highlights: ['Resortes Pocket', 'Premium'],
    rows: [
      ['190×140', 970186],
      ['200×160', 1217248],
      ['200×180', 1302007],
      ['200×200', 1379923],
    ],
  },
  {
    name: 'Montreaux Pillow Top',
    category: 'colchones',
    subtitle: 'Pocket + Pillow Top · 34 cm · Premium',
    description: 'Colchón Montreaux con Pillow Top, resortes Pocket, 34 cm. Línea premium.',
    line: 'premium',
    springType: 'pocket',
    supportKg: 130,
    height: 34,
    pillowTop: true,
    isFeatured: true,
    badge: 'Destacado',
    highlights: ['Pocket + Pillow Top', 'Premium'],
    rows: [
      ['190×140', 1314373],
      ['200×160', 1601662],
      ['200×180', 1718454],
      ['200×200', 1822675],
    ],
  },
  {
    name: 'Dream Fit I Pocket',
    category: 'colchones',
    subtitle: 'Resortes Pocket · Ultra premium',
    description: 'Colchón Dream Fit I con resortes Pocket, 33 cm. Ultra premium. Bajo pedido: consultar stock.',
    line: 'ultra',
    springType: 'pocket',
    height: 33,
    pillowTop: true,
    bajoPedido: true,
    highlights: ['Resortes Pocket', 'Ultra premium'],
    rows: [
      ['190×140', 1432177],
      ['200×160', 1640063],
      ['200×200', 1930887],
    ],
  },
  {
    name: 'Dream Fit II Foam',
    category: 'colchones',
    subtitle: 'Espuma 35 kg/m³ · Ultra premium',
    description: 'Colchón Dream Fit II de espuma 35 kg/m³, 33 cm. Ultra premium. Bajo pedido: consultar stock.',
    line: 'ultra',
    springType: 'espuma',
    densityKgM3: 35,
    height: 33,
    bajoPedido: true,
    highlights: ['Espuma 35 kg/m³', 'Ultra premium'],
    rows: [
      ['190×140', 1406302],
      ['200×160', 1633164],
      ['200×200', 1949710],
    ],
  },
  {
    name: 'Dream Fit Foam',
    category: 'colchones',
    subtitle: 'Espuma ultra premium · 32 cm',
    description: 'Colchón Dream Fit Foam de espuma, 32 cm. Ultra premium. Bajo pedido: consultar stock.',
    line: 'ultra',
    springType: 'espuma',
    height: 32,
    bajoPedido: true,
    highlights: ['Espuma ultra premium', '32 cm'],
    rows: [
      ['190×140', 1534862],
      ['200×160', 1817907],
      ['200×200', 2068759],
    ],
  },
  {
    name: 'Dream Fit Pocket',
    category: 'colchones',
    subtitle: 'Resortes Pocket · Ultra premium · 35 cm',
    description: 'Colchón Dream Fit Pocket con resortes Pocket, 35 cm. Ultra premium. Bajo pedido: consultar stock.',
    line: 'ultra',
    springType: 'pocket',
    height: 35,
    pillowTop: true,
    bajoPedido: true,
    highlights: ['Resortes Pocket', 'Ultra premium', '35 cm'],
    rows: [
      ['190×140', 1580393],
      ['200×160', 1819838],
      ['200×200', 2070957],
    ],
  },
]

// ============================================================================
// SOMMIERS
// ============================================================================
const SOMMIERS: ProductSeed[] = [
  {
    name: 'Sommier Smart Tech',
    category: 'sommiers',
    subtitle: 'Base sommier Piero',
    description: 'Base sommier Smart Tech, combo oficial de la línea Smart Tech.',
    height: 20,
    rows: [
      ['190×80', 175615],
      ['190×90', 184252],
      ['190×100', 198647],
      ['190×140', 233194],
      ['200×80', 197126],
    ],
  },
  {
    name: 'Sommier LE',
    category: 'sommiers',
    subtitle: 'Base sommier Piero',
    description: 'Base sommier LE, combo oficial de la línea Max Tech.',
    height: 20,
    rows: [
      ['190×140', 245529],
      ['200×80', 197349],
      ['200×100', 214231],
    ],
  },
  {
    name: 'Sommier Sognare',
    category: 'sommiers',
    subtitle: 'Base sommier Piero',
    description: 'Base sommier Sognare, combo oficial para Meditare.',
    height: 20,
    rows: [
      ['190×80', 177872],
      ['190×90', 186620],
      ['190×100', 201200],
      ['190×130', 218695],
      ['190×140', 236191],
    ],
  },
  {
    name: 'Sommier Grey',
    category: 'sommiers',
    subtitle: 'Base sommier Piero',
    description: 'Base sommier Grey, combo oficial para Nirvana, Regno y Sonno.',
    height: 20,
    rows: [
      ['190×80', 173039],
      ['190×90', 185146],
      ['190×100', 203036],
      ['190×140', 229407],
      ['200×80', 184059],
      ['200×90', 191315],
      ['200×100', 203520],
    ],
  },
  {
    name: 'Sommier Exclusivo',
    category: 'sommiers',
    subtitle: 'Base sommier Piero',
    description: 'Base sommier Exclusivo, combo oficial para Montreaux y Dream Tech.',
    height: 20,
    rows: [
      ['190×140', 229899],
      ['200×80', 198011],
      ['200×90', 203020],
      ['200×100', 225309],
    ],
  },
  {
    name: 'Sommier Dream Fit',
    category: 'sommiers',
    subtitle: 'Base sommier Piero · Bajo pedido',
    description: 'Base sommier Dream Fit, combo oficial para la línea Dream Fit. Bajo pedido.',
    height: 10,
    bajoPedido: true,
    rows: [
      ['190×140', 436080],
      ['200×80', 375593],
      ['200×100', 394778],
    ],
  },
]

// ============================================================================
// PROTECTORES (garantía 0)
// ============================================================================
const PROTECTORES: ProductSeed[] = [
  {
    name: 'Procol 4 Elásticos',
    category: 'protectores',
    subtitle: 'Cubre colchón impermeable · 4 elásticos',
    description: 'Cubre colchón Procol con 4 elásticos, impermeable.',
    height: 2,
    warranty: 0,
    rows: [
      ['190×80', 18917],
      ['190×90', 20314],
      ['190×100', 21793],
      ['190×140', 26166],
      ['200×160', 32416],
      ['200×180', 34693],
      ['200×200', 38655],
    ],
  },
  {
    name: 'Cubre Lateral',
    category: 'protectores',
    subtitle: 'Cubre colchón con lateral',
    description: 'Cubre colchón con protección lateral (lateral de sábana).',
    height: 2,
    warranty: 0,
    rows: [
      ['190×80', 36695],
      ['190×90', 37730],
      ['190×100', 39007],
      ['190×140', 44994],
      ['200×160', 70726],
      ['200×180', 76094],
      ['200×200', 91727],
    ],
  },
]

// ============================================================================
// ALMOHADAS (garantía 0). medida cm.
// ============================================================================
const ALMOHADAS: ProductSeed[] = [
  { name: 'Almohada Visco Dream Fit Clásica', category: 'almohadas', subtitle: 'Viscoelástica', description: 'Almohada viscoelástica Dream Fit Clásica.', height: 12, warranty: 0, rows: [['62×40', 203216]] },
  { name: 'Almohada Visco Dream Fit Cervical', category: 'almohadas', subtitle: 'Viscoelástica cervical', description: 'Almohada viscoelástica cervical Dream Fit.', height: 12, warranty: 0, rows: [['57×37', 195418]] },
  { name: 'Almohada Visco Dream Tech', category: 'almohadas', subtitle: 'Viscoelástica tech', description: 'Almohada viscoelástica Dream Tech.', height: 12, warranty: 0, rows: [['70×40', 175647]] },
  { name: 'Almohada Micro Max Tech Rollo', category: 'almohadas', subtitle: 'Micro fibra en rollo', description: 'Almohada Micro Max Tech en rollo.', height: 14, warranty: 0, rows: [['70×50', 124203], ['80×50', 127910], ['90×50', 133678]] },
  { name: 'Almohada Micro Max Tech Núcleo', category: 'almohadas', subtitle: 'Micro fibra con núcleo', description: 'Almohada Micro Max Tech con núcleo.', height: 14, warranty: 0, rows: [['70×40', 167527]] },
  { name: 'Almohada Fibra Smart Tech Plus', category: 'almohadas', subtitle: 'Fibra', description: 'Almohada de fibra Smart Tech Plus.', height: 14, warranty: 0, rows: [['70×50', 65362], ['80×50', 71970]] },
  { name: 'Almohada Fibra Smart Tech Confort', category: 'almohadas', subtitle: 'Fibra', description: 'Almohada de fibra Smart Tech Confort.', height: 12, warranty: 0, rows: [['70×40', 25161], ['80×40', 27454], ['90×40', 26089]] },
]

// ============================================================================
// COMBOS 5 EN 1 (packs promocionales: colchón + sommier + almohada + respaldo + protector)
// Precio = contado. SIN tachado +30% (se maneja aparte en la UI / panel).
// ============================================================================
const COMBO_DESC =
  'Combo 5 en 1: colchón + sommier + almohada + respaldo + protector. Todo el descanso en un solo pack, al mejor precio.'
// Solo 3 combos activos. Los demás (Merit 1/2 plazas, Merit Queen, Oxford) se
// eliminaron: el seed borra de la DB todo lo que no esté en esta lista.
const COMBOS_5EN1: ProductSeed[] = [
  { name: 'Combo Foam 1 plaza', category: 'combos', subtitle: '5 productos en 1 · 1 plaza', description: COMBO_DESC, height: 25, badge: '5 EN 1', isFeatured: true, highlights: ['Colchón + sommier + almohada + respaldo + protector'], rows: [['190×80', 549000]] },
  { name: 'Combo Foam 2 plazas', category: 'combos', subtitle: '5 productos en 1 · 2 plazas', description: COMBO_DESC, height: 25, badge: '5 EN 1', isFeatured: true, highlights: ['Colchón + sommier + almohada + respaldo + protector'], rows: [['190×140', 749000]] },
  { name: 'Combo Smart Tech Queen', category: 'combos', subtitle: '5 productos en 1 · Queen', description: COMBO_DESC, height: 25, badge: '5 EN 1', isFeatured: true, highlights: ['Colchón Smart Tech Resortes + sommier + almohada + respaldo + protector'], rows: [['200×160', 1099000]] },
]

// ============================================================================
// COMBOS OFICIALES colchón → sommier (mapeo confirmado por secciones).
// ============================================================================
const COMBOS: Array<{ mattress: string; sommier: string }> = [
  { mattress: 'smart-tech-espuma', sommier: 'sommier-smart-tech' },
  { mattress: 'smart-tech-resortes', sommier: 'sommier-smart-tech' },
  { mattress: 'max-tech-espuma', sommier: 'sommier-le' },
  { mattress: 'max-tech-resortes', sommier: 'sommier-le' },
  { mattress: 'meditare-europillow', sommier: 'sommier-sognare' },
  { mattress: 'nirvana-20', sommier: 'sommier-grey' },
  { mattress: 'regno', sommier: 'sommier-grey' },
  { mattress: 'regno-con-pillow', sommier: 'sommier-grey' },
  { mattress: 'sonno-europillow', sommier: 'sommier-grey' },
  { mattress: 'namaste', sommier: 'sommier-grey' },
  { mattress: 'montreaux', sommier: 'sommier-exclusivo' },
  { mattress: 'montreaux-pillow-top', sommier: 'sommier-exclusivo' },
  { mattress: 'dream-tech-espuma-ep', sommier: 'sommier-exclusivo' },
  { mattress: 'dream-tech-resortes-pt', sommier: 'sommier-exclusivo' },
  { mattress: 'dream-fit-i-pocket', sommier: 'sommier-dream-fit' },
  { mattress: 'dream-fit-ii-foam', sommier: 'sommier-dream-fit' },
  { mattress: 'dream-fit-foam', sommier: 'sommier-dream-fit' },
  { mattress: 'dream-fit-pocket', sommier: 'sommier-dream-fit' },
]

// ============================================================================
// UPSERT
// ============================================================================
async function upsertProduct(p: ProductSeed, categoryId: string) {
  const slug = p.slug ?? slugify(p.name)
  const minArs = Math.min(...p.rows.map((r) => r[1]))
  const warranty = p.warranty ?? 5
  const isCombo = p.category === 'combos'

  // Imágenes: si el producto YA tiene imagen cargada (p. ej. subida por el panel
  // admin a Vercel Blob), SIEMPRE se respeta y nunca se pisa. Solo si no tiene
  // ninguna se enriquece desde public/images (por slug). Así el admin es la fuente
  // de verdad de las imágenes y un reseed no borra lo cargado a mano.
  const existing = await prisma.product.findUnique({
    where: { slug },
    select: { images: true, image: true },
  })
  const existingImages = existing?.images?.length
    ? existing.images
    : existing?.image
      ? [existing.image]
      : []
  const images = existingImages.length > 0 ? existingImages : imagesForSlug(slug)
  const image = images[0] ?? null

  const data = {
    name: p.name,
    subtitle: p.subtitle,
    description: p.description,
    price: ARS(minArs),
    // Combos: sin tachado +30% (el ahorro "5 en 1" se define aparte).
    originalPrice: isCombo ? null : pvp(ARS(minArs)),
    discount: isCombo ? 0 : Math.round((1 - 1 / PVP_MARKUP) * 100),
    category: p.category,
    categoryId,
    brand: 'Piero',
    line: p.line ?? null,
    springType: p.springType ?? null,
    densityKgM3: p.densityKgM3 ?? null,
    supportKg: p.supportKg ?? null,
    height: p.height,
    pillowTop: p.pillowTop ?? false,
    bajoPedido: p.bajoPedido ?? false,
    warranty,
    isPremium: p.line === 'premium' || p.line === 'ultra',
    isBestSeller: p.isBestSeller ?? false,
    isFeatured: p.isFeatured ?? false,
    isActive: true,
    badge: p.badge ?? null,
    highlights: p.highlights ?? [],
    images,
    image,
    sku: slug,
    inStock: !p.bajoPedido,
    metaTitle: `${p.name} Piero — Azul Colchones`,
    metaDescription: p.description.slice(0, 160),
  } satisfies Prisma.ProductUncheckedUpdateInput

  const product = await prisma.product.upsert({
    where: { slug },
    create: { slug, ...data },
    update: data,
  })

  await prisma.productVariant.deleteMany({ where: { productId: product.id } })

  let i = 0
  for (const [measure, ars] of p.rows) {
    const { length, width } = parseMeasure(measure)
    const priceCents = ARS(ars)
    await prisma.productVariant.create({
      data: {
        productId: product.id,
        sku: `${slug}-${slugify(measure)}`,
        size: plaza(measure),
        dimensions: measure,
        measure,
        plaza: plaza(measure),
        width,
        length,
        height: p.height,
        price: priceCents,
        priceList: isCombo ? null : pvp(priceCents),
        originalPrice: isCombo ? null : pvp(priceCents),
        available: !p.bajoPedido,
        inStock: !p.bajoPedido,
        stock: p.bajoPedido ? 0 : 10,
        isDefault: i === 0,
        isActive: true,
      },
    })
    i++
  }

  return { product, slug }
}

async function main() {
  console.log('🌱 Seed catálogo Azul Colchones — Lista Exclusivos Piero JUNIO 2026\n')

  // 1) Categorías
  const catIdBySlug = new Map<string, string>()
  for (const c of CATEGORIES) {
    const cat = await prisma.category.upsert({ where: { slug: c.slug }, create: c, update: { name: c.name, emoji: c.emoji, order: c.order } })
    catIdBySlug.set(c.slug, cat.id)
  }
  console.log(`✅ ${CATEGORIES.length} categorías`)

  // 2) Productos
  const all = [...COMBOS_5EN1, ...COLCHONES, ...SOMMIERS, ...PROTECTORES, ...ALMOHADAS]
  const seededSlugs = new Set<string>()
  let variantCount = 0
  for (const p of all) {
    const categoryId = catIdBySlug.get(p.category)!
    const { slug } = await upsertProduct(p, categoryId)
    seededSlugs.add(slug)
    variantCount += p.rows.length
  }
  console.log(`✅ ${all.length} productos · ${variantCount} variantes`)

  // 3) Limpieza: desactivar/borrar productos que NO están en la lista nueva
  const orphans = await prisma.product.findMany({
    where: { slug: { notIn: Array.from(seededSlugs) } },
    select: { id: true, slug: true },
  })
  let deleted = 0
  let deactivated = 0
  for (const o of orphans) {
    try {
      await prisma.$transaction([
        prisma.comboSuggestion.deleteMany({ where: { OR: [{ mattressId: o.id }, { sommierId: o.id }] } }),
        prisma.cartItem.deleteMany({ where: { productId: o.id } }),
        prisma.productVariant.deleteMany({ where: { productId: o.id } }),
        prisma.product.delete({ where: { id: o.id } }),
      ])
      deleted++
    } catch {
      // Si tiene órdenes (FK), no se puede borrar → lo desactivamos.
      await prisma.product.update({ where: { id: o.id }, data: { isActive: false } }).catch(() => {})
      deactivated++
    }
  }
  console.log(`🧹 Fuera de lista: ${deleted} borrados, ${deactivated} desactivados (${orphans.map((o) => o.slug).join(', ') || '—'})`)

  // 4) Combos oficiales
  await prisma.comboSuggestion.deleteMany({})
  let comboCount = 0
  for (const { mattress, sommier } of COMBOS) {
    const m = await prisma.product.findUnique({ where: { slug: mattress } })
    const s = await prisma.product.findUnique({ where: { slug: sommier } })
    if (!m || !s) {
      console.warn(`⚠️  Combo omitido: ${mattress} → ${sommier}`)
      continue
    }
    await prisma.comboSuggestion.create({ data: { mattressId: m.id, sommierId: s.id, note: 'Combo oficial Piero' } })
    comboCount++
  }
  console.log(`✅ ${comboCount} combos oficiales`)

  console.log('\n🎉 Seed completado.')
}

main()
  .catch((e) => {
    console.error('❌ Seed falló:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
