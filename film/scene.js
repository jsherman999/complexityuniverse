import { body, sky, loadArt, glow, glint, tau, random, clamp } from '../src/art.js'
import { mix, byId, score } from '../src/model.js'
const canvas = document.querySelector('canvas'),
  c = canvas.getContext('2d', { alpha: false })
const w = 1920,
  h = 1080
const smooth = (k) => k * k * (3 - 2 * k)
const between = (t, a, b) => smooth(clamp((t - a) / (b - a)))
const fade = (t, a, b, s = 0.68) => between(t, a, a + s) * (1 - between(t, b - s, b))
const rnd = random(1742)
const cloud = Array.from({ length: 1650 }, () => [rnd() - 0.5, rnd() - 0.5, rnd(), rnd(), rnd() * tau])
function particles(t, rate = 0.06, color = '#cfccff', amp = 1) {
  c.save()
  c.globalCompositeOperation = 'screen'
  for (const [x, y, z, r, q] of cloud) {
    const dist = ((z + 1 - ((t * rate) % 1)) % 1) + 0.14
    const X = w / 2 + (w * x) / dist + Math.sin(t * 0.2 + q) * 12,
      Y = h / 2 + (h * y) / dist
    if (X < 0 || X > w || Y < 0 || Y > h) continue
    c.globalAlpha = amp * r * Math.sin((dist - 0.14) * Math.PI) * 0.67
    const rad = (0.22 + 0.8 * r) / dist
    c.fillStyle = color
    c.beginPath()
    c.arc(X, Y, rad, 0, tau)
    c.fill()
    if (r > 0.87) glow(c, X, Y, rad * 8, color, 0.44)
  }
  c.restore()
}
function text(
  str,
  x,
  y,
  size,
  font = 'Source',
  align = 'center',
  color = 'white',
  alpha = 1,
  weight = 390,
  tracking = 0,
) {
  c.save()
  c.globalAlpha *= clamp(alpha)
  c.fillStyle = color
  c.font = weight + ' ' + size + 'px ' + font
  c.textAlign = align
  c.letterSpacing = tracking + 'px'
  c.shadowColor = '#000a'
  c.shadowBlur = 12
  c.fillText(str, x, y)
  c.restore()
}
function lower(t, a, b, phrase, tag) {
  const f = fade(t, a, b)
  const shade = c.createLinearGradient(0, 730, 0, 1080)
  shade.addColorStop(0, '#03030b00')
  shade.addColorStop(0.55, '#03030bf2')
  shade.addColorStop(1, '#03030bee')
  c.save()
  c.globalAlpha = f
  c.fillStyle = shade
  c.fillRect(0, 730, w, 350)
  text(tag, 960, 884, 22, 'Plex', 'center', '#c5bbff', 1, 400, 4)
  text(phrase, 960, 962, 52, 'Source', 'center', '#fff', 1, 400, -1)
  c.restore()
}
function arc(x, y, rx, ry, angle, alpha = 0.3, start = 0, end = tau) {
  c.save()
  c.beginPath()
  c.ellipse(x, y, rx, ry, angle, start, end)
  c.strokeStyle = '#c6caee'
  c.globalAlpha *= alpha
  c.lineWidth = 1.35
  c.stroke()
  c.restore()
}
function ticks(x, y, len, alpha) {
  c.save()
  c.globalAlpha *= alpha
  c.fillStyle = '#e7e0ff'
  c.fillRect(x - len * 0.5, y, len, 1)
  for (let i = 0; i <= 40; i++) {
    const dy = i % 10 === 0 ? 22 : i % 5 === 0 ? 13 : 7
    c.fillRect(x - len * 0.5 + (i * len) / 40, y - dy / 2, 1.6, dy)
  }
  c.restore()
}
function shot(t) {
  const bg = between(t, 0, 12) + between(t, 12, 26) + between(t, 26, 40) + between(t, 40, 54)
  sky(c, w, h, t, -bg * 670, bg * 295, 1, bg * 0.043)
  particles(t)
  if (t < 12) {
    const f = between(t, 0, 6.8),
      g = between(t, 6, 11.8)
    const d = 1480 - 785 * f - 454 * g,
      x = 1690 - 300 * f - 118 * g,
      y = 497 - 56 * f
    for (let i = 0; i < 4; i++) arc(x, y, d * (0.72 + i * 0.26), d * (0.48 + i * 0.16), -0.38, 0.34)
    body(c, 'sun', x, y, d, t, true)
    const v = fade(t, 0.45, 6.1)
    text('01    /    PHYSICAL SIZE', 152, 308, 24, 'Plex', 'left', '#ffce8e', v, 400, 3)
    text('How big', 145, 466, 115, 'Source', 'left', '#fff', v, 370, -4)
    text('is the Sun?', 145, 590, 115, 'Source', 'left', '#fff', v, 370, -4)
    text(
      'About 1.4 million kilometers across.',
      152,
      697,
      38,
      'Manrope',
      'left',
      '#e8e6f0',
      fade(t, 1.55, 6.1),
      470,
    )
    const u = fade(t, 6, 12)
    text('02    /    A THOUGHT EXPERIMENT', 152, 308, 24, 'Plex', 'left', '#c4bafc', u, 400, 3)
    text('What if size', 145, 452, 97, 'Source', 'left', '#fff', u, 370, -3)
    text('measured', 145, 561, 97, 'Source', 'left', '#fff', u, 370, -3)
    text('organization?', 145, 670, 97, 'Source', 'left', '#fff', u, 370, -3)
    ticks(x, y + d * 0.5 + 65, d, u)
    text('25 CU', x, y + d * 0.5 + 135, 30, 'Plex', 'center', '#ffbf72', fade(t, 9, 12))
  } else if (t < 18) {
    const f = (t - 12) / 6
    const x = 960,
      y = 418,
      d = 620 - 235 * f
    for (let i = 0; i < 6; i++) {
      const angle = i * 0.42 + t * 0.08
      arc(x, y, d * (0.88 + i * 0.055), d * 0.41, angle, 0.29)
      const a = t * 0.46 + i
      glint(
        c,
        x + d * ((0.88 + i * 0.055) * Math.cos(a) * Math.cos(angle) - 0.41 * Math.sin(a) * Math.sin(angle)),
        y + d * ((0.88 + i * 0.055) * Math.cos(a) * Math.sin(angle) + 0.41 * Math.sin(a) * Math.cos(angle)),
        8,
        '#ffd49a',
        0.83,
      )
    }
    body(c, 'sun', x, y, d, t, true)
    lower(
      t,
      12,
      18,
      'A few rules capture how pressure balances gravity.',
      'THE SUN    /    25 COMPLEXITY UNITS',
    )
  } else if (t < 27) {
    const f = between(t, 18, 27.4)
    c.save()
    c.translate(960, 426)
    c.rotate(0.76 + 0.11 * f)
    body(c, 'dna', 0, 0, 2250 - 1240 * f, t * 1.42, true)
    c.restore()
    particles(t, 0.129, '#8bdfff', 0.8)
    lower(t, 18, 22.4, 'The shape of DNA repeats.', 'DNA    /    STRUCTURE')
    lower(t, 22.3, 27, 'Its genetic message depends on the order of the bases.', 'DNA    /    SEQUENCE')
  } else if (t < 33) {
    const f = between(t, 26, 35),
      d = 1030 - 165 * f
    for (let i = 0; i < 5; i++) arc(530, 416, d * (0.38 + i * 0.16), d * (0.17 + i * 0.076), -0.18, 0.25)
    body(c, 'sun', 535, 414, d * 0.25, t, true)
    body(c, 'dna', 1266, 416, d * 0.65, t * 1.42, true)
    ticks(535, 760, d * 0.25, fade(t, 27, 33))
    ticks(1266, 760, d * 0.65, fade(t, 27, 33))
    text('SUN   /   25', 535, 816, 26, 'Plex', 'center', '#ffc16e', fade(t, 27, 33))
    text('DNA   /   65', 1266, 816, 26, 'Plex', 'center', '#8ef2ff', fade(t, 27, 33))
    lower(
      t,
      27,
      33,
      'Give that information weight, and DNA outgrows the Sun.',
      'A MILLION BASE PAIRS    /    65 COMPLEXITY UNITS',
    )
  } else if (t < 42) {
    const q = between(t, 33, 41.5),
      d = 3850 - 2660 * q
    const x = 960 + 850 * (1 - q),
      y = 421 + 90 * (1 - q)
    body(c, 'snail', x, y, d, t, true)
    particles(t, 0.052, '#ffbb76', 1)
    lower(
      t,
      33,
      37.65,
      'A snail senses food. Signals travel along nerves.',
      'GARDEN SNAIL    /    SENSATION',
    )
    lower(
      t,
      37.55,
      42,
      'Waves of muscle carry the whole animal forward.',
      'GARDEN SNAIL    /    100 COMPLEXITY UNITS',
    )
  } else if (t < 48) {
    const s = between(t, 41, 49),
      d = 780 - 98 * s
    for (let i = 0; i < 5; i++) arc(300, 395, 310 + i * 300, 123 + i * 116, -0.16, 0.26)
    for (const [id, x] of [
      ['sun', 285],
      ['dna', 746],
      ['snail', 1420],
    ]) {
      const o = byId[id],
        len = (d * score(o)) / 100
      body(c, id, x, 412, len, t, true)
      ticks(x, 715, len, fade(t, 42, 48))
      text(
        o.name.toUpperCase() + '   /   ' + score(o),
        x,
        782,
        25,
        'Plex',
        'center',
        o.color,
        fade(t, 42, 48),
        400,
        2,
      )
    }
    lower(
      t,
      42,
      48,
      'On this scale, a garden snail is four Suns wide.',
      'LAYERS    +    SPECIALIZATION    +    COORDINATION    +    STORED INSTRUCTIONS',
    )
  } else {
    const f = fade(t, 48, 53.9, 1.05),
      q = between(t, 48, 54)
    glow(c, 960, 486, 780, '#513292', 0.23)
    for (let i = 0; i < 5; i++) arc(960, 534, 834 + i * 100 + q * 80, 274 + i * 70, -0.12, 0.27 * f)
    text('Complexity Universe', 960, 550, 127 + q * 7, 'Source', 'center', '#fff', f, 370, -5)
    text(
      'An imagined scale. Change the weights and the universe changes.',
      960,
      655,
      32,
      'Manrope',
      'center',
      '#cfcae8',
      f,
      460,
    )
  }
  let a = fade(t, 0, 54, 1.1)
  for (const cut of [12, 18, 27, 33, 42, 48]) a *= between(Math.abs(t - cut), 0, 0.42)
  c.fillStyle = 'rgba(2,2,8,' + (1 - a) + ')'
  c.fillRect(0, 0, w, h)
}
await Promise.all([
  loadArt(),
  document.fonts.load('370 90px Source'),
  document.fonts.load('460 38px Manrope'),
  document.fonts.load('400 24px Plex'),
])
window.frame = (t) => {
  shot(t)
  return canvas.toDataURL('image/jpeg', 0.963).split(',')[1]
}
shot(4)
