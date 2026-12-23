import { test, expect } from '@playwright/test'
import { ADMIN_EMAIL, ADMIN_PASSWORD } from '../support/env.mjs'

async function login(page: import('@playwright/test').Page) {
  await page.goto('/admin')
  await page.locator('input[name="email"]').fill(ADMIN_EMAIL)
  await page.locator('input[name="password"]').fill(ADMIN_PASSWORD)
  await page.locator('form button[type="submit"]').click()
  await expect(page).toHaveURL(/\/admin(\/)?$/, { timeout: 30_000 })
}

// Acceptance 9: the enquiry is in admin and an edited product changes the public page
test('admin sees the enquiry saved earlier', async ({ page }) => {
  await login(page)
  await page.goto('/admin/collections/enquiries')
  await expect(page.getByText('Test Buyer').first()).toBeVisible({ timeout: 30_000 })
  await expect(page.getByRole('link', { name: /Download all enquiries as CSV/ })).toBeVisible()
  const csv = await page.context().request.get('/api/enquiries/export')
  expect(csv.status()).toBe(200)
  expect(await csv.text()).toContain('Test Buyer')
})

test('editing a product in admin changes the public page', async ({ page, request }) => {
  await login(page)
  await page.goto('/admin/collections/products?limit=100')
  await page.getByRole('link', { name: 'Aluminium Plate', exact: true }).first().click()
  const desc = page.locator('textarea[name="description"]')
  await expect(desc).toBeVisible({ timeout: 30_000 })
  const stamp = `Edited in admin test ${Date.now()}`
  await desc.fill(stamp)
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.getByText(/updated successfully/i).first()).toBeVisible({ timeout: 30_000 })
  const html = await (await request.get('/products/aluminium/plate')).text()
  expect(html).toContain(stamp)
})

test('public visitors cannot read enquiries through the API', async ({ request }) => {
  const r = await request.get('/api/enquiries')
  expect([401, 403]).toContain(r.status())
  const post = await request.post('/api/enquiries', { data: { name: 'x', mobile: '9876543210' } })
  expect([401, 403]).toContain(post.status())
})
