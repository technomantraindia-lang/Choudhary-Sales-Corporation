import { test, expect } from '@playwright/test'
import { watchErrors } from './helpers'

// Acceptance 2: crawl every internal link; no 404/500, no href="#", no broken images
test('crawler: all internal pages load, no dead links or broken images', async ({ page, request }) => {
  test.setTimeout(300_000) // more than 100 pages
  const origin = 'http://localhost:3100'
  const seen = new Set<string>()
  const queue = ['/', '/about', '/industries', '/products', '/blogs', '/contact', '/privacy']
  const problems: string[] = []
  const sitemap = await (await request.get('/sitemap.xml')).text()
  for (const m of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) queue.push(new URL(m[1]).pathname)
  while (queue.length) {
    const path = queue.shift()!
    if (seen.has(path)) continue
    seen.add(path)
    const res = await page.goto(path, { waitUntil: 'load' })
    if (!res || res.status() >= 400) { problems.push(`${res?.status()} ${path}`); continue }
    const hrefs = await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href') || ''))
    for (const h of hrefs) {
      if (h === '#' || h === '') problems.push(`href="${h}" on ${path}`)
      if (h.startsWith('/') && !h.startsWith('//') && !h.startsWith('/admin') && !h.startsWith('/api')) queue.push(h.split('#')[0].split('?')[0] || '/')
      else if (h.startsWith(origin)) queue.push(new URL(h).pathname)
    }
    await page.evaluate(async () => { window.scrollTo(0, document.body.scrollHeight); await new Promise((r) => setTimeout(r, 150)) })
    const broken = await page.$$eval('img', (imgs) => imgs.filter((i) => i.complete && i.naturalWidth === 0 && i.currentSrc).map((i) => i.currentSrc))
    for (const b of broken) problems.push(`broken image ${b} on ${path}`)
  }
  console.log(`crawled ${seen.size} pages`)
  expect(seen.size).toBeGreaterThan(100)
  expect(problems).toEqual([])
})

test('unknown address shows the branded 404 page with a way home', async ({ page }) => {
  const res = await page.goto('/this-page-does-not-exist')
  expect(res?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: /could not find/i })).toBeVisible()
  await expect(page.getByRole('link', { name: /go to home/i })).toBeVisible()
  await expect(page.getByRole('link', { name: /view products/i })).toBeVisible()
})

// Acceptance 5: /products shows 44, Stainless 15, search 6101 shows 1 (Aluminium Flat Bar)
test('products page counts and search', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/products')
  const count = page.getByRole('status').filter({ hasText: /products?\b/ })
  await expect(count).toHaveText('44 products')
  await page.getByRole('button', { name: /^Stainless Steel \(15\)/ }).click()
  await expect(count).toHaveText('15 products in Stainless Steel')
  // typing straight after changing the metal must not bring the old metal back
  await page.getByRole('button', { name: /^All \(44\)/ }).click()
  await page.getByRole('searchbox').fill('6101')
  await expect(count).toHaveText('1 product')
  await expect(page.getByRole('heading', { name: 'Aluminium Flat Bar' }).first()).toBeVisible()
  await page.getByRole('searchbox').fill('zzzzzz')
  await expect(page.getByRole('heading', { name: /no products match/i })).toBeVisible()
  await page.getByRole('button', { name: 'Show all products' }).click()
  await expect(count).toHaveText('44 products')
  expect(errors).toEqual([])
})

// Acceptance 6: every product page opens
test('all 44 product pages return 200 and show a heading', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text()
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname).filter((p) => /^\/products\/[^/]+\/[^/]+$/.test(p))
  expect(paths.length).toBe(44)
  for (const p of paths) {
    const r = await request.get(p)
    expect(r.status(), p).toBe(200)
    expect(await r.text(), p).toContain('<h1')
  }
})

test('unknown grade on a product returns 404', async ({ request }) => {
  expect((await request.get('/products/aluminium/plate/not-a-grade')).status()).toBe(404)
  expect((await request.get('/products/aluminium/not-a-product')).status()).toBe(404)
})

test('robots, sitemap and admin protection', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text()
  expect(robots).toContain('Disallow: /admin')
  expect(robots).toContain('/sitemap.xml')
  const r = await request.get('/api/enquiries')
  expect([401, 403]).toContain(r.status())
})
