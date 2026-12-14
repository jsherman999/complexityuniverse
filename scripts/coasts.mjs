import fs from 'node:fs'
import { feature, mesh } from 'topojson-client'
const earth = JSON.parse(fs.readFileSync(new URL(import.meta.resolve('world-atlas/land-110m.json'))))
fs.mkdirSync('renders', { recursive: true })
fs.writeFileSync(
  'renders/land.json',
  JSON.stringify(feature(earth, earth.objects.land).features[0].geometry),
)
const pairs = []
for (const path of mesh(earth, earth.objects.land).coordinates) {
  for (let i = 1; i < path.length; i++) pairs.push(...path[i - 1], ...path[i])
}
const bytes = new DataView(new ArrayBuffer(pairs.length * 2))
pairs.forEach((p, i) => bytes.setInt16(i * 2, Math.round(p * 100), true))
fs.writeFileSync('assets/coasts.bin', new Uint8Array(bytes.buffer))
