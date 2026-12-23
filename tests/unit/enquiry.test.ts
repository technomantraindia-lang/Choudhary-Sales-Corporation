import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validateEnquiry, emptyEnquiry, isValidMobile, escapeHtml } from '../../src/lib/enquiry'
import { filterProducts } from '../../src/lib/filter'
import type { ProductCardView } from '../../src/lib/types'

test('empty enquiry has errors for required fields', () => {
  const e = validateEnquiry(emptyEnquiry())
  assert.ok(e.name && e.mobile)
})
test('valid enquiry has no errors', () => {
  const d = { ...emptyEnquiry(), name: 'Asha', mobile: '98765 43210' }
  assert.deepEqual(validateEnquiry(d), {})
})
test('mobile validation', () => {
  assert.equal(isValidMobile('9876543210'), true)
  assert.equal(isValidMobile('12'), false)
})
test('escapeHtml escapes tags', () => assert.equal(escapeHtml('<b>"x"</b>'), '&lt;b&gt;&quot;x&quot;&lt;/b&gt;'))

const mk = (name: string, cat: string, grades: string[], description = ''): ProductCardView => ({
  slug: name, name, description, categorySlug: cat, categoryName: cat, href: '', image: null, images: [], specs: [], grades: grades.map((g) => ({ slug: g, name: g })),
})
test('filter by metal and search text (incl. grade names)', () => {
  const list = [mk('Flat Bar', 'aluminium', ['6101']), mk('Round Bar', 'stainless', ['304'])]
  assert.equal(filterProducts(list, 'all', '').length, 2)
  assert.equal(filterProducts(list, 'stainless', '').length, 1)
  assert.equal(filterProducts(list, 'all', '6101').length, 1)
  assert.equal(filterProducts(list, 'all', ' FLAT ').length, 1)
  assert.equal(filterProducts(list, 'all', 'zzz').length, 0)
})
