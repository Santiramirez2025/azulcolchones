// scripts/upload-combos-img.ts — Sube las 3 imágenes web de combos a Vercel Blob
// y las asigna al producto correspondiente en la DB. One-off, seguro de re-correr.
import 'dotenv/config'
import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local', override: true })

import { readFileSync } from 'node:fs'
import { put } from '@vercel/blob'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const DIR = '/Users/santiagoramirez/Desktop/COMBOS'

const MAP = [
  { file: `${DIR}/1plazaweb.png`, blobName: 'combo-foam-1-plaza.png', product: 'Combo Foam 1 plaza' },
  { file: `${DIR}/2plazasweb.png`, blobName: 'combo-foam-2-plazas.png', product: 'Combo Foam 2 plazas' },
  { file: `${DIR}/queenweb.png`, blobName: 'combo-smart-tech-queen.png', product: 'Combo Smart Tech Queen' },
]

async function main() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) throw new Error('Falta BLOB_READ_WRITE_TOKEN')
  for (const m of MAP) {
    const buf = readFileSync(m.file)
    const blob = await put(`productos/${m.blobName}`, buf, {
      access: 'public',
      addRandomSuffix: true,
      contentType: 'image/png',
    })
    const res = await prisma.product.updateMany({
      where: { name: m.product },
      data: { image: blob.url, images: [blob.url] },
    })
    console.log(`✅ ${m.product} → ${blob.url}  (productos actualizados: ${res.count})`)
    if (res.count === 0) console.warn(`⚠️  No se encontró el producto "${m.product}"`)
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
