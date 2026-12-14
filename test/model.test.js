import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { elements, bands } from '../src/elements.js'
import { regions, envelope, stemsPerCell } from '../src/life.js'
import { byId, mapSpan, physicalSpan, objects, compressed, score } from '../src/model.js'
import { planets } from '../src/planets.js'

test('film and map share the same default scores', () => {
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
test('globes are substantially smaller at default zoom, keeping the 100 CU envelope', () => {
  assert.equal(mapSpan(100), 100)
  for (const o of planets) {
    assert.ok(mapSpan(score(o)) < score(o) * 0.52)
    assert.ok(physicalSpan(o) < compressed(o) * 0.5)
  }
  for (let i = 1; i <= 100; i++) assert.ok(mapSpan(i) > mapSpan(i - 1))
})
test('the radial intervals match every displayed percentage and fill the cross section', () => {
  assert.equal(planets.length, 10)
  for (const o of planets) {
    assert.ok(o.parts.length >= 8 && o.parts.length <= 16)
    assert.equal(o.parts.length, new Set(o.parts.map(([s]) => s)).size)
    for (const atmosphere of o.source.startsWith('Illustrative') ? [false, true] : [false]) {
      const all = bands(o, false, atmosphere),
        small = bands(o, true, atmosphere)
      assert.equal(
        all.reduce((sum, b) => sum + Math.round(b.percent * 100), 0),
        10000,
      )
      assert.deepEqual(
        small.map((b) => b.symbol),
        all.filter((b) => b.percent < 2).map((b) => b.symbol),
      )
      for (const rows of [all, small]) {
        const total = rows.reduce((sum, b) => sum + b.percent, 0)
        let end = 0
        for (const row of rows) {
          assert.ok(elements[row.symbol])
          assert.equal(row.start, end)
          assert.ok(Math.abs(row.end - row.start - row.percent / total) < 1e-12)
          end = row.end
        }
        if (rows.length) assert.equal(end, 1)
      }
    }
  }
})
test('geographic diversity raises both fiber height and density in the Amazon', () => {
  const data = readFileSync('assets/diversity.bin')
  assert.equal(data.length, 360 * 180 * 2)
  const sample = ({ lat, lon }) => data.readUInt16LE(2 * ((89.5 - lat) * 360 + 179.5 + lon)) / 1000
  const a = sample(regions.amazon),
    s = sample(regions.sahara)
  assert.equal(a, 0.846)
  assert.equal(s, 0.114)
  assert.ok(envelope(a) > 6 * envelope(s))
  assert.ok(stemsPerCell(a, regions.amazon.lat) > 6 * stemsPerCell(s, regions.sahara.lat))
  assert.equal(sample({ lat: 0.5, lon: -143.5 }), 0)
})
