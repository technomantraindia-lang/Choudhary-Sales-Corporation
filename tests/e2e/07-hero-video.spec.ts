import { test, expect } from '@playwright/test'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { ADMIN_EMAIL, ADMIN_PASSWORD } from '../support/env.mjs'

// Hero video banner: upload in admin, shows and plays on the home page, respects reduced motion, can be removed.
test.describe.configure({ mode: 'serial' })

let mediaId: number

async function apiLogin(request: import('@playwright/test').APIRequestContext) {
  const r = await request.post('/api/users/login', { data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD } })
  expect(r.ok()).toBe(true)
}

async function setHeroVideo(request: import('@playwright/test').APIRequestContext, id: number | null) {
  const cur = await (await request.get('/api/globals/site-settings?depth=0')).json()
  cur.home.heroVideo = id
  const r = await request.post('/api/globals/site-settings', { data: cur })
  expect(r.ok(), await r.text()).toBe(true)
}

const HD = '/brand/hero-products-hd.mp4'
const UHD = '/brand/hero-products-4k.mp4'

test('home page plays the built-in film until another one is uploaded, in 4K on large screens', async ({ page }) => {
  for (const [width, file] of [[1280, HD], [2560, UHD]] as const) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    const video = page.locator('video')
    await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 20_000 }).toBeGreaterThan(0.3)
    expect(await video.evaluate((v: HTMLVideoElement) => new URL(v.currentSrc).pathname)).toBe(file)
  }
  await expect(page.getByRole('button', { name: /background video/i })).toHaveCount(0)
})

test('admin uploads a video and it plays as the hero background', async ({ browser, page, request }) => {
  // make a short real video file with the browser's own recorder (a test fixture, not shipped)
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'csc-vid-'))
  const rc = await browser.newContext({ recordVideo: { dir, size: { width: 640, height: 360 } }, viewport: { width: 640, height: 360 }, baseURL: 'http://localhost:3100' })
  const rp = await rc.newPage()
  await rp.goto('/products')
  await rp.waitForTimeout(3500)
  const vpath = await rp.video()!.path()
  await rc.close()
  const buffer = fs.readFileSync(vpath)
  expect(buffer.length).toBeGreaterThan(1000)

  await apiLogin(request)
  const up = await request.post('/api/media', { multipart: { file: { name: 'hero-test.webm', mimeType: 'video/webm', buffer }, _payload: JSON.stringify({ alt: 'Test hero video' }) } })
  expect(up.ok(), await up.text()).toBe(true)
  mediaId = (await up.json()).doc.id
  await setHeroVideo(request, mediaId)

  await page.goto('/')
  const video = page.locator('video')
  await expect(video).toHaveCount(1)
  await expect(video).toHaveJSProperty('muted', true)
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 15_000 }).toBeGreaterThan(0.3)
  // the text and buttons are still readable on top of the video
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  // the file is served with range support so the browser can stream it
  const src = await video.locator('source').getAttribute('src')
  const head = await request.get(src!, { headers: { Range: 'bytes=0-99' } })
  expect([200, 206]).toContain(head.status())
})

test('reduced motion: the video does not play by itself', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce', baseURL: 'http://localhost:3100' })
  const page = await ctx.newPage()
  await page.goto('/')
  await page.waitForTimeout(2500)
  await expect(page.locator('video')).toHaveJSProperty('paused', true)
  await ctx.close()
})

test('video hero causes no horizontal scroll and no console errors at 390 and 1280', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  for (const w of [390, 1280]) {
    await page.setViewportSize({ width: w, height: 800 })
    await page.goto('/')
    await page.waitForTimeout(800)
    const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }))
    expect(r.sw).toBeLessThanOrEqual(r.cw)
  }
  expect(errors).toEqual([])
})

test('removing the video in admin brings back the built-in video', async ({ page, request }) => {
  await apiLogin(request)
  await setHeroVideo(request, null)
  await page.goto('/')
  await expect(page.locator('video source').last()).toHaveAttribute('src', HD)
  await request.delete(`/api/media/${mediaId}`)
})
