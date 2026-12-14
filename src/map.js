import * as T from '../vendor/three.js'
import { loadArt, sky, clamp, random, tau } from './art.js'
import { score, physicalSpan, mapSpan, mix, formatSize, defaults } from './model.js'
import { planets } from './planets.js'
import { loadDiversity, coastlines, regions, direction } from './life.js'
import { elements } from './elements.js'
import { createPlanet } from './spheres.js'

const V = T.Vector3,
  Q = T.Quaternion
const $ = (s) => document.querySelector(s)
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
const ease = (v, to, f) => (Math.abs(v - to) < 0.0001 ? to : mix(v, to, f))
const rng = random(991)
function orbit(parent, origin, through, ratio, tilt, shade, belt = false) {
  // Meet each marker in the initial projection, with a consistent orbital tilt.
  const v = through.clone().sub(origin),
    a = Math.cos(tilt),
    b = Math.sin(tilt)
  const x = v.x * a + v.y * b,
    y = (v.y * a - v.x * b) / ratio
  const radius = Math.hypot(x, y)
  const depth = Math.sqrt(1 - ratio * ratio)
  const path = []
  for (let i = 0; i < (belt ? 3300 : 340); i++) {
    const th = tau * (belt ? rng() : i / 340)
    const r = radius * (belt ? 1 + (rng() - 0.5) * rng() * 0.13 : 1)
    const q = r * Math.cos(th),
      s = r * Math.sin(th)
    path.push(
      q * a - s * ratio * b + origin.x,
      q * b + s * ratio * a + origin.y,
      origin.z + s * depth + (belt ? (rng() - 0.5) * 0.017 * r : 0),
    )
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(path, 3))
  const props = { transparent: true, color: 0xbecaf8, depthWrite: false, opacity: shade }
  const item = belt
    ? new T.Points(geo, new T.PointsMaterial({ ...props, size: 1.03, sizeAttenuation: false }))
    : new T.LineLoop(geo, new T.LineBasicMaterial(props))
  parent.add(item)
  return origin.z + y * depth
}

