import { createMap } from './map.js'
import { defaults, dimensions, formatSize, score, byId } from './model.js'
import { planets, layerColor } from './planets.js'
import { icon } from './icons.js'

const $ = (q) => document.querySelector(q)
const browse = $('#browse'),
  catalog = $('#catalog'),
  detail = $('#detail'),
  model = $('#model'),
  film = $('#film')
const player = $('#player'),
  music = $('#music'),
  sound = $('#sound')
let map,
  selected = null,
  physical = false,
  weights = defaults.slice(),
  resume = false,
  timeout
function notify(str) {
  $('#toast').textContent = str
  $('#toast').hidden = false
  clearTimeout(timeout)
  timeout = setTimeout(() => ($('#toast').hidden = true), 3400)
}
function showCatalog(show) {
  catalog.hidden = !show
  browse.setAttribute('aria-expanded', show)
  if (show) {
    if (selected) closeDetail()
    catalog.scrollTop = 0
  }
}
function renderList() {
  $('#list').innerHTML = planets
    .map(
      (o) =>
        '<button style="--tone:' +
        o.color +
        '"><i class="orb"></i>' +
        o.name +
        '<small>' +
        (o.id === 'earth' && !physical ? score(o, weights) + '–100 CU' : formatSize(o, physical, weights)) +
        '</small></button>',
    )
    .join('')
  $('#list')
    .querySelectorAll('button')
    .forEach((b, i) => (b.onclick = () => inspect(planets[i])))
}
function closeDetail() {
  detail.hidden = true
  selected = null
  map.select(null)
}
function inspect(o) {
  showCatalog(false)
  selected = o
  map.select(o)
  detail.hidden = false
  detail.scrollTop = 0
  renderDetail()
}
function renderDetail() {
  const o = selected
  const earth = o.id === 'earth'
  const key =
    earth && !physical
      ? '<p><strong>DNA canopy</strong> · Taller strands mark more recorded species, up to a span of 100 CU. Survey effort varies. Tap or point at the globe to sample it.</p>'
      : ''
  const bars = o.parts
    .map(([, p], i) => '<span style="--c:' + layerColor(o, i) + ';width:' + p + '%"></span>')
    .join('')
  const rows = o.parts
    .map(
      ([name, p], i) =>
        '<div class="row"><span><i style="--c:' +
        layerColor(o, i) +
        '"></i>' +
        name +
        '</span><b>' +
        p +
        '%</b></div>',
    )
    .join('')
  const ratings = dimensions
    .map(([name], i) => '<div class="row"><span>' + name + '</span><b>' + o.ratings[i] + ' / 5</b></div>')
    .join('')
  $('article').style.setProperty('--tone', o.color)
  $('article').innerHTML =
    '<span class="eyebrow">' +
    o.kind.toUpperCase() +
    '</span><h2>' +
    o.name +
    '</h2><b>' +
    score(o, weights) +
    ' CU &nbsp;·&nbsp; ' +
    o.length +
    '</b>' +
    key +
    '<h4>Material mix</h4><div class="bar">' +
    bars +
    '</div>' +
    rows +
    '<small>Approximate shares by mass</small><button id="cut" aria-pressed="false">' +
    icon('network') +
    ' Show cross section</button>' +
    '<p><strong>' +
    o.state +
    '</strong> · ' +
    o.story +
    '</p><details><summary>Complexity ratings</summary>' +
    ratings +
    '</details>'
  $('#cut').onclick = () => {
    const show = $('#cut').getAttribute('aria-pressed') === 'false'
    $('#cut').setAttribute('aria-pressed', show)
    $('#cut').innerHTML = icon('network') + (show ? ' Hide cross section' : ' Show cross section')
    map.cut(show)
  }
  map.cut(false)
  $('.step span').textContent = String(planets.indexOf(o) + 1).padStart(2, '0') + ' / ' + planets.length
}
function step(i) {
  inspect(planets[(planets.indexOf(selected) + i + planets.length) % planets.length])
}
function changeMode(p) {
  physical = p
  map.physical(p)
  $('#complex').setAttribute('aria-pressed', !p)
  $('#physical').setAttribute('aria-pressed', p)
  if (selected) renderDetail()
  renderList()
  $('#guide span:last-child').innerHTML = p
    ? icon('ruler') + 'Compressed diameters'
    : icon('pointer') + 'Select to inspect'
}
function sliders() {
  $('#weights').innerHTML = dimensions
    .map(
      ([key, explain], i) =>
        '<label title="' +
        explain +
        '">' +
        key +
        '<input type="range" min="0.1" max="3" value="' +
        weights[i] +
        '" step="0.1"><output></output></label>',
    )
    .join('')
  $('#weights')
    .querySelectorAll('input')
    .forEach((slider, i) => {
      slider.oninput = () => {
        weights[i] = +slider.value
        updateComparison()
      }
    })
  updateComparison()
}
function updateComparison() {
  $('#weights')
    .querySelectorAll('output')
    .forEach((el, i) => (el.value = weights[i].toFixed(1) + '×'))
  $('#comparison').innerHTML = ['sun', 'earth', 'dna', 'snail']
    .map((k) => {
      const o = byId[k]
      return (
        '<span style="--tone:' +
        o.color +
        '">' +
        o.name +
        '<small>' +
        score(o, weights) +
        ' CU</small></span>'
      )
    })
    .join('')
  map.reweight(weights)
  renderList()
  if (selected) renderDetail()
}
function syncMusic() {
  const on = !music.paused
  sound.innerHTML = icon(on ? 'playing' : 'mute')
  sound.setAttribute('aria-pressed', on)
  sound.title = on ? 'Pause soundtrack' : 'Play soundtrack'
  sound.setAttribute('aria-label', sound.title)
}
async function playMusic() {
  try {
    await music.play()
  } catch {
    notify('Soundtrack could not play. Try again.')
  }
}
async function watch() {
  showCatalog(false)
  resume = !music.paused
  music.pause()
  film.showModal()
  map.pause(true)
  try {
    player.currentTime = 0
    await player.play()
  } catch {
    player.controls = true
  }
}
function bind() {
  renderList()
  sliders()
  $('#physical').onclick = () => changeMode(true)
  $('#complex').onclick = () => changeMode(false)
  browse.onclick = () => showCatalog(catalog.hidden)
  $('#catalog .close').onclick = () => showCatalog(false)
  $('#detail .close').onclick = closeDetail
  $('#prev').onclick = () => step(-1)
  $('#next').onclick = () => step(1)
  $('#space').addEventListener('pointerdown', () => showCatalog(false))
  $('#about').onclick = () => {
    showCatalog(false)
    model.showModal()
    model.scrollTop = 0
  }
  for (const dialog of [film, model]) {
    dialog.querySelector('.close').onclick = () => dialog.close()
    dialog.onclick = (e) => {
      const r = dialog.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        dialog.close()
    }
  }
  $('#defaults').onclick = () => {
    weights = defaults.slice()
    sliders()
  }
  $('#apply').onclick = () => {
    model.close()
    changeMode(false)
  }
  $('#watch').onclick = watch
  film.onclose = () => {
    player.pause()
    map.pause(false)
    if (resume) playMusic()
  }
  sound.onclick = () => (music.paused ? playMusic() : music.pause())
  music.onplay = music.onpause = syncMusic
  const reset = () => {
    if (selected) closeDetail()
    showCatalog(false)
    map.reset()
  }
  $('#reset').onclick = reset
  $('#amount').onclick = () => map.reset()
  $('#plus').onclick = () => map.magnify(1.35)
  $('#minus').onclick = () => map.magnify(1 / 1.35)
  window.onkeydown = (e) => {
    if (film.open || model.open || e.metaKey || e.ctrlKey || e.altKey) return
    const arrows = { ArrowLeft: [-45, 0], ArrowRight: [45, 0], ArrowDown: [0, 45], ArrowUp: [0, -45] }
    if (e.key === 'Escape') {
      if (selected) closeDetail()
      else showCatalog(false)
    } else if (e.key === '0') reset()
    else if ('=+'.includes(e.key)) map.magnify(1.35)
    else if (e.key === '-') map.magnify(1 / 1.35)
    else if (e.key in arrows) {
      e.preventDefault()
      ;(e.shiftKey ? map.move : map.rotate)(...arrows[e.key])
    }
  }
}
try {
  map = await createMap(inspect)
  bind()
  $('#loading').hidden = true
} catch (err) {
  console.error(err)
  $('#loading').innerHTML =
    'This map needs WebGL 2 and the project files.<br><a href="assets/complexity-universe.mp4">Watch the short film</a>'
  $('#watch').onclick = () => {
    film.showModal()
    player.play()
  }
  film.onclose = () => player.pause()
  $('#film .close').onclick = () => film.close()
}
