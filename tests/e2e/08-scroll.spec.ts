import { test, expect } from '@playwright/test'
import { watchErrors } from './helpers'

const pages = ['/', '/about', '/industries', '/products', '/products/aluminium/plate', '/blogs', '/blogs/what-t6-t651-and-h32-tempers-mean', '/contact', '/privacy']

/** Text, pictures and buttons that are still (partly) invisible although the visitor has scrolled past them. */
const hidden = () =>
  [...document.querySelectorAll<HTMLElement>('main h1, main h2, main h3, main p, main li, main article, main a.btn, main img, main [data-proc-node], footer a')]
    .filter((el) => {
      if (el.closest('[aria-hidden="true"], [inert], dialog, .sr-only, [data-hero], [class*="lide"]') || !el.getClientRects().length) return false
      let o = 1
      for (let n: HTMLElement | null = el; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity)
      return o < 0.6 || el.getBoundingClientRect().width < 1
    })
    .map((el) => `${el.tagName} ${(el.textContent || el.getAttribute('src') || '').trim().slice(0, 50)}`)

// The scroll effects hide things before they arrive. Nothing may stay hidden.
for (const w of [390, 1280]) {
  for (const p of pages) {
    test(`everything on ${p} has appeared after scrolling through it at ${w}px`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 800 })
      const errors = watchErrors(page)
      await page.goto(p, { waitUntil: 'load' })
      await page.waitForTimeout(1300)
      await page.mouse.move(w / 2, 400)
      for (let i = 0, last = -1; i < 250; i++) {
        const y = await page.evaluate(() => window.scrollY)
        if (y === last && i > 5) break
        last = y
        await page.mouse.wheel(0, 420)
        await page.waitForTimeout(110)
      }
      await page.waitForTimeout(1800)
      expect(await page.evaluate(hidden)).toEqual([])
      expect(errors).toEqual([])
    })
  }
}

test('links to another page start at the top, and Back works', async ({ page }) => {
  await page.goto('/')
  await page.waitForTimeout(1300)
  await page.mouse.move(600, 400)
  for (let i = 0; i < 8; i++) { await page.mouse.wheel(0, 400); await page.waitForTimeout(60) }
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'About' }).click()
  await expect(page).toHaveURL(/\/about$/)
  await page.waitForTimeout(700)
  expect(await page.evaluate(() => window.scrollY)).toBeLessThan(5)
  await page.goBack()
  await expect(page).toHaveURL(/3100\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('phone: a new page starts at the top, from anywhere on the home page', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true, baseURL: 'http://localhost:3100' })
  const page = await ctx.newPage()
  for (const part of [0.3, 0.6, 0.95]) {
    await page.goto('/')
    await page.waitForTimeout(1300)
    await page.evaluate((x) => window.scrollTo({ top: document.documentElement.scrollHeight * x, behavior: 'instant' }), part)
    await page.waitForTimeout(400)
    await page.getByRole('button', { name: 'Menu', exact: true }).click()
    await page.locator('#mobile-menu').getByRole('link', { name: 'About', exact: true }).click()
    await expect(page).toHaveURL(/\/about$/)
    await page.waitForTimeout(700)
    expect(await page.evaluate(() => window.scrollY)).toBeLessThan(5)
  }
  await ctx.close()
})

test('leaving any page through the menu raises no script error', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const errors = watchErrors(page)
  const nav = page.getByRole('navigation', { name: 'Main' })
  await page.goto('/')
  await page.waitForTimeout(1300)
  // From the home page while its pinned section is on the screen, then through every other page and back home
  await page.mouse.move(600, 450)
  await page.evaluate(() => { const e = document.querySelector('[aria-labelledby="industries-title"]')!; window.scrollTo(0, e.getBoundingClientRect().top + scrollY + 300) })
  await page.waitForTimeout(500)
  for (const [name, url] of [['About', /about$/], ['Home', /3100\/$/], ['Products', /products$/], ['Home', /3100\/$/], ['Industries', /industries$/], ['Blogs', /blogs$/], ['Contact', /contact$/]] as const) {
    await nav.getByRole('link', { name, exact: true }).click()
    await expect(page).toHaveURL(url)
    await page.waitForTimeout(700)
    expect(await page.evaluate(() => window.scrollY), `top of ${name}`).toBeLessThan(5)
    await page.mouse.wheel(0, 2400)
    await page.waitForTimeout(400)
  }
  expect(errors).toEqual([])
})
