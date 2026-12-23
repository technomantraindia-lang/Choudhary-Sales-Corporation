import { test, expect, type Page } from '@playwright/test'

// Acceptance 7: calculator results (density 2.70, 1 piece)
const cases: { path: string; set: Record<string, string>; kg: string }[] = [
  { path: '/products/aluminium/plate/6061', set: { thickness: '25', width: '1250', length: '2500' }, kg: '210.9' },
  { path: '/products/aluminium/round-bar/6061', set: { diameter: '50', length: '3000' }, kg: '15.9' },
  { path: '/products/aluminium/square-bar/6061', set: { side: '60', length: '3000' }, kg: '29.2' },
  { path: '/products/aluminium/hex-bar/6061', set: { acrossFlats: '50', length: '3000' }, kg: '17.5' },
  { path: '/products/aluminium/pipes-tubes/6061', set: { outerDiameter: '50', wall: '5', length: '3000' }, kg: '5.7' },
]

const openCalculator = (page: Page) => page.locator('#detail-tabs').getByText('Weight Calculator', { exact: true }).click()

for (const c of cases) {
  test(`calculator ${c.path} = ${c.kg} kg`, async ({ page }) => {
    await page.goto(c.path)
    await openCalculator(page)
    await page.locator('#calc-pieces').fill('1')
    for (const [k, v] of Object.entries(c.set)) await page.locator(`#calc-${k}`).fill(v)
    await expect(page.getByText(/Density used: 2\.70/)).toBeVisible()
    await expect(page.getByTestId('calc-result')).toContainText(c.kg)
  })
}

test('calculator shows a clear message for invalid input', async ({ page }) => {
  await page.goto('/products/aluminium/plate/6061')
  await openCalculator(page)
  await page.locator('#calc-thickness').fill('abc')
  await expect(page.locator('#calc-thickness')).toHaveAttribute('aria-invalid', 'true')
  await expect(page.getByTestId('calc-result')).not.toContainText(/NaN/)
})
