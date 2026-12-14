// Color is stable across bodies. The shader and the key both read these data.
export const elements = {
  H: ['Hydrogen', '#ffc970'],
  He: ['Helium', '#dc88e8'],
  O: ['Oxygen', '#59c6f8'],
  Fe: ['Iron', '#f1815e'],
  Si: ['Silicon', '#b499ff'],
  Mg: ['Magnesium', '#4fe3b0'],
  S: ['Sulfur', '#f6df73'],
  C: ['Carbon', '#85deb8'],
  Ni: ['Nickel', '#94a8cf'],
  N: ['Nitrogen', '#7399ff'],
  Ca: ['Calcium', '#ff9ccb'],
  Al: ['Aluminum', '#e1dfcb'],
  Ne: ['Neon', '#ff87af'],
  Na: ['Sodium', '#f7bc77'],
  Cr: ['Chromium', '#70eddc'],
  P: ['Phosphorus', '#ce9b64'],
  Ti: ['Titanium', '#c496fb'],
  Mn: ['Manganese', '#7295dc'],
  Ar: ['Argon', '#acc6ff'],
}

// The giant planets have no unique bulk elemental solution. Use an explicit
// illustrative inventory rather than treating atmospheric spectra as bulk mass.
// Split non-H/He mass by a 2:1 volatile-to-rock assumption. O:C:N = 7:4:1
// atoms in the volatile fraction, and MgSiO3 + Fe in the rock fraction.
function giant(z) {
  const ice = (2 * z) / 3 / (7 * 16 + 4 * 12 + 14)
  const rock = z / 3 / (24.3 + 28.1 + 3 * 16 + 55.85)
  return {
    H: (100 - z) * 0.73,
    He: (100 - z) * 0.27,
    O: 112 * ice + 48 * rock,
    C: 48 * ice,
    N: 14 * ice,
    Mg: 24.3 * rock,
    Si: 28.1 * rock,
    Fe: 55.85 * rock,
  }
}
const raw = {
  // B23 AAG21 mass-weighted over the solar interior. See scripts/solar.py.
  sun: {
    H: 68.3238,
    He: 30.1194,
    O: 0.644,
    C: 0.2186,
    Ne: 0.1904,
    N: 0.155,
    Fe: 0.1324,
    Si: 0.0747,
    Mg: 0.0677,
    S: 0.0372,
    Ar: 0.0077,
    Ni: 0.0076,
    Ca: 0.0064,
    Al: 0.006,
  },
  // Elser et al., Table 3. Major elements in wt%, ppm divided by 10,000.
  mercury: {
    Fe: 64.47,
    O: 14.44,
    Mg: 6.5,
    Al: 1.08,
    Si: 7.05,
    Ni: 3.66,
    S: 0.24,
    Ca: 1.18,
    Cr: 0.718,
    Ti: 0.063,
    P: 0.039,
    Na: 0.02,
  },
  venus: {
    Fe: 31.17,
    O: 30.9,
    Mg: 14.54,
    Al: 1.48,
    Si: 15.82,
    Ni: 1.77,
    S: 1.62,
    Ca: 1.61,
    Cr: 0.406,
    Ti: 0.085,
    P: 0.186,
    Na: 0.139,
    C: 0.0468,
  },
  earth: {
    Fe: 32.04,
    O: 31.67,
    Mg: 14.8,
    Al: 1.43,
    Si: 14.59,
    Ni: 1.72,
    S: 0.89,
    Ca: 1.6,
    Cr: 0.34,
    Ti: 0.08,
    P: 0.12,
    Na: 0.245,
  },
  mars: {
    Fe: 27.24,
    O: 33.75,
    Mg: 14.16,
    Al: 1.21,
    Si: 16.83,
    Ni: 1.58,
    S: 2.2,
    Ca: 1.33,
    Cr: 0.368,
    Ti: 0.065,
    P: 0.11,
    Na: 0.577,
    C: 0.296,
    N: 0.018,
  },
  // NASA/TM-2005-214014, Table 1, bulk Moon values.
  moon: { O: 43.4, Si: 20.3, Mg: 19.3, Fe: 10.6, Ca: 3.22, Al: 3.17, Cr: 0.42, Ti: 0.18, Mn: 0.12 },
  jupiter: giant(10),
  saturn: giant(25),
  uranus: giant(84),
  neptune: giant(85),
}
// NASA giant-planet fact sheets, by volume. Convert the listed gases
// into elemental masses. Use H2, He, CH4 and NH3 where reported.
const gas = {
  jupiter: [89.8, 10.2, 0.3, 0.026],
  saturn: [96.3, 3.25, 0.45, 0.0125],
  uranus: [82.5, 15.2, 2.3, 0],
  neptune: [80, 19, 1.5, 0],
}
function atmosphereMix(id) {
  const [hydrogen, helium, methane, ammonia] = gas[id]
  const mix = {
    H: 1.008 * (2 * hydrogen + 4 * methane + 3 * ammonia),
    He: 4.003 * helium,
    C: 12.011 * methane,
  }
  if (ammonia) mix.N = 14.007 * ammonia
  return mix
}
export function composition(id, atmosphere = false) {
  const entries = Object.entries(atmosphere ? atmosphereMix(id) : raw[id]).sort((a, b) => b[1] - a[1])
  const total = entries.reduce((sum, [, v]) => sum + v, 0)
  // Apportion hundredths of one percent by largest remainder.
  const rows = entries.map(([symbol, v]) => ({
    symbol,
    value: (10000 * v) / total,
    points: Math.floor((10000 * v) / total),
  }))
  const extra = 10000 - rows.reduce((sum, r) => sum + r.points, 0)
  const ranked = rows.slice().sort((a, b) => b.value - b.points - (a.value - a.points))
  for (let i = 0; i < extra; i++) ranked[i].points++
  return rows.map(({ symbol, points }) => [symbol, points / 100])
}
export const sourceNote = (id) =>
  id === 'sun'
    ? 'Whole Sun · B23 model'
    : ['jupiter', 'saturn', 'uranus', 'neptune'].includes(id)
      ? 'Illustrative interior model'
      : 'Whole-body estimate'
export function bands(o, traces = false, atmosphere = false) {
  const list = (atmosphere ? composition(o.id, true) : o.parts).filter(([, p]) => !traces || p < 2)
  const total = list.reduce((v, [, p]) => v + p, 0)
  let sum = 0
  return list.map(([symbol, p]) => {
    const start = sum / total
    sum += p
    return { symbol, percent: p, start, end: sum / total, color: elements[symbol][1] }
  })
}