export async function createMap(inspect) {
  const canvas = $('#space'),
    back = $('#sky'),
    labels = $('#labels')
  const [sites, coast] = await Promise.all([loadDiversity(), coastlines(), loadArt(true)])
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 500000)
  camera.position.z = 200000
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'low-power',
  })
  const world = new T.Group(),
    paths = new T.Group()
  world.add(paths)
  scene.add(world)
  const bodies = planets.map((o) => {
    const item = createPlanet(o, sites)
    const label = document.createElement('button')
    label.className = 'label'
    label.dataset.id = o.id
    label.innerHTML = '<span>' + o.name + '</span><small></small>'
    label.addEventListener('click', () => inspect(o))
    label.style.setProperty('--tone', o.color)
    labels.append(label)
    world.add(item.group)
    return { ...item, label, home: new V(), at: new V(), base: 1 }
  })
  const find = (id) => bodies.find((b) => b.o.id === id)
  const earth = find('earth'),
    sun = find('sun')
  earth.group.add(coast)
  const index = new Map(sites.map((s) => [s.lat * 360 + s.lon, s.index]))
  const marker = document.createElement('div')
  marker.id = 'region'
  marker.hidden = true
  $('#space').after(marker)
  const globePose = new Q()
    .setFromAxisAngle(new V(0, 0, 1), -0.36)
    .multiply(new Q().setFromAxisAngle(new V(0, 1, 0), -0.19))
  let looking = null,
    sliceBands = [],
    shown = -1
  function highlight(i) {
    if (!selected) return
    if (shown !== i) {
      selected.uniforms.chosen.value = i
      $('#detail')
        .querySelectorAll('.element')
        .forEach((el, k) => el.classList.toggle('lit', i === k))
      shown = i
      dirty = true
    }
  }
  function key(traces, atmosphere = false) {
    if (!selected) return
    sliceBands = selected.setBands(traces, atmosphere)
    shown = -1
    sample = null
    probe.hidden = true
    dirty = true
  }
  function clearRegion() {
    looking = null
    marker.hidden = true
    for (const button of document.querySelectorAll('[data-region]'))
      button.setAttribute('aria-pressed', 'false')
  }
  function region(id) {
    const old = looking
    clearRegion()
    pose.identity()
    fitSelected()
    if (id === old) return
    looking = id
    const point = regions[id === 'dna' ? 'amazon' : id]
    earth.uniforms.region.value.copy(direction(point.lat, point.lon))
    const { lon, lat } = point
    const headOn = new Q()
      .setFromAxisAngle(new V(1, 0, 0), (lat * tau) / 360)
      .multiply(new Q().setFromAxisAngle(new V(0, 1, 0), (-lon * tau) / 360))
    const macro = id === 'dna'
    pose
      .setFromAxisAngle(new V(0, 1, 0), macro ? 1.3 : 1.01)
      .multiply(headOn)
      .multiply(globePose.clone().invert())
    const narrow = w <= 760 && h > 520
    if (macro) {
      const r = Math.min(w * 0.41, narrow ? h * 0.28 : h * 0.55)
      target.zoom = clamp((2 * r) / (mapSpan(35) * unit), 0.45, 64)
      const bodyRadius = (mapSpan(score(earth.o, target.weights)) * unit * target.zoom) / 2
      const maxGrowth = (100 * unit * target.zoom) / 2 - bodyRadius
      target.pan.x -= 0.96 * bodyRadius + 0.284 * maxGrowth
    } else {
      target.zoom *= 1.35
      target.pan.x -= narrow ? w * 0.18 : w * 0.095
    }
    document.querySelector('[data-region="' + id + '"]').setAttribute('aria-pressed', 'true')
    sample = null
    dirty = skyDirty = true
  }
  function showRegion() {
    if (!looking || looking === 'dna') {
      marker.hidden = true
      return
    }
    const { lat, lon } = regions[looking]
    const pt = direction(lat, lon).applyQuaternion(globePose).applyQuaternion(rotation)
    const x = earth.at.x + pt.x * earth.base * zoom,
      y = earth.at.y - pt.y * earth.base * zoom
    marker.style.transform = 'translate(' + x + 'px,' + y + 'px)'
    marker.hidden = pt.z < 0 || x < 0 || x > w || y < 0 || y > h
    marker.textContent =
      (looking === 'amazon' ? 'Amazon' : 'Sahara') + ' · ' + (100 * index.get(lat * 360 + lon)).toFixed(1)
  }
  const probe = $('#probe')
  let sample = null
  function readPoint() {
    if (selected && sample && target.cut && !pointers.size) {
      const dx = sample.x - selected.at.x,
        dy = sample.y - selected.at.y
      const r = Math.hypot(dx, dy) / (selected.base * zoom)
      const band = dx >= 0 ? sliceBands.findIndex((b) => r >= b.start && r <= b.end) : -1
      highlight(band)
      if (band >= 0) {
        const { symbol, percent, color } = sliceBands[band]
        const text =
          elements[symbol][0] +
          ' · ' +
          symbol +
          '<br><strong style="color:' +
          color +
          '">' +
          percent.toFixed(2) +
          '% by mass</strong>'
        if (probe.innerHTML !== text) probe.innerHTML = text
        positionProbe()
        return
      }
    }
    if (!sample || selected !== earth || target.physical || target.cut || pointers.size) {
      probe.hidden = true
      return
    }
    const r = earth.base * zoom
    const x = (sample.x - earth.at.x) / r,
      y = (earth.at.y - sample.y) / r
    if (x * x + y * y > 1) {
      probe.hidden = true
      return
    }
    const v = new V(x, y, Math.sqrt(1 - x * x - y * y))
      .applyQuaternion(rotation.clone().invert())
      .applyQuaternion(coast.quaternion.clone().invert())
    const lat = clamp(Math.floor((Math.asin(v.y) * 360) / tau) + 0.5, -89.5, 89.5)
    const lon = clamp(Math.floor((Math.atan2(v.x, v.z) * 360) / tau) + 0.5, -179.5, 179.5)
    const amount = index.get(lat * 360 + lon)
    const coord =
      Math.abs(lat) + '°' + (lat > 0 ? 'N' : 'S') + '  ' + Math.abs(lon) + '°' + (lon > 0 ? 'E' : 'W')
    const value = amount ? 'Diversity · ' + (amount * 100).toFixed(1) + ' / 100' : 'No terrestrial data'
    const str = coord + '<br><strong>' + value + '</strong>'
    if (probe.innerHTML !== str) probe.innerHTML = str
    positionProbe()
  }
  function positionProbe() {
    probe.style.left = clamp(sample.x + 15, 8, w - 225) + 'px'
    probe.style.top = Math.max(6, sample.y - 83) + 'px'
    probe.hidden = false
  }
  const rotation = new Q(),
    pose = new Q(),
    pan = new V(),
    focus = new V()
  const target = { zoom: 1, pan: new V(), physical: 0, weights: defaults.slice(), cut: 0 }
  let w,
    h,
    px,
    portrait,
    compact,
    unit,
    posY,
    zoom = 1,
    mode = 0,
    t = 0,
    last = 0,
    selected = null,
    active = true
  let weights = defaults.slice(),
    dirty = true,
    skyDirty = true,
    dragged = false
  let prevPose = new Q(),
    prevPan = new V(),
    prevZoom = 1
  let labelsChanged = true
  const isSmall = () => innerWidth <= 760
  function setLabels() {
    for (const b of bodies) {
      b.label.querySelector('small').textContent =
        b === earth && !target.physical
          ? score(b.o, target.weights) + '–100 CU'
          : formatSize(b.o, !!target.physical, target.weights)
    }
    labelsChanged = true
  }
  function resize() {
    w = canvas.clientWidth
    h = canvas.clientHeight
    if (!w || !h) return
    portrait = w / h < 1.07
    compact = isSmall() || h < 570
    px = Math.min(2, devicePixelRatio, Math.sqrt(4300000 / (w * h)))
    renderer.setPixelRatio(px)
    renderer.setSize(w, h, false)
    camera.left = -w / 2
    camera.right = w / 2
    camera.top = h / 2
    camera.bottom = -h / 2
    camera.updateProjectionMatrix()
    back.width = w * px
    back.height = h * px
    const top = compact ? (h < 520 ? 58 : 118) : 96,
      base = compact ? 72 : 94
    const high = Math.max(h - top - base, h * 0.58)
    posY = top + high / 2
    const width = portrait ? Math.min(w, high * 0.96) : Math.min(w, high * 2.44)
    unit = (portrait ? Math.min(width * 0.695, high * 0.51) : Math.min(width * 0.378, high * 0.81)) / 100
    for (const b of bodies) {
      const { o } = b
      b.home.set(((portrait ? o.mx : o.x) - 0.5) * width, (0.5 - (portrait ? o.my : o.y)) * high, 0)
    }
    for (const line of [...paths.children]) {
      paths.remove(line)
      line.geometry.dispose()
      line.material.dispose()
    }
    const tilt = portrait ? -0.45 : 0.145,
      ratio = portrait ? 0.7 : 0.445
    for (const b of bodies) {
      if (b === sun || b.o.id === 'moon') continue
      b.home.z = orbit(paths, sun.home, b.home, ratio, tilt, 0.23)
    }
    const moon = find('moon')
    moon.home.z = orbit(paths, earth.home, moon.home, 0.61, -0.28, 0.22)
    orbit(paths, sun.home, earth.home.clone().lerp(find('jupiter').home, 0.38), ratio, tilt, 0.38, true)
    orbit(paths, sun.home, find('jupiter').home.clone().multiplyScalar(1.78), ratio, tilt, 0.29, true)
    skyDirty = dirty = true
    clearRegion()
    if (selected) {
      prevPose.identity()
      prevPan.set(0, 0, 0)
      prevZoom = 1
      fitSelected()
    } else reset()
  }
  function reset() {
    clearRegion()
    target.pan.set(0, 0, 0)
    target.zoom = 1
    pose.identity()
    dirty = skyDirty = true
    if (selected) fitSelected()
  }
  function fitSelected() {
    const side = (innerWidth <= 760 || h <= 570) && h > 520
    const freeW = side ? w : h <= 520 ? w * 0.56 : w - 405,
      freeH = side ? Math.max(140, h * 0.53 - 85) : h - 200
    const d =
      selected === earth && !target.physical && !target.cut
        ? (Math.min(freeW * 0.8, freeH * 0.97) * mapSpan(score(selected.o, target.weights))) / 100
        : Math.min(freeW * 0.56, freeH * 0.68) * (selected.o.id === 'saturn' ? 0.76 : 1)
    const size = target.physical ? physicalSpan(selected.o) : mapSpan(score(selected.o, target.weights))
    target.zoom = clamp(d / (size * unit), 0.45, 64)
    target.pan.set(side ? 0 : h <= 520 ? -w * 0.21 : -192, side ? h * 0.235 : 0, 0)
    dirty = true
  }
  function select(o) {
    clearRegion()
    highlight(-1)
    if (selected) key(false)
    if (!selected && o) {
      prevPose.copy(pose)
      prevZoom = target.zoom
      prevPan.copy(target.pan)
    }
    selected = o ? find(o.id) : null
    sample = null
    target.cut = 0
    labels.hidden = !!selected
    if (selected) {
      pose.identity()
      fitSelected()
    } else {
      pose.copy(prevPose)
      target.zoom = prevZoom
      target.pan.copy(prevPan)
    }
    dirty = skyDirty = true
  }
  function physical(value) {
    clearRegion()
    target.physical = +value
    if (selected) fitSelected()
    setLabels()
    dirty = true
  }
  function reweight(w) {
    clearRegion()
    target.weights = w.slice()
    dirty = true
    setLabels()
    if (selected) fitSelected()
  }
  function cut(value) {
    if (target.cut !== +value) {
      clearRegion()
      target.cut = +value
      sample = null
      key(false)
      dirty = true
      if (selected === earth) fitSelected()
    }
  }
  function rotate(dx, dy) {
    clearRegion()
    pose
      .premultiply(new Q().setFromAxisAngle(new V(0, 1, 0), dx * 0.006))
      .premultiply(new Q().setFromAxisAngle(new V(1, 0, 0), dy * 0.006))
      .normalize()
    dirty = skyDirty = true
  }
  function limit() {
    const r = Math.max(w, h) * target.zoom
    target.pan.x = clamp(target.pan.x, -r, r)
    target.pan.y = clamp(target.pan.y, -r, r)
  }
  function magnify(f, cx, cy) {
    if (looking === 'dna' && cx === undefined) {
      const ref = target.zoom
      const offset = w <= 760 && h > 520 ? 0 : h <= 520 ? -w * 0.21 : -192
      const r = clamp(ref * f, 0.45, 64) / ref
      target.pan.x = offset + (target.pan.x - offset) * r
    }
    const next = clamp(target.zoom * f, 0.45, 64)
    if (cx !== undefined) {
      const center = new V(cx - w / 2, posY - cy, 0)
      target.pan
        .sub(center)
        .multiplyScalar(next / target.zoom)
        .add(center)
    }
    target.zoom = next
    limit()
    dirty = skyDirty = true
  }
  function move(dx, dy) {
    target.pan.x += dx
    target.pan.y -= dy
    limit()
    dirty = skyDirty = true
  }
  const pointers = new Map()
  function hit(x, y) {
    if (selected) return
    return bodies
      .filter(
        (b) =>
          b.group.visible &&
          Math.hypot(b.at.x - x, b.at.y - y) <
            Math.max(
              16,
              b.base * zoom * (b === earth && mode < 0.5 ? 1 + earth.uniforms.grow.value * 0.77 : 1.09),
            ),
      )
      .sort((a, b) => b.at.z - a.at.z)[0]
  }
  function gap() {
    const [a, b] = [...pointers.values()]
    return [Math.hypot(a.x - b.x, a.y - b.y), (a.x + b.x) / 2, (a.y + b.y) / 2]
  }
  canvas.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
      sample = null
      probe.hidden = true
      highlight(-1)
    }
  })
  canvas.addEventListener('pointerdown', (e) => {
    sample = null
    probe.hidden = true
    canvas.setPointerCapture(e.pointerId)
    if (!pointers.size) dragged = false
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY })
    canvas.style.cursor = 'grabbing'
  })
  canvas.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId),
      x = e.clientX,
      y = e.clientY
    if (!p) {
      if (selected === earth || target.cut) {
        sample = { x, y }
        readPoint()
      }
      canvas.style.cursor = hit(x, y) ? 'pointer' : !probe.hidden ? 'crosshair' : 'grab'
      return
    }
    if (pointers.size > 1) {
      dragged = true
      const [d, a, b] = gap()
      p.x = x
      p.y = y
      const [n, c, f] = gap()
      magnify(n / Math.max(d, 1), a, b)
      move(c - a, f - b)
    } else {
      if (Math.hypot(x - p.x0, y - p.y0) > 4) dragged = true
      if (dragged) (e.shiftKey || e.buttons === 2 ? move : rotate)(x - p.x, y - p.y)
      p.x = x
      p.y = y
    }
  })
  function release(e) {
    const wasDown = pointers.delete(e.pointerId)
    if (e.type === 'pointerup' && wasDown && !dragged) {
      const item = hit(e.clientX, e.clientY)
      if (item) inspect(item.o)
      else if (selected === earth || target.cut) {
        sample = { x: e.clientX, y: e.clientY }
        readPoint()
      }
    }
    canvas.style.cursor = 'grab'
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
    canvas.addEventListener(event, release)
  canvas.addEventListener('contextmenu', (e) => e.preventDefault())
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      magnify(
        Math.exp(-clamp(e.deltaY * (e.deltaMode === 1 ? 20 : 1), -100, 100) * (e.ctrlKey ? 0.009 : 0.0022)),
        e.clientX,
        e.clientY,
      )
    },
    { passive: false },
  )
  function arrangeLabels() {
    const occupied = []
    const order = [earth, sun, ...bodies.filter((b) => b !== earth && b !== sun)]
    for (const b of order) {
      const { at, label: l, o } = b
      const radius = b.base * zoom
      const width = o.name.length * 7 + 16 + (target.physical && o.id === 'sun' ? 40 : 0),
        height = compact ? 24 : 44
      const lift = b === earth ? earth.uniforms.grow.value * 0.5 : 0
      const offset = radius * (1 + lift + (o.id === 'saturn' ? 0.27 : 0)) + 10
      const locations = [
        [0, offset],
        [0, -offset - height],
        [offset + width / 2, -height / 2],
        [-offset - width / 2, -height / 2],
      ]
      let visible = false
      for (const [dx, dy] of locations) {
        const x = at.x + dx,
          y = at.y + dy
        if (
          x < width / 2 + 4 ||
          x > w - width / 2 - 4 ||
          y < (compact ? (h < 520 ? 48 : 101) : 75) ||
          y > h - height - (compact ? 61 : 65)
        )
          continue
        if (
          occupied.some((p) => Math.abs(x - p.x) < (width + p.width) / 2 && Math.abs(y - p.y) < height + 3)
        )
          continue
        if (
          bodies.some(
            (m) =>
              m !== b &&
              Math.hypot(
                Math.max(0, Math.abs(m.at.x - x) - width / 2),
                Math.max(0, Math.abs(m.at.y - y - height / 2) - height / 2),
              ) <
                m.base * zoom + 2,
          )
        )
          continue
        l.style.transform =
          'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0) translateX(-50%)'
        occupied.push({ x, y, width })
        visible = true
        break
      }
      l.hidden = !visible
    }
  }
  function render(now) {
    requestAnimationFrame(render)
    if (!active || document.hidden) return
    if (!dirty && (reduced.matches || now - last < (compact ? 42 : 30))) return
    const dt = Math.min(0.08, (now - last) / 1000)
    last = now
    const f = reduced.matches ? 1 : 1 - Math.exp(-dt * (pointers.size ? 29 : 10))
    t += reduced.matches ? 0 : dt
    zoom = ease(zoom, target.zoom, f)
    pan.lerp(target.pan, f)
    rotation.slerp(pose, f)
    mode = ease(mode, target.physical, f * 0.85 + (reduced.matches ? 0.15 : 0))
    weights = weights.map((v, i) => ease(v, target.weights[i], f))
    const pivot = selected ? selected.home : new V()
    focus.lerp(pivot, f)
    const moving =
      zoom !== target.zoom ||
      pan.distanceTo(target.pan) > 0.1 ||
      rotation.angleTo(pose) > 0.0003 ||
      mode !== target.physical ||
      pivot.distanceTo(focus) > 0.1
    if (skyDirty || moving) {
      const c = back.getContext('2d')
      c.setTransform(px, 0, 0, px, 0, 0)
      const dir = new V(0, 0, 1).applyQuaternion(rotation)
      sky(c, w, h, 1, dir.x * w + pan.x, -dir.y * h - pan.y, Math.min(zoom, 6))
      skyDirty = false
    }
    const shifted = focus.clone().applyQuaternion(rotation).multiplyScalar(-zoom)
    world.position.copy(shifted).add(pan)
    world.position.y += h / 2 - posY
    world.scale.setScalar(zoom)
    world.quaternion.copy(rotation)
    paths.visible = !selected
    let changing = false
    for (const b of bodies) {
      const { o, group, uniforms: u, plant, current } = b
      const points = score(o, weights)
      const size = mix(mapSpan(points), physicalSpan(o), mode)
      const goal = (unit * size) / 2
      b.base = ease(b.base, goal, f)
      changing = changing || b.base !== goal
      group.position.copy(b.home)
      group.scale.setScalar(b.base)
      u.pixel.value = b.base * zoom * px
      u.tick.value = t
      u.cut.value = ease(u.cut.value, b === selected ? target.cut : 0, f)
      changing = changing || u.cut.value !== (b === selected ? target.cut : 0)
      current.visible = u.cut.value < 0.25
      current.rotation.z = t * 0.032 * o.speed
      if (plant) {
        plant.quaternion.copy(globePose)
        coast.quaternion.copy(plant.quaternion)
        b.sphere.quaternion.copy(plant.quaternion)
        const macro = looking === 'dna'
        u.isolate.value = ease(u.isolate.value, looking && !macro ? 1 : 0, f)
        u.macro.value = ease(u.macro.value, macro ? 1 : 0, f)
        coast.visible = u.cut.value < 0.1
        u.grow.value = (100 / mapSpan(points) - 1) * (1 - mode) * (1 - u.cut.value)
        const lod = clamp((unit * zoom * mapSpan(35) * 0.5 - (compact ? 44 : 74)) / (compact ? 105 : 171))
        u.detail.value = lod * lod * (3 - 2 * lod)
        u.density.value = px
        plant.userData.level(u.detail.value)
        u.fade.value = (1 - mode) * (1 - u.cut.value)
        plant.visible = u.fade.value > 0.015
      }
      b.at.copy(b.home).multiplyScalar(zoom).applyQuaternion(rotation).add(world.position)
      b.at.x += w / 2
      b.at.y = h / 2 - b.at.y
      group.visible = !selected || b === selected
    }
    if (!selected && (dirty || moving || labelsChanged || changing)) arrangeLabels()
    labelsChanged = false
    const amount = Math.round(zoom * 100) + '%'
    if ($('#amount').textContent !== amount) $('#amount').textContent = amount
    showRegion()
    readPoint()
    renderer.render(scene, camera)
    dirty = moving || changing || weights.some((v, i) => v !== target.weights[i])
  }
  addEventListener('resize', resize)
  setLabels()
  resize()
  bodies.forEach((b) => (b.base = (mapSpan(score(b.o)) * unit) / 2))
  requestAnimationFrame(render)
  return {
    physical,
    select,
    reset,
    cut,
    region,
    key,
    highlight,
    magnify,
    rotate,
    move,
    reweight,
    pause(v) {
      active = !v
      dirty = true
    },
  }
}
