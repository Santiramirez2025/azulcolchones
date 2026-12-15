import { test, expect } from '@playwright/test'

test.describe('Azul Colchones — smoke', () => {
  test('la home carga con el título de Azul Colchones', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/Azul Colchones/i)
  })

  test('el footer muestra las dos sucursales', async ({ page }) => {
    await page.goto('/')
    const footer = page.locator('footer')
    await expect(footer).toContainText('Balerdi 855')
    await expect(footer).toContainText('25 de Mayo 16')
  })

  test('el feed de Merchant Center responde', async ({ request }) => {
    const res = await request.get('/api/merchant/products')
    // Sin base de datos (CI) el catálogo viene vacío y la ruta devuelve 503 a propósito.
    expect([200, 503]).toContain(res.status())
    if (res.status() === 200) {
      expect(res.headers()['content-type']).toContain('application/rss+xml')
      expect(await res.text()).toContain('<g:price>')
    }
  })
})
