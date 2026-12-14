import { byId } from './model.js'

import { composition, sourceNote } from './elements.js'
// Palette (lit surface / core), dominant activity, relative animation rate, geometry.
// Last four numbers give the initial position for landscape and portrait layouts.
const entries = [
  ['sun', '#ff9228', '#fff6b8', 'Fusing plasma', 1, 0.257, 0.484, 0.222, 0.271],
  ['mercury', '#beb4b0', '#ffb699', 'Solid rock · liquid core', 0.15, 0.133, 0.275, 0.14, 0.585],
  ['venus', '#ffc177', '#ff8543', 'Dense atmosphere', 0.48, 0.177, 0.804, 0.185, 0.836],
  ['earth', '#398ffd', '#38f5dc', 'Liquid water · life', 0.72, 0.546, 0.497, 0.545, 0.5],
  ['moon', '#b8c1db', '#e3ceae', 'Mostly solid rock', 0.09, 0.421, 0.847, 0.83, 0.68],
  ['mars', '#ff835e', '#ffe2a0', 'Seasonal ice · gas', 0.25, 0.391, 0.115, 0.506, 0.11],
  ['jupiter', '#ecaa76', '#ffdbba', 'Convection · metallic fluid', 0.74, 0.798, 0.315, 0.824, 0.175],
  ['saturn', '#f5cd87', '#ffe5ae', 'Convection · icy rings', 0.5, 0.734, 0.807, 0.591, 0.856],
  ['uranus', '#5bddde', '#c8fff4', 'Hot dense fluid', 0.25, 0.061, 0.597, 0.139, 0.085],
  ['neptune', '#6689ff', '#b4daff', 'Storms · dense fluid', 0.64, 0.926, 0.658, 0.899, 0.844],
]
export const planets = entries.map(([id, light, core, state, speed, x, y, mx, my]) => ({
  ...byId[id],
  light,
  core,
  state,
  speed,
  parts: composition(id),
  source: sourceNote(id),
  x,
  y,
  mx,
  my,
}))
export const planet = (id) => planets.find((o) => o.id === id)
