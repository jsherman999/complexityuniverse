// The four ratings are editorial judgments at the stated resolution.
// Distance, coordinates and orbital paths are schematic throughout.
export const dimensions = [
  ['Layers', 'How many nested levels help describe the object, from materials to whole systems?'],
  ['Specialization', 'How many different jobs do its parts perform?'],
  ['Coordination', 'How strongly do processes depend on each other or respond to feedback?'],
  [
    'Stored instructions',
    'How much specific biological sequence information must the description preserve?',
  ],
]
export const defaults = [1, 1, 1, 1]
export const score = (object, weights = defaults) =>
  Math.round(
    (20 * weights.reduce((sum, w, i) => sum + w * object.ratings[i], 0)) / weights.reduce((a, b) => a + b),
  )
// A power transform preserves the order of lengths across ~13 orders of magnitude.
export const compressed = (o) => 52 * (o.km / 1400000) ** 0.32
export const mix = (a, b, t) => a + (b - a) * t
export const objects = [
  [
    'sun',
    'Sun',
    'Star',
    [2, 1, 2, 0],
    1400000,
    '1.4 million km',
    '#ffb266',
    'Gravity pulls inward. Pressure pushes back. A few relationships capture the Sun’s broad structure, even as hot plasma churns and magnetic fields twist. Describing every solar storm would give a very different score.',
  ],
  [
    'mercury',
    'Mercury',
    'Rocky planet',
    [1, 1, 0, 0],
    4879,
    '4,879 km',
    '#d2c6bc',
    'A large metallic core lies beneath a thin rocky exterior. This sketch keeps the contrast between metal and rock and leaves out the history written in individual craters.',
  ],
  [
    'venus',
    'Venus',
    'Rocky planet',
    [2, 1, 1, 0],
    12104,
    '12,104 km',
    '#fbd191',
    'A dense atmosphere holds heat near the rocky surface. Cloud layers and circulating gases add structure to a description that starts with a core, mantle and crust.',
  ],
  [
    'earth',
    'Earth',
    'Rocky planet',
    [3, 2, 2, 0],
    12756,
    '12,756 km',
    '#90c2ff',
    'Oceans, ice, air and moving rock exchange heat and matter. The sphere scores Earth’s geology and climate. The living canopy adds the organization found on its surface.',
  ],
  [
    'moon',
    'Moon',
    'Natural satellite',
    [1, 1, 0, 0],
    3475,
    '3,475 km',
    '#d4d3e4',
    'A crust, mantle and small core give the Moon a layered interior. At this resolution its surface preserves a history of impacts with little ongoing circulation.',
  ],
  [
    'mars',
    'Mars',
    'Rocky planet',
    [1, 1, 1, 0],
    6792,
    '6,792 km',
    '#fe9d80',
    'Carbon dioxide freezes onto the poles and returns to the air with the seasons. This exchange links the surface to a thin, dusty atmosphere.',
  ],
  [
    'jupiter',
    'Jupiter',
    'Gas giant',
    [2, 1, 2, 0],
    142984,
    '142,984 km',
    '#f0c39c',
    'Stripes and vortices emerge from heat, rotation and moving gas. We count the layers and their interactions, while treating recurring bands as instances of one pattern.',
  ],
  [
    'saturn',
    'Saturn',
    'Gas giant',
    [2, 1, 2, 0],
    120536,
    '120,536 km',
    '#f3d6a2',
    'Storms move through layers of gas above a dense interior. Repeated ice particles make a spectacular ring system. We use the globe alone for both size comparisons.',
  ],
  [
    'uranus',
    'Uranus',
    'Ice giant',
    [2, 1, 1, 0],
    51118,
    '51,118 km',
    '#92e4ed',
    'A hydrogen-rich atmosphere surrounds a deep, hot fluid interior. Its extreme tilt changes the distribution of sunlight over a year, driving unusual seasons.',
  ],
  [
    'neptune',
    'Neptune',
    'Ice giant',
    [2, 1, 1, 0],
    49528,
    '49,528 km',
    '#93aeff',
    'Fast winds and dark storms move through a banded atmosphere. At this level of detail the broad layers and flows earn the same ratings as Uranus.',
  ],
  [
    'dna',
    'DNA',
    'Molecule',
    [3, 3, 2, 5],
    3.4e-7,
    '0.34 mm',
    '#72e9fb',
    'The double helix repeats. The order of its bases can vary at every step. Imagine a million base pairs carrying many genes and regulatory regions. A repeating stretch of the same length would score much lower.',
  ],
  [
    'snail',
    'Garden snail',
    'Organism',
    [5, 5, 5, 5],
    4e-5,
    '4 cm',
    '#ffc678',
    'A tentacle senses food. Nerves carry the signal. Muscles contract in waves along the foot. A snail links genes, cells, tissues and organs in a living system that senses, moves and repairs itself.',
  ],
].map(([id, name, kind, ratings, km, length, color, story]) => ({
  id,
  name,
  kind,
  ratings,
  km,
  length,
  color,
  story,
}))
export const byId = Object.fromEntries(objects.map((o) => [o.id, o]))
export const formatSize = (o, physical, w) => (physical ? o.length : score(o, w) + ' CU')

// Keep the reference endpoints at 0 and 100 while compressing small globes.
export const mapSpan = (cu) => cu * (0.24 + (0.76 * cu) / 100)
export const physicalSpan = (o) => 0.46 * compressed(o)
