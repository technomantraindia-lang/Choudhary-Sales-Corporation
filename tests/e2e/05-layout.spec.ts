import { test, expect } from '@playwright/test'
import { noHorizontalScroll, watchErrors } from './helpers'

// Acceptance 4: no horizontal scroll at five widths
const widths = [360, 390, 768, 1280, 1920]
const pages = ['/', '/about', '/industries', '/products', '/products/aluminium/plate', '/products/aluminium/pipes-tubes/6063', '/products/stainless-steel/round-bar', '/blogs', '/blogs/what-t6-t651-and-h32-tempers-mean', '/contact', '/privacy', '/no-such-page']

for (const w of widths) {
  test(`no horizontal scroll at ${w}px`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 800 })
    for (const p of pages) {
      await page.goto(p, { waitUntil: 'load' })
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)) } })
      await noHorizontalScroll(page)
    }
  })
}

// Acceptance 3: click every control at 390 and 1280, no console errors, and every click must land
for (const w of [390, 1280]) {
  for (const p of ['/', '/about', '/industries', '/products?metal=copper-brass', '/products/aluminium/plate', '/blogs', '/contact']) {
    test(`clicking controls on ${p} at ${w}px`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 850 })
      const errors = watchErrors(page)
      const buttons = page.locator('main button:visible, header button:visible')
      const path = p.split('?')[0]
      await page.goto(p, { waitUntil: 'load' })
      await page.waitForTimeout(1500)
      const labels: string[] = []
      for (const b of await buttons.all()) labels.push((await b.getAttribute('aria-label')) || ((await b.textContent()) || '').trim())
      const missed: string[] = []
      for (const label of labels) {
        if (/^(send|submit) enquiry/i.test(label)) continue
        // Labels can change after a click (Pause/Play, Zoom in/out), tabs can hide a button: start fresh when that happens
        const find = () => page.locator('main button:visible, header button:visible').and(page.getByRole('button', { name: label, exact: true }).or(page.getByRole('tab', { name: label, exact: true }))).first()
        if (!(await find().count())) {
          await page.goto(p, { waitUntil: 'load' })
          await page.waitForTimeout(600)
        }
        await find().click({ timeout: 4000 }).catch(() => missed.push(label))
        await page.keyboard.press('Escape')
        if (!new URL(page.url()).pathname.startsWith(path)) await page.goto(p, { waitUntil: 'load' })
      }
      expect(missed).toEqual([])
      expect(errors).toEqual([])
    })
  }
}
