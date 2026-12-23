import { test, expect } from '@playwright/test'
import { watchErrors, mails, clearMails } from './helpers'

// Acceptance 8: enquiry form
test('valid enquiry shows success, sends one email and appears in admin', async ({ page }) => {
  const errors = watchErrors(page)
  await clearMails()
  await page.goto('/contact?product=aluminium/plate&grade=6061')
  await expect(page.locator('#f-product')).not.toHaveValue('')
  await page.waitForTimeout(2500) // the form must have been open for 2 seconds
  await page.locator('#f-name').fill('Test Buyer')
  await page.locator('#f-company').fill('Test Works')
  await page.locator('#f-mobile').fill('98765 43210')
  await page.locator('#f-email').fill('buyer@example.test')
  await page.locator('#f-sizeQuantity').fill('25 mm x 1250 x 2500, 4 pcs')
  await page.locator('#f-message').fill('Please share price & availability <b>today</b>.')
  await page.getByRole('button', { name: 'Send enquiry' }).click()
  await expect(page.getByText(/Our team will call or write to you soon/)).toBeVisible()
  await expect(page.getByRole('link', { name: /Send on WhatsApp too/ })).toHaveAttribute('href', /wa\.me/)
  await expect.poll(async () => (await mails()).length, { timeout: 15000 }).toBe(1)
  await page.waitForTimeout(1500)
  const m = await mails()
  expect(m).toHaveLength(1)
  expect(m[0].to).toContain('owner@csc-test.invalid')
  expect(m[0].replyTo).toContain('buyer@example.test')
  expect(m[0].text).toContain('Test Buyer')
  expect(m[0].html).not.toContain('<b>today</b>') // visitor text must be escaped
  expect(m[0].html).toContain('&lt;b&gt;')
  expect(errors).toEqual([])
})

test('invalid enquiry shows field errors and sends nothing', async ({ page }) => {
  await clearMails()
  await page.goto('/contact')
  await page.getByRole('button', { name: 'Send enquiry' }).click()
  await expect(page.locator('#e-name')).toBeVisible()
  await expect(page.locator('#e-mobile')).toBeVisible()
  await page.locator('#f-name').fill('A')
  await page.locator('#f-mobile').fill('123')
  await page.locator('#f-email').fill('not-an-email')
  await page.getByRole('button', { name: 'Send enquiry' }).click()
  await expect(page.locator('#e-mobile')).toContainText(/valid mobile/i)
  await expect(page.locator('#e-email')).toBeVisible()
  expect(await mails()).toHaveLength(0)
})

test('server rejects invalid data, too-fast posts and forged tokens', async ({ request }) => {
  const bad = await request.post('/api/enquiry', { data: { name: '', mobile: 'x', ft: 'x.y' } })
  expect([400, 422]).toContain(bad.status())
  const forged = await request.post('/api/enquiry', { data: { name: 'Valid Name', mobile: '9876543210', ft: `${Date.now() - 60000}.deadbeef` } })
  expect(forged.status()).toBe(400)
})

test('honeypot: a bot filling the hidden field is blocked silently', async ({ page }) => {
  await clearMails()
  await page.goto('/contact')
  await page.waitForTimeout(2500)
  await page.locator('#f-name').fill('Bot Person')
  await page.locator('#f-mobile').fill('9876543210')
  await page.locator('#f-website').fill('http://spam.example', { force: true })
  await page.getByRole('button', { name: 'Send enquiry' }).click()
  await page.waitForTimeout(2000)
  expect(await mails()).toHaveLength(0)
})

test('honeypot field is hidden from people and from keyboard/screen readers', async ({ page }) => {
  await page.goto('/contact')
  await expect(page.locator('#f-website')).not.toBeInViewport()
  await expect(page.locator('#f-website')).toHaveAttribute('tabindex', '-1')
})
