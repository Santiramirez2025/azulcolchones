import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getCatalogProducts } from '@/lib/api/products'
import { GET } from '@/app/api/merchant/products/route'

vi.mock('@/lib/api/products', () => ({ getCatalogProducts: vi.fn() }))

describe('Merchant Center product feed', () => {
  beforeEach(() => vi.resetAllMocks())

  it('publishes the correct price, product link and online availability per SKU', async () => {
    vi.mocked(getCatalogProducts).mockResolvedValue([
      {
        id: 'sonno',
        name: 'Sonno & Piero',
        slug: 'sonno',
        description: '<p>Resortes & espuma</p>',
        image: '/images/sonno.jpg',
        images: [],
        brand: 'Piero',
        inStock: true,
        variants: [
          { sku: 'sonno-140', measure: '190×140', available: true, price: 48900250, stock: 1 },
          { sku: 'sonno-160', measure: '200×160', available: true, price: 53200000, stock: 0 },
          { sku: 'sonno-hidden', available: false, price: 53200000, stock: 4 },
        ],
      },
    ] as unknown as Awaited<ReturnType<typeof getCatalogProducts>>)

    const response = await GET()
    const body = await response.text()
    expect(response.status).toBe(200)
    expect(body).toContain('Sonno &amp; Piero')
    expect(body).toContain('https://www.azulcolchones.com/producto/sonno?variant=sonno-140')
    expect(body).toContain('<g:price>489002.50 ARS</g:price>')
    expect(body).toContain('<g:availability>in_stock</g:availability>')
    expect(body).toContain('<g:availability>out_of_stock</g:availability>')
    expect(body).not.toContain('sonno-hidden')
  })

  it('returns a temporary failure when the catalog is empty', async () => {
    vi.mocked(getCatalogProducts).mockResolvedValue([])
    expect((await GET()).status).toBe(503)
  })
})
