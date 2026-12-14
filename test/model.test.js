import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { byId, objects, compressed, score } from '../src/model.js'
import { planets } from '../src/planets.js'

test('film and map share the same scale', () => {
  assert.deepEqual(
    ['sun', 'dna', 'snail', 'earth'].map((id) => score(byId[id])),
    [25, 65, 100, 35],
  )
  for (const o of objects) {
    assert.equal(o.ratings.length, 4)
    assert.ok(o.ratings.every((x) => x >= 0 && x <= 5))
    for (let k = 0; k < 16; k++) {
      const weights = Array.from({ length: 4 }, (_, i) => (k & (1 << i) ? 3 : 0.1))
      assert.ok(score(o, weights) > 0 && score(o, weights) <= 100)
    }
  }
})
test('physical diameter transform is monotone', () => {
  const sorted = objects.slice().sort((a, b) => a.km - b.km)
  assert.ok(sorted.every((o, i) => !i || compressed(o) > compressed(sorted[i - 1])))
})
test('every material chart accounts for 100 percent', () => {
  assert.equal(planets.length, 10)
  for (const o of planets)
    assert.equal(
      o.parts.reduce((t, [, v]) => t + v, 0),
      100,
    )
})
test('richness data have 2 degree cells and a peak in Costa Rica', () => {
  const buf = readFileSync('assets/richness.bin')
  assert.equal(buf.length, 90 * 180 * 2)
  const peak = buf.readUInt16LE((39 * 180 + 47) * 2)
  assert.equal(peak, 13581)
})
