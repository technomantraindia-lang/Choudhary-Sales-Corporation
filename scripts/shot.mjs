// Usage: node scripts/shot.mjs <path> <out.png> [width] [height]  - full-page screenshot of the running site
import { chromium } from '@playwright/test'
const [, , path = '/', out = 'tmp-shots/shot.png', width = '1280', height = '900'] = process.argv
const base = process.env.BASE_URL || 'http://localhost:3000'
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: +width, height: +height } })
const errors = []
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
page.on('pageerror', (e) => errors.push(String(e)))
await page.goto(base + path, { waitUntil: 'networkidle', timeout: 120000 })
// scroll through so scroll-driven reveals are in their final state
await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)) } window.scrollTo(0, 0) })
await page.addStyleTag({ content: '.rv,.rvl,.rvr,.rvz,.line{animation:none!important}' }); await page.waitForTimeout(800)
await page.screenshot({ path: out, fullPage: true })
console.log('saved', out, 'errors:', errors.length ? errors : 'none')
await browser.close()
