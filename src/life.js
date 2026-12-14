import * as T from '../vendor/three.js'
import { random, tau } from './art.js'

export async function coastlines() {
  const r = await fetch(new URL('../assets/coasts.bin', import.meta.url))
  const data = new DataView(await r.arrayBuffer())
  const points = []
  for (let i = 0; i < data.byteLength; i += 4) {
    const lon = (data.getInt16(i, true) * tau) / 36000,
      lat = (data.getInt16(i + 2, true) * tau) / 36000
    points.push(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon))
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  const path = new T.LineSegments(
    geo,
    new T.LineBasicMaterial({ color: 0x71f9de, transparent: true, opacity: 0.54, depthWrite: false }),
  )
  path.scale.setScalar(1.006)
  return path
}
export async function loadRichness() {
  const response = await fetch(new URL('../assets/richness.bin', import.meta.url))
  const cells = new DataView(await response.arrayBuffer())
  const sites = []
  for (let i = 0; i < 90 * 180; i++) {
    const count = cells.getUint16(i * 2, true)
    if (count < 1) continue
    const lat = 89 - 2 * Math.floor(i / 180),
      lon = 2 * (i % 180) - 179
    const a = (lat * tau) / 360,
      b = (lon * tau) / 360
    const normal = new T.Vector3(Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b))
    sites.push({ lat, lon, count, normal, height: Math.min(1, (count / 7000) ** 0.38) })
  }
  return sites.sort((a, b) => b.count - a.count)
}

// xyz is the root. A separate offset attribute lets the canopy grow from precisely
// registered geographic locations as the viewer switches scales or changes weights.
export function canopy(sites, uniforms) {
  const group = new T.Group(),
    rng = random(8266)
  const lines = { p: [], d: [], c: [] },
    stars = { p: [], d: [], c: [], r: [] }
  const start = new T.Color('#01ab91'),
    end = new T.Color('#68ffcd'),
    gold = new T.Color('#c0ffe5')
  const vertexShader = `
    attribute vec3 shoot;
    attribute vec3 tint;
    attribute float radius;
    varying vec3 vC;
    uniform float grow;
    uniform float pixel;
    uniform float tick;
    void main(){
      vec3 tip=shoot*grow;
      float d=length(tip);
      tip.x+=sin(tick*0.6+position.y*9.+d*3.)*d*.009;
      vec4 mv=modelViewMatrix*vec4(position+tip,1.);
      gl_Position=projectionMatrix*mv;
      vC=tint;
      #ifdef SPARK
        gl_PointSize=clamp(radius*pixel*.009,1.,10.);
        vC*=.86+.14*sin(tick*2.+radius*10.+position.z*48.);
      #endif
    }`
  const fragmentShader = `
    varying vec3 vC;
    uniform float fade;
    void main(){
      float a=fade;
      #ifdef SPARK
        a*=1.-smoothstep(.18,.50,distance(gl_PointCoord,vec2(.5)));
      #endif
      gl_FragColor=vec4(vC,a);
    }`
  function add(store, normal, delta, col, strength, size = 1) {
    store.p.push(...normal.toArray())
    store.d.push(...delta.toArray())
    store.c.push(strength * col.r, strength * col.g, strength * col.b)
    if (store.r) store.r.push(size)
  }
  const axes = [],
    prominent = []
  for (const s of sites) {
    const { normal: n, height: h, count } = s
    const side = new T.Vector3(n.z, 0, -n.x).normalize()
    const up = new T.Vector3().crossVectors(n, side)
    const root = n.clone().multiplyScalar(1.003)
    const dot = (a, b) => a.dot(b)
    const hero = count > 900 && prominent.every((p) => dot(p, n) < 0.869)
    const coil = hero || (count > 680 && axes.every((p) => dot(p, n) < 0.979))
    if (hero) prominent.push(n)
    if (coil) axes.push(n)
    // A helix reaches the measured local envelope. Fine understory stems fill
    // the region below it. Large helices mark spatially separated local maxima.
    const length = h * (coil ? (hero ? 1 : 0.76) : 0.1 + 0.43 * rng())
    const roll = rng() * tau,
      drift = (rng() - 0.5) * 0.31
    const point = (u, angle = 0, width = 0) => {
      const r = width * (0.85 + 0.15 * Math.sin(roll + u * 4))
      return n
        .clone()
        .multiplyScalar(u * length)
        .addScaledVector(
          side,
          length * (0.09 * Math.sin(roll + u * 3) * u + drift * u * u + Math.cos(angle) * r),
        )
        .addScaledVector(up, length * (0.11 * Math.cos(roll + u * 3) * u + Math.sin(angle) * r))
    }
    const tint = end.clone().lerp(gold, Math.max(0, (h - 0.64) * 2.4))
    const blue = new T.Color('#3e89ff')
    if (count >= 12) {
      const base = point(0),
        tip = point(1)
      add(lines, root, base, start, 0.058)
      add(lines, root, tip, tint, 0.045 + 0.09 * h)
      add(stars, root, tip, tint, 0.23 + 0.5 * h, 0.55 + rng() * 1.1)
      if (!coil && count > 680) {
        for (let i = 0; i < 2; i++) {
          const u = 0.5 + rng() * 0.48,
            p = point(u),
            q = point(u + 0.1, rng() * tau, 0.076)
          add(lines, root, p, start, 0.16)
          add(lines, root, q, end, 0.18)
          add(stars, root, q, end, 0.73, rng() * 1.7)
        }
      }
    }
    add(stars, root, new T.Vector3(), start, count > 12 ? 0.46 : 0.05, 1.35)
    if (!coil) continue
    const steps = hero ? 118 : 38,
      cycles = hero ? 2.28 : 1.65,
      width = hero ? 0.097 : 0.062
    const phase = (u) => u * cycles * tau + roll
    for (let strand = 0; strand < 2; strand++) {
      let last
      for (let k = 0; k <= steps; k++) {
        const u = k / steps,
          p = point(u, phase(u) + strand * Math.PI, width)
        const color = (strand ? blue : start).clone().lerp(tint, u ** 1.46)
        if (last) {
          add(lines, root, last, color, hero ? 1 : 0.51)
          add(lines, root, p, color, hero ? 1 : 0.51)
        }
        if (hero || k % 2 === 0) add(stars, root, p, color, hero ? 1 : 0.69, hero ? 1.94 : 0.95)
        if (hero) {
          const fleck = p
            .clone()
            .addScaledVector(side, (rng() - 0.5) * 0.035)
            .addScaledVector(up, (rng() - 0.5) * 0.035)
          add(stars, root, fleck, color, 0.76, rng() * 1.4)
        }
        last = p
      }
    }
    const rungs = hero ? 24 : 14
    for (let k = 0; k <= rungs; k++) {
      const u = k / rungs
      add(lines, root, point(u, phase(u), width), start, hero ? 0.68 : 0.27)
      add(lines, root, point(u, phase(u) + Math.PI, width), end, hero ? 0.82 : 0.37)
    }
  }
  for (const store of [lines, stars]) {
    const geo = new T.BufferGeometry()
    for (const [key, attr] of [
      ['p', 'position'],
      ['d', 'shoot'],
      ['c', 'tint'],
      ['r', 'radius'],
    ]) {
      if (store[key]) geo.setAttribute(attr, new T.Float32BufferAttribute(store[key], key === 'r' ? 1 : 3))
    }
    const shader = new T.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      defines: store.r ? { SPARK: 1 } : {},
    })
    const mesh = store.r ? new T.Points(geo, shader) : new T.LineSegments(geo, shader)
    mesh.frustumCulled = false
    group.add(mesh)
  }
  return group
}
