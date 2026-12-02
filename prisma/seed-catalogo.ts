/**
 * ============================================================================
 * SEED CATÁLOGO AZUL COLCHONES — Lista Exclusivos Piero · Vigencia DICIEMBRE 2026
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
      ['190×80', 272893],
      ['190×90', 303341],
      ['190×100', 334025],
      ['190×140', 457660],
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
      ['190×80', 357259],
      ['190×90', 371257],
      ['190×100', 402612],
      ['190×140', 541636],
      ['200×160', 603632],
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
      ['190×140', 632461],
      ['200×160', 717974],
      ['200×200', 860349],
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
      ['190×140', 995908],
      ['200×160', 1246777],
      ['200×200', 1437404],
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
      ['190×80', 303216],
      ['190×90', 337045],
      ['190×100', 371140],
      ['190×130', 472578],
      ['190×140', 508511],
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
      ['190×80', 520672],
      ['190×90', 580278],
      ['190×100', 659333],
      ['190×140', 881912],
      ['200×160', 1124046],
      ['200×180', 1236451],
      ['200×200', 1335385],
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
      ['190×80', 439254],
      ['190×140', 676952],
      ['200×200', 983482],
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
      ['190×140', 850261],
      ['200×160', 975405],
      ['200×180', 1081595],
      ['200×200', 1186789],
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
      ['190×90', 463350],
      ['190×100', 502484],
      ['190×130', 636089],
      ['190×140', 690532],
      ['190×160', 753369],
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
    rows: [
      ['190×80', 384799],
      ['200×160', 826682],
    ],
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
      ['190×80', 816398],
      ['190×140', 1186041],
      ['200×160', 1342065],
      ['200×180', 1473317],
      ['200×200', 1585663],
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
      ['190×80', 933608],
      ['190×140', 1356261],
      ['200×160', 1652706],
      ['200×180', 1773220],
      ['200×200', 1880762],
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
      ['190×140', 1079623],
      ['200×160', 1354553],
      ['200×180', 1448874],
      ['200×200', 1535578],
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
      ['190×140', 1462634],
      ['200×160', 1782330],
      ['200×180', 1912296],
      ['200×200', 2028272],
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
      ['190×140', 1593726],
      ['200×160', 1825063],
      ['200×200', 2148691],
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
      ['190×140', 1564932],
      ['200×160', 1817384],
      ['200×200', 2169637],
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
      ['190×140', 1707995],
      ['200×160', 2022967],
      ['200×200', 2302115],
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
      ['190×140', 1758662],
      ['200×160', 2025116],
      ['200×200', 2304561],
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
      ['190×80', 195424],
      ['190×90', 205036],
      ['190×100', 221055],
      ['190×140', 259499],
      ['200×80', 219362],
    ],
  },
  {
    name: 'Sommier LE',
    category: 'sommiers',
    subtitle: 'Base sommier Piero',
    description: 'Base sommier LE, combo oficial de la línea Max Tech.',
    height: 20,
    rows: [
      ['190×140', 273225],
      ['200×80', 219610],
      ['200×100', 238396],
    ],
  },
  {
    name: 'Sommier Sognare',
    category: 'sommiers',
    subtitle: 'Base sommier Piero',
    description: 'Base sommier Sognare, combo oficial para Meditare.',
    height: 20,
    rows: [
      ['190×80', 197936],
      ['190×90', 207671],
      ['190×100', 223895],
      ['190×130', 243364],
      ['190×140', 262833],
    ],
  },
  {
    name: 'Sommier Grey',
    category: 'sommiers',
    subtitle: 'Base sommier Piero',
    description: 'Base sommier Grey, combo oficial para Nirvana, Regno y Sonno.',
    height: 20,
    rows: [
      ['190×80', 192557],
      ['190×90', 206031],
      ['190×100', 225939],
      ['190×140', 255284],
      ['200×80', 204821],
      ['200×90', 212895],
      ['200×100', 226477],
    ],
  },
  {
    name: 'Sommier Exclusivo',
    category: 'sommiers',
    subtitle: 'Base sommier Piero',
    description: 'Base sommier Exclusivo, combo oficial para Montreaux y Dream Tech.',
    height: 20,
    rows: [
      ['190×140', 255831],
      ['200×80', 220346],
      ['200×90', 225920],
      ['200×100', 250724],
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
      ['190×140', 485270],
      ['200×80', 417960],
      ['200×100', 439309],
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
      ['190×80', 20654],
      ['190×90', 22179],
      ['190×100', 23794],
      ['190×140', 28569],
      ['200×160', 35392],
      ['200×180', 37878],
      ['200×200', 42203],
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
      ['190×80', 40064],
      ['190×90', 41194],
      ['190×100', 42588],
      ['190×140', 49124],
      ['200×160', 77219],
      ['200×180', 83079],
      ['200×200', 100148],
    ],
  },
]

// ============================================================================
// ALMOHADAS (garantía 0). medida cm.
// ============================================================================
const ALMOHADAS: ProductSeed[] = [
  { name: 'Almohada Visco Dream Fit Clásica', category: 'almohadas', subtitle: 'Viscoelástica', description: 'Almohada viscoelástica Dream Fit Clásica.', height: 12, warranty: 0, rows: [['62×40', 211878]] },
  { name: 'Almohada Visco Dream Fit Cervical', category: 'almohadas', subtitle: 'Viscoelástica cervical', description: 'Almohada viscoelástica cervical Dream Fit.', height: 12, warranty: 0, rows: [['57×37', 203747]] },
  { name: 'Almohada Visco Dream Tech', category: 'almohadas', subtitle: 'Viscoelástica tech', description: 'Almohada viscoelástica Dream Tech.', height: 12, warranty: 0, rows: [['70×40', 183134]] },
  { name: 'Almohada Micro Max Tech Rollo', category: 'almohadas', subtitle: 'Micro fibra en rollo', description: 'Almohada Micro Max Tech en rollo.', height: 14, warranty: 0, rows: [['70×50', 129497], ['80×50', 133362], ['90×50', 139376]] },
  { name: 'Almohada Micro Max Tech Núcleo', category: 'almohadas', subtitle: 'Micro fibra con núcleo', description: 'Almohada Micro Max Tech con núcleo.', height: 14, warranty: 0, rows: [['70×40', 174667]] },
  { name: 'Almohada Fibra Smart Tech Plus', category: 'almohadas', subtitle: 'Fibra', description: 'Almohada de fibra Smart Tech Plus.', height: 14, warranty: 0, rows: [['70×50', 68148], ['80×50', 75038]] },
  { name: 'Almohada Fibra Smart Tech Confort', category: 'almohadas', subtitle: 'Fibra', description: 'Almohada de fibra Smart Tech Confort.', height: 12, warranty: 0, rows: [['70×40', 26233], ['80×40', 28624], ['90×40', 27201]] },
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
  { name: 'Combo Foam 1 plaza', category: 'combos', subtitle: '5 productos en 1 · 1 plaza', description: COMBO_DESC, height: 25, badge: '5 EN 1', isFeatured: true, highlights: ['Colchón + sommier + almohada + respaldo + protector'], rows: [['190×80', 590000]] },
  { name: 'Combo Foam 2 plazas', category: 'combos', subtitle: '5 productos en 1 · 2 plazas', description: COMBO_DESC, height: 25, badge: '5 EN 1', isFeatured: true, highlights: ['Colchón + sommier + almohada + respaldo + protector'], rows: [['190×140', 800000]] },
  { name: 'Combo Smart Tech Queen', category: 'combos', subtitle: '5 productos en 1 · Queen', description: COMBO_DESC, height: 25, badge: '5 EN 1', isFeatured: true, highlights: ['Colchón Smart Tech Resortes + sommier + almohada + respaldo + protector'], rows: [['200×160', 1190000]] },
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
  console.log('🌱 Seed catálogo Azul Colchones — Lista Exclusivos Piero DICIEMBRE 2026\n')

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
