import { expect, type Page } from '@playwright/test'

/** Collects console errors and failed requests while a test runs. */
export function watchErrors(page: Page) {
  const errors: string[] = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`)
  })
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  page.on('response', (r) => {
    if (r.status() >= 400 && r.url().startsWith('http://localhost:3100')) errors.push(`${r.status()} ${r.url()}`)
  })
  return errors
}

export async function noHorizontalScroll(page: Page) {
  const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }))
  expect(r.sw, `scrollWidth ${r.sw} > clientWidth ${r.cw}`).toBeLessThanOrEqual(r.cw)
}

export const MAIL_API = 'http://127.0.0.1:2526'
export async function mails(): Promise<{ to: string; replyTo?: string; subject: string; text: string; html: string }[]> {
  return (await fetch(MAIL_API)).json()
}
export async function clearMails() {
  await fetch(MAIL_API, { method: 'DELETE' })
}
