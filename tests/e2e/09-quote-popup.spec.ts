import { test, expect, type Page } from '@playwright/test'
import { clearMails, mails, watchErrors } from './helpers'

// "Get a quote" opens a popup on every page: opens, closes in every way, keeps typed text, sends.
const popup = (page: Page) => page.getByRole('dialog', { name: 'Get a quote' })
const openPopup = async (page: Page) => {
  await page.getByRole('banner').getByRole('link', { name: 'Get a quote' }).click()
  await expect(popup(page)).toBeVisible()
}
const settled = (page: Page) =>
  expect.poll(() => popup(page).evaluate((d) => [...d.querySelectorAll('input:not([tabindex="-1"]), select, textarea, button, h2')].every((e) => {
    for (let n: Element | null = e; n && n !== d; n = n.parentElement) if (Number(getComputedStyle(n).opacity) < 0.99) return false
    return true
  }))).toBe(true)

for (const path of ['/', '/about', '/industries', '/products', '/products/aluminium/plate', '/blogs', '/contact']) {
  test(`opens on ${path} and closes with the button`, async ({ page }) => {
    const errors = watchErrors(page)
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto(path)
    await openPopup(page)
    await settled(page)
    expect(new URL(page.url()).pathname).toBe(path)
    await expect(popup(page).getByLabel('Full Name')).toBeFocused()
    await popup(page).getByRole('button', { name: 'Close quote form' }).click()
    await expect(popup(page)).toBeHidden()
    await expect(page.getByRole('banner').getByRole('link', { name: 'Get a quote' })).toBeFocused()
    expect(errors).toEqual([])
  })
}

test('Esc and a click outside close it, and typed text is kept', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')
  await openPopup(page)
  await settled(page)
  await popup(page).getByLabel('Full Name').fill('Half Typed')
  await page.keyboard.press('Escape')
  await expect(popup(page)).toBeHidden()
  await openPopup(page)
  await settled(page)
  await expect(popup(page).getByLabel('Full Name')).toHaveValue('Half Typed')
  await page.mouse.click(8, 400)
  await expect(popup(page)).toBeHidden()
  // fast double use must not leave the page locked
  await openPopup(page)
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await expect(popup(page)).toBeHidden()
  await expect(page.locator('body')).not.toHaveClass(/lock/)
})

test('the page behind does not scroll while it is open', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 560 })
  await page.goto('/')
  await openPopup(page)
  await settled(page)
  const before = await page.evaluate(() => scrollY)
  await page.mouse.move(900, 300)
  for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, 200); await page.waitForTimeout(40) }
  await expect(popup(page).getByRole('button', { name: 'Submit Enquiry' })).toBeInViewport()
  await page.mouse.move(6, 300)
  await page.mouse.wheel(0, 600)
  await page.waitForTimeout(500)
  expect(await page.evaluate(() => scrollY)).toBe(before)
})

test('sends an enquiry, and shows what is missing first', async ({ page }) => {
  await clearMails()
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/about')
  await openPopup(page)
  await settled(page)
  const p = popup(page)
  await p.getByRole('button', { name: 'Submit Enquiry' }).click()
  await expect(p.getByRole('alert')).toContainText('Please fill in')
  await p.getByLabel('Full Name').fill('Popup Tester')
  await p.getByLabel('Email').fill('popup@example.com')
  await p.getByLabel('Phone Number').fill('98765 43210')
  await p.getByLabel('Material Type').selectOption('Copper')
  await page.waitForTimeout(1500)
  await p.getByRole('button', { name: 'Submit Enquiry' }).click()
  await expect(p.getByText('Thank you! Enquiry received.')).toBeVisible()
  await expect.poll(async () => (await mails()).filter((m) => m.text.includes('Popup Tester')).length).toBe(1)
})

test('phone: opens from the menu as a sheet, fits the screen, focus goes back to Menu', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  await page.locator('#mobile-menu').getByRole('link', { name: 'Get a quote' }).click()
  await expect(popup(page)).toBeVisible()
  await settled(page)
  await expect.poll(() => popup(page).evaluate((d) => { const r = d.children[1].getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right), Math.round(r.bottom)] })).toEqual([0, 390, 800])
  await popup(page).getByRole('button', { name: 'Submit Enquiry' }).scrollIntoViewIfNeeded()
  await expect(popup(page).getByRole('button', { name: 'Submit Enquiry' })).toBeInViewport()
  await page.keyboard.press('Escape')
  await expect(popup(page)).toBeHidden()
  await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeFocused()
})

test('reduced motion: opens and closes without animation', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 }, baseURL: 'http://localhost:3100' })
  const page = await ctx.newPage()
  await page.goto('/')
  await openPopup(page)
  await expect(popup(page).getByRole('button', { name: 'Submit Enquiry' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(popup(page)).toBeHidden()
  await ctx.close()
})
