import { createMap } from './map.js'
import { defaults, dimensions, formatSize, score, byId } from './model.js'
import { planets } from './planets.js'
import { elements, bands } from './elements.js'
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
  const living = o.id === 'earth' && !physical
  const giant = o.source.startsWith('Illustrative')
  const key = living
    ? `<div id="canopy">
    <p><strong>DNA canopy</strong> · Taller, denser fibers mark more diverse vertebrate lineages on land. Zoom in to see the double helices.</p>
    <div class="regions"><button data-region="amazon">Amazon</button><button data-region="sahara">Sahara</button><button data-region="dna">See DNA</button></div>
    <small>Tap the globe for a diversity score out of 100.</small></div>`
    : ''
  const ratings = dimensions
    .map(([name], i) => '<div class="row"><span>' + name + '</span><b>' + o.ratings[i] + ' / 5</b></div>')
    .join('')
  $('article').style.setProperty('--tone', o.color)
  $('article').innerHTML = `
   <span class="eyebrow">${o.kind.toUpperCase()}</span>
   <h2>${o.name}</h2>
   <b>${score(o, weights)} CU &nbsp;·&nbsp; ${o.length}</b>
   ${key}
   <button id="cut" aria-pressed="false"></button>
   <div class="elements">
    <h4>Elements by mass</h4>
    <small id="basis">${o.source}</small>
    ${giant ? '<div class="regions" id="sample"><button aria-pressed="true">Whole planet</button><button aria-pressed="false">Atmosphere</button></div>' : ''}
    <div id="subset" hidden><button aria-pressed="true">All elements</button><button aria-pressed="false">Below 2%</button></div>
    <div class="bar"></div>
    <div class="legend"></div>
    <small id="readout"></small>
    <small id="note" hidden>${giant ? 'Giant-planet interiors are uncertain. These shares illustrate one possible mixture. ' : ' '}Band width shows mass share. The order is by abundance, from the center out.</small>
   </div>
   <p><strong>${o.state}</strong> · ${o.story}</p>
   <details><summary>Complexity ratings</summary>${ratings}</details>`
  let cut = false,
    traces = false,
    atmosphere = false
  function legend() {
    map.key(traces, atmosphere)
    const parts = bands(o, traces, atmosphere)
    const sum = parts.reduce((t, p) => t + p.percent, 0)
    const prompt = traces
      ? 'Magnified bands · ' + sum.toFixed(2) + '% of listed mass'
      : 'Select an element to locate its band.'
    $('.bar').innerHTML = parts
      .map((p) => '<span style="--c:' + p.color + ';width:' + 100 * (p.end - p.start) + '%"></span>')
      .join('')
    $('.legend').innerHTML = parts
      .map(
        ({ symbol, percent, color }) =>
          '<button class="element" style="--c:' +
          color +
          '"><i>' +
          symbol +
          '</i><span>' +
          elements[symbol][0] +
          '</span><b>' +
          percent.toFixed(2) +
          '%</b></button>',
      )
      .join('')
    $('#readout').textContent = prompt
    if (giant) {
      $('#basis').textContent = atmosphere ? 'Observed gases · NASA fact sheets' : o.source
      $('#note').textContent = atmosphere
        ? 'Gas measurements converted to elemental mass shares. These describe the atmosphere alone.'
        : 'The interior is uncertain. These shares illustrate one possible bulk mixture. Width shows mass share.'
      $('#sample').hidden = !cut
      document.querySelectorAll('#sample button').forEach((b, i) => {
        b.setAttribute('aria-pressed', atmosphere === !!i)
        b.onclick = () => {
          traces = false
          atmosphere = !!i
          legend()
        }
      })
    }
    $('#subset').hidden = !cut || !bands(o, true, atmosphere).length
    document.querySelectorAll('#subset button').forEach((b, i) => {
      b.setAttribute('aria-pressed', traces === !!i)
      b.onclick = () => {
        traces = !!i
        legend()
      }
    })
    document.querySelectorAll('.element').forEach((button, i) => {
      button.onpointerenter = () => {
        if (cut) map.highlight(i)
      }
      button.onpointerleave = () => map.highlight(-1)
      button.onfocus = () => {
        if (cut) map.highlight(i)
      }
      button.onblur = () => map.highlight(-1)
      button.onclick = () => {
        const symbol = parts[i].symbol
        if (!cut) drawSection(true)
        if (!traces && parts[i].percent < 2) {
          traces = true
          legend()
        }
        map.highlight(bands(o, traces, atmosphere).findIndex((p) => p.symbol === symbol))
      }
    })
  }
  function drawSection(show) {
    cut = show
    traces = false
    atmosphere = false
    map.cut(cut)
    if (living) $('#canopy').hidden = cut
    $('#note').hidden = !cut
    $('#cut').setAttribute('aria-pressed', cut)
    $('#cut').innerHTML =
      '<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 3v18m0-15a6 6 0 0 1 0 12m0-9a3 3 0 0 1 0 6"/></svg>' +
      (cut ? 'Hide cross section' : 'Show cross section')
    detail.scrollTop = 0
    legend()
  }
  $('#cut').onclick = () => drawSection(!cut)
  drawSection(false)
  for (const button of document.querySelectorAll('[data-region]')) {
    button.setAttribute('aria-pressed', 'false')
    button.onclick = () => map.region(button.dataset.region)
  }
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
