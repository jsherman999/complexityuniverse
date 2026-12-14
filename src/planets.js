import { byId } from './model.js'

// A two- or three-reservoir material budget, by approximate mass.
// All planets use the same radial encoding. The cross sections are compositional charts.
const rocky = (metal) => [
  ['Iron-rich core', metal],
  ['Silicate rock', 100 - metal],
]
const giant = (heavy) => [
  ['Heavier materials', heavy],
  ['Hydrogen & helium', 100 - heavy],
]
// Palette (lit surface / core), dominant activity, relative animation rate, geometry.
// Last four numbers give the initial position for landscape and portrait layouts.
const entries = [
  [
    'sun',
    '#ff9228',
    '#fff6b8',
    'Fusing plasma',
    1,
    [
      ['Heavier elements', 2],
      ['Helium', 27],
      ['Hydrogen', 71],
    ],
    0.257,
    0.484,
    0.222,
    0.271,
  ],
  ['mercury', '#beb4b0', '#ffb699', 'Solid rock · liquid core', 0.15, rocky(67), 0.133, 0.275, 0.14, 0.585],
  ['venus', '#ffc177', '#ff8543', 'Dense atmosphere', 0.48, rocky(32), 0.177, 0.804, 0.185, 0.836],
  ['earth', '#398ffd', '#38f5dc', 'Liquid water · life', 0.72, rocky(33), 0.546, 0.497, 0.545, 0.5],
  ['moon', '#b8c1db', '#e3ceae', 'Mostly solid rock', 0.09, rocky(1), 0.421, 0.847, 0.83, 0.68],
  ['mars', '#ff835e', '#ffe2a0', 'Seasonal ice · gas', 0.25, rocky(20), 0.391, 0.115, 0.506, 0.11],
  [
    'jupiter',
    '#ecaa76',
    '#ffdbba',
    'Convection · metallic fluid',
    0.74,
    giant(15),
    0.798,
    0.315,
    0.824,
    0.175,
  ],
  ['saturn', '#f5cd87', '#ffe5ae', 'Convection · icy rings', 0.5, giant(25), 0.734, 0.807, 0.591, 0.856],
  ['uranus', '#5bddde', '#c8fff4', 'Hot dense fluid', 0.25, giant(84), 0.061, 0.597, 0.139, 0.085],
  ['neptune', '#6689ff', '#b4daff', 'Storms · dense fluid', 0.64, giant(85), 0.926, 0.658, 0.899, 0.844],
]
export const planets = entries.map(([id, light, core, state, speed, parts, x, y, mx, my]) => ({
  ...byId[id],
  light,
  core,
  state,
  speed,
  parts,
  x,
  y,
  mx,
  my,
}))
export const planet = (id) => planets.find((o) => o.id === id)
export function layerColor(o, index) {
  return [o.core, '#df6241', o.light][index === 0 ? 0 : index === o.parts.length - 1 ? 2 : 1]
}
