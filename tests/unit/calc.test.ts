import { test } from 'node:test'
import assert from 'node:assert/strict'
import { weightKg, parseNumber } from '../../src/lib/calc'

const D = 2.7
const near = (a: number | null, b: number) => assert.ok(a !== null && Math.abs(a - b) < 0.05, `${a} should be about ${b}`)

test('plate 25 x 1250 x 2500 = 210.9 kg', () => near(weightKg('plate', { thickness: 25, width: 1250, length: 2500 }, D, 1), 210.9))
test('round D50 x 3000 = 15.9 kg', () => near(weightKg('round', { diameter: 50, length: 3000 }, D, 1), 15.9))
test('square 60 x 3000 = 29.2 kg', () => near(weightKg('square', { side: 60, length: 3000 }, D, 1), 29.2))
test('hex AF50 x 3000 = 17.5 kg', () => near(weightKg('hex', { acrossFlats: 50, length: 3000 }, D, 1), 17.5))
test('tube OD50 wall5 L3000 = 5.7 kg', () => near(weightKg('tube', { outerDiameter: 50, wall: 5, length: 3000 }, D, 1), 5.7))
test('pieces multiply the weight', () => near(weightKg('round', { diameter: 50, length: 3000 }, D, 3), 47.7))
test('invalid input gives null', () => {
  assert.equal(weightKg('plate', { thickness: 0, width: 10, length: 10 }, D, 1), null)
  assert.equal(weightKg('plate', { thickness: 5, width: 10 }, D, 1), null)
  assert.equal(weightKg('tube', { outerDiameter: 10, wall: 5, length: 100 }, D, 1), null)
  assert.equal(weightKg('round', { diameter: 10, length: 100 }, D, 0), null)
})
test('parseNumber accepts numbers and rejects text', () => {
  assert.equal(parseNumber('12.5'), 12.5)
  assert.equal(parseNumber('1,250'), 1250)
  assert.equal(parseNumber(''), null)
  assert.equal(parseNumber('abc'), null)
  assert.equal(parseNumber('-4'), null)
})
