import { mix } from './model.js'
export const tau = 2 * Math.PI
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
export function random(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
const pictures = {}
const rng = random(8746117)
const stars = Array.from({ length: 2300 }, () => [rng(), rng(), rng() ** 7, rng() * tau, rng()])
const grains = Array.from({ length: 4900 }, () => [rng(), rng() - 0.5, rng() - 0.5, rng(), rng() * tau])
const sparks = []
export async function loadArt(skyOnly = false) {
  await Promise.all(
    (skyOnly ? ['space'] : ['space', 'sun', 'snail']).map(async (key) => {
      const img = new Image()
      img.src = new URL('../assets/' + key + '.webp', import.meta.url)
      await img.decode()
      pictures[key] = img
    }),
  )
  if (skyOnly) return
  // Anchor moving light to the actual bright ridges of the shell and body.
  const sample = document.createElement('canvas')
  sample.width = 768
  sample.height = 512
  const c = sample.getContext('2d', { willReadFrequently: true })
  c.drawImage(pictures.snail, 0, 0, 768, 512)
  const pixels = c.getImageData(0, 0, 768, 512).data
  for (let i = 0; i < 31000; i++) {
    const x = rng(),
      y = rng()
    if (pixels[(Math.floor(x * 768) + 768 * Math.floor(y * 512)) * 4 + 1] > 90 + rng() * 118)
      sparks.push([(x - 0.5) * 1.04, ((y - 0.465) * 1.04 * 2) / 3, rng(), rng() * tau, rng()])
  }
}
export function glow(c, x, y, r, color, alpha) {
  if (r <= 0 || alpha <= 0) return
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(0.32, color + '80')
  g.addColorStop(0.64, color + '26')
  g.addColorStop(1, color + '00')
  const a = c.globalAlpha
  c.globalAlpha *= clamp(alpha)
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
  c.globalAlpha = a
}
export function glint(c, x, y, r, color, alpha) {
  glow(c, x, y, r * 1.5, color, alpha * 0.45)
  c.save()
  c.translate(x, y)
  c.globalAlpha *= alpha
  c.fillStyle = color
  c.beginPath()
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8,
      d = i % 2 ? r * 0.083 : r * (i % 4 ? 0.95 : 1.25)
    c.lineTo(Math.cos(a) * d, Math.sin(a) * d)
  }
  c.fill()
  c.restore()
}
export function sky(c, w, h, time, px = 0, py = 0, z = 1, travel = 0) {
  c.save()
  c.fillStyle = '#050510'
  c.fillRect(0, 0, w, h)
  c.globalCompositeOperation = 'screen'
  const size = Math.max(w, h * 1.78) * (1.12 + 0.065 * Math.log2(Math.max(0.6, z)))
  c.globalAlpha = 0.95
  c.drawImage(
    pictures.space,
    (w - size) * 0.5 + Math.tanh(px / w) * w * 0.045,
    (h - size / 1.78) * 0.5 + Math.tanh(py / h) * h * 0.045,
    size,
    size / 1.78,
  )
  c.globalAlpha = 1
  glow(c, w * 0.74, h * 0.47, w * 0.46, '#38204f', 0.25)
  glow(c, w * 0.24, h * 0.51, w * 0.45, '#132e60', 0.28)
  const n = Math.min(stars.length, Math.max((w * h) / 540, 480)),
    a = c.globalAlpha
  for (let i = 0; i < n; i++) {
    const [u, v, q, s, k] = stars[i],
      p = 0.018 + 0.055 * k,
      f = 1 + 0.052 * Math.log(z) * (k + 0.4) + travel * (k + 0.2)
    const x = (((u - 0.5) * f + 0.5 + (px * p) / w + 2) % 1) * w,
      y = (((v - 0.5) * f + 0.5 + (py * p) / h + 2) % 1) * h
    const r = 0.48 + q * 1.54
    const col = k < 0.18 ? '#ffdbb6' : k > 0.75 ? '#a6c9ff' : '#e3e3ff'
    c.fillStyle = col
    c.globalAlpha = (0.33 + q * 0.52) * (0.8 + 0.2 * Math.sin(s + time * (0.42 + k)))
    c.fillRect(x, y, r, r)
    if (q > 0.82) glow(c, x + 0.8, y + 0.8, r * 3, col, 0.42)
    if (q > 0.951 && k > 0.54) glint(c, x + 1, y + 1, 4 + k * 4, col, 0.87)
  }
  c.globalAlpha = a
  c.restore()
}
function drawSnail(c, d, t, detail) {
  const box = 1.04 * d
  glow(c, -0.11 * d, -0.04 * d, 0.59 * d, '#fc832a', 0.13)
  glow(c, 0.36 * d, 0.02 * d, 0.27 * d, '#fe9437', 0.08)
  c.drawImage(pictures.snail, -box * 0.5, (-box * 0.465 * 2) / 3, box, (box * 2) / 3)
  const a = c.globalAlpha
  c.fillStyle = '#ffe8a6'
  const stride = detail ? 1 : 3
  for (let i = 0; i < sparks.length; i += stride) {
    const [x, y, h, s, q] = sparks[i],
      f = Math.max(0, Math.sin(t * (0.55 + h) + s)) ** 6
    if (f < 0.012) continue
    const b = (q * 0.004 + 0.0008) * d
    c.globalAlpha = a * f * 0.9
    if (q > 0.964 && d > 160) glint(c, x * d, y * d, b * 3.1, '#fff0ac', 0.93)
    else c.fillRect(x * d, y * d, b * 0.66, b * 0.66)
  }
  // Sparse flecks lift from the illuminated surface, moving through depth.
  for (let i = 0; i < sparks.length; i += 5) {
    const [x, y, h, s, q] = sparks[i],
      age = (s / tau + t * 0.062) % 1
    c.globalAlpha = a * Math.sin(Math.PI * age) * q * 0.8
    const r = d * (0.001 + 0.0025 * h)
    c.fillStyle = q > 0.55 ? '#ffe9ae' : '#f59239'
    c.fillRect(
      d * (x - age * 0.16 * h + Math.sin(s + t * 0.4) * 0.03),
      d * (y - age * age * 0.23 * q),
      r,
      r,
    )
  }
  c.globalAlpha = a
}
function drawSun(c, d, t, detail) {
  glow(c, 0, 0, d * 1.98, '#ff4910', 0.42)
  glow(c, 0, 0, d * 0.91, '#ff8225', 0.8)
  c.save()
  c.rotate(0.013 * t)
  c.drawImage(pictures.sun, -0.602 * d, -0.605 * d, 1.228 * d, 1.228 * d)
  c.restore()
  glow(c, -d * 0.13, -d * 0.12, d * 0.52, '#fff194', 0.52)
  const a = c.globalAlpha
  for (let i = 0; i < (detail ? 1800 : 430); i++) {
    const [u, v, q, b, s] = grains[i],
      age = (s / tau + t * 0.08) % 1
    const r = d * (0.48 + age * 0.35 * b * b),
      angle = tau * u + q * age * 0.35
    c.fillStyle = b > 0.4 ? '#ffad43' : '#fff176'
    c.globalAlpha = a * Math.sin(age * Math.PI) * (0.42 + v * 0.72)
    const size = d * (0.0016 + 0.004 * b)
    c.fillRect(Math.cos(angle) * r, Math.sin(angle) * r, size, size)
  }
  c.globalAlpha = a
}
// Paired backbones rotate in depth around a slightly bowed axis.
// Every rung and bead is projected independently. Foreground turns occlude rear turns.
function drawHelix(c, d, t, detail, phase) {
  c.save()
  c.rotate(-0.93)
  const a = c.globalAlpha,
    turns = 2.85,
    spin = t * 0.34 + phase,
    thick = d * 0.123
  glow(c, 0, 0, d * 0.6, '#0e91fa', 0.17)
  const pt = (u, j, r = 1) => {
    const th = turns * tau * u + spin + j * Math.PI,
      dep = Math.sin(th) * r
    const x = (u - 0.5) * d,
      y = d * 0.041 * Math.sin(tau * u) + thick * Math.cos(th) * r
    return [x, y, dep]
  }
  // Light scattered around both backbones.
  for (let j = 0; j < 2; j++) {
    for (let i = 0; i <= 52; i++) {
      const [x, y, z] = pt(i / 52, j)
      glow(c, x, y, d * 0.087, j ? '#7165ff' : '#1dceff', 0.1 + 0.052 * z)
    }
  }

  const steps = detail ? 430 : 182
  function strand(j, front) {
    c.save()
    c.lineCap = 'round'
    // A bundle of fine, helical filaments interwoven with the central rail.
    const n = detail ? 16 : 8
    for (let k = 0; k <= n; k++) {
      const base = k === 0
      c.globalCompositeOperation = base ? 'source-over' : 'screen'
      c.lineWidth = base ? d * 0.018 : d * (k === 1 ? 0.0034 : 0.00145)
      c.strokeStyle = base ? (j ? '#4236a5' : '#0572a9') : k % 3 ? (j ? '#9273ff' : '#13ccff') : '#f1feff'
      const offset = (u) => {
        const p = pt(u, j),
          w = u * 42 + k * 2.179
        return base
          ? p
          : [
              p[0] + 0.018 * d * Math.sin(w) * Math.sin(k * 3.7),
              p[1] + 0.024 * d * Math.cos(w + k) * Math.sin(k * 2.44),
              p[2],
            ]
      }
      let prev = offset(0)
      for (let i = 1; i <= steps; i++) {
        const p = offset(i / steps),
          [x, y, z] = p
        if (z >= 0 === front) {
          c.globalAlpha = a * (base ? 0.75 + 0.22 * z : (k === 1 ? 0.73 : 0.43) * (0.82 + 0.48 * z))
          c.beginPath()
          c.moveTo(prev[0], prev[1])
          c.lineTo(x, y)
          c.stroke()
        }
        prev = p
      }
    }
    c.restore()
  }
  function dust(front) {
    for (let i = 0; i < (detail ? 4900 : 2350); i++) {
      const [u, v, q, b, s] = grains[i],
        j = i % 2
      const [x, y, z] = pt(u, j)
      if (z >= 0 !== front) continue
      const w = d * (0.06 + 0.24 * b ** 5),
        xx = x + v * w,
        yy = y + q * w
      c.globalAlpha = a * (0.71 + 0.26 * z) * (0.72 + 0.28 * Math.cos(s + t * 1.52))
      c.fillStyle = b < 0.32 ? (j ? '#9080ff' : '#3accff') : '#edffff'
      let r = d * (0.002 + 0.006 * (1 - b) ** 3) * (0.85 + 0.23 * z)
      c.fillRect(xx, yy, r, r)
      if (b < 0.022 && z > 0.05) glint(c, xx, yy, d * 0.026, j ? '#eadfff' : '#dbffff', 0.8)
    }
  }
  strand(0, false)
  strand(1, false)
  dust(false)
  for (let i = 0; i <= 30; i++) {
    const u = i / 30
    const [x, y, z] = pt(u, 0),
      [, end] = pt(u, 1)
    c.globalAlpha = a * 0.72
    const g = c.createLinearGradient(x, y, x, end)
    g.addColorStop(0, '#58f7ff')
    g.addColorStop(0.5, '#c5e7ff')
    g.addColorStop(1, '#8d83ff')
    c.strokeStyle = g
    c.lineWidth = 0.005 * d
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x, end)
    c.stroke()
    for (let k = 0; k < 10; k++) {
      c.fillStyle = k < 5 ? '#b3f9ff' : '#d0c6ff'
      c.globalAlpha = a * (0.7 + 0.26 * Math.cos(t * 1.5 + i + k))
      c.beginPath()
      c.arc(x, mix(y, end, k / 9), d * (0.006 + 0.001 * z), 0, tau)
      c.fill()
    }
  }
  strand(0, true)
  strand(1, true)
  dust(true)
  c.restore()
}
export function body(c, id, x, y, d, t, detail = false, phase = 0) {
  if (d < 0.25) return
  c.save()
  c.translate(x, y)
  c.globalCompositeOperation = 'screen'
  if (id === 'snail') drawSnail(c, d, t, detail)
  else if (id === 'sun') drawSun(c, d, t, detail)
  else if (id === 'dna') drawHelix(c, d, t, detail, phase)
  c.restore()
}
