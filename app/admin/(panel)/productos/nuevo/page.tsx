// app/admin/(panel)/productos/nuevo/page.tsx — Alta de producto (admin).
import { prisma } from '@/lib/prisma'
import ProductCreateForm from './ProductCreateForm'

export const dynamic = 'force-dynamic'

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({
    orderBy: { order: 'asc' },
    select: { slug: true, name: true, emoji: true },
  })

  return <ProductCreateForm categories={categories} />
}
