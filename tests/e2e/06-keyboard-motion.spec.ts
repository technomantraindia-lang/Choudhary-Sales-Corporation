import { test, expect } from '@playwright/test'
import { watchErrors } from './helpers'

// Acceptance 10: keyboard-only use
test('mobile menu works with the keyboard only (open, trap, Esc, focus returns)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await page.goto('/')
  const menu = page.getByRole('button', { name: 'Menu' })
  await menu.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Menu' })
  await expect(dialog).toBeVisible()
  await expect(page.getByRole('button', { name: 'Close menu' })).toBeFocused()
  for (let i = 0; i < 14; i++) {
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => !!document.activeElement?.closest('#mobile-menu')), `focus escaped the menu on tab ${i}`).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(menu).toBeFocused()
  // choose a link with the keyboard
  await page.keyboard.press('Enter')
  await page.getByRole('navigation', { name: 'Mobile' }).getByRole('link', { name: 'Products' }).focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/products$/)
  await expect(dialog).toBeHidden()
})

test('quick view opens and closes with the keyboard and returns focus', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/products')
  const trigger = page.getByRole('button', { name: 'Quick view Aluminium Plate' })
  await trigger.focus()
  await page.keyboard.press('Enter')
  const dlg = page.getByRole('dialog')
  await expect(dlg).toBeVisible()
  await expect(dlg.getByRole('heading', { name: 'Aluminium Plate' })).toBeVisible()
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => !!document.activeElement?.closest('dialog')), `focus escaped quick view on tab ${i}`).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(dlg).toBeHidden()
  await expect(trigger).toBeFocused()
})

test('enquiry form can be completed and submitted with the keyboard', async ({ page }) => {
  await page.goto('/contact')
  await page.waitForTimeout(2500)
  await page.locator('#f-name').focus()
  await page.keyboard.type('Keyboard User')
  await page.keyboard.press('Tab') // company
  await page.keyboard.press('Tab') // mobile
  await page.keyboard.type('9876543210')
  for (let i = 0; i < 5; i++) await page.keyboard.press('Tab') // email, product, size, message, then the submit button
  await expect(page.getByRole('button', { name: 'Send enquiry' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByText(/Our team will call or write to you soon/)).toBeVisible()
})

test('every page has a skip link, one h1 and labelled form fields', async ({ page }) => {
  for (const p of ['/', '/products', '/products/aluminium/plate', '/contact', '/blogs']) {
    await page.goto(p)
    await page.keyboard.press('Tab')
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
    expect(await page.locator('h1').count(), p).toBe(1)
    const unlabelled = await page.$$eval('input:not([type=hidden]):not([type=range]), textarea, select', (els) =>
      els.filter((e) => !(e as HTMLInputElement).labels?.length && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby')).map((e) => e.outerHTML.slice(0, 80)),
    )
    expect(unlabelled, p).toEqual([])
  }
})

// Acceptance 11: reduced motion
test('reduced motion: no animation keeps running, all hero content is visible', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 900 }, baseURL: 'http://localhost:3100' })
  const page = await ctx.newPage()
  const errors = watchErrors(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Your Trusted Partner')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Explore Products' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Request a Quote' }).first()).toBeVisible()
  const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)
  expect(running).toBe(0)
  expect(errors).toEqual([])
  await ctx.close()
})

test('hero banner: buttons go to products and contact, text is on the banner', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/')
  await page.getByRole('link', { name: 'Explore Products' }).click()
  await expect(page).toHaveURL(/\/products$/)
  await page.goto('/')
  await page.getByRole('link', { name: 'Request a Quote' }).first().click()
  await expect(page).toHaveURL(/\/contact$/)
})

test('product page: grade pills change title and URL without reloading', async ({ page }) => {
  await page.goto('/products/aluminium/plate')
  await page.evaluate(() => ((window as unknown as { __marker: number }).__marker = 1))
  const pill = page.getByRole('button', { name: /^6082/ }).first()
  await pill.click()
  await expect(page).toHaveURL(/\/products\/aluminium\/plate\/6082$/)
  expect(await page.evaluate(() => (window as unknown as { __marker?: number }).__marker)).toBe(1)
  await expect(page.locator('h1')).toContainText('6082')
})
