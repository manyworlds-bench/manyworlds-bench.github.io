import * as T from './three.module.min.js'
import films from './films.js'
import { stops, transition, home, destination, previewDestination } from './tour.js'
import { build } from './craft.js'
import { $, dialog, science, fmt } from './ui.js'
import { clips, mediaReady, previewsReady } from './media.js'
import { createPreview } from './preview.js'
const world = $('#world'),
  labels = $('#labels'),
  rad = Math.PI / 180
let scene = new T.Scene(),
  cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 10),
  earth = new T.Group()
cam.position.z = 4
scene.add(earth, new T.HemisphereLight(0xfff9eb, 0xf7dcb7, 1.8))
let sun = new T.DirectionalLight(0xfff6dd, 2.35)
sun.position.set(-3, 6, 5)
scene.add(sun)
let load = async (url) => {
  let im = new Image()
  im.src = url
  await im.decode()
  return im
}
// Choose once. Docking the globe or rotating a phone shouldn't fetch a second set.
const compact = matchMedia('(max-width: 850px)').matches
function texture(name) {
  const original = () => load(name + '.webp')
  return compact ? load(name + '-small.webp').catch(original) : original()
}
const [map, height, names, { cultures }] = await Promise.all([
  texture('earth'),
  texture('height'),
  fetch('names.json', { cache: 'no-cache' }).then((r) => r.json()),
  science,
])
for (const film of films) {
  film.count = cultures.find((c) => c.name === film.culture).clips
}
// Decode textures during the introduction, then initialize WebGL at the closed frame.
await $('#shutter')?.apertureClosed
let renderer
try {
  renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
} catch {}
let canvas = renderer?.domElement || document.createElement('canvas')
canvas.style.position = 'relative'
world.insertBefore(canvas, labels)
function drawn(im, settings) {
  let c = document.createElement('canvas')
  c.width = im.width
  c.height = im.height
  c.getContext('2d', settings).drawImage(im, 0, 0)
  return c
}
function pixels(im) {
  return drawn(im, { willReadFrequently: true })
    .getContext('2d')
    .getImageData(0, 0, im.width, im.height).data
}
// The maps go to the GPU from canvas copies. Uploading an image itself makes Chrome decode it
// again on the main thread, which froze the page for about 100 ms.
const tex = new T.Texture(renderer ? drawn(map) : map)
tex.colorSpace = T.SRGBColorSpace
tex.needsUpdate = true
const bump = new T.Texture(renderer ? drawn(height) : height)
bump.needsUpdate = true
let sphere = new T.Mesh(
  new T.SphereGeometry(1, 192, 128),
  new T.MeshStandardMaterial({
    map: tex,
    roughness: 1,
    displacementMap: bump,
    displacementScale: 0.009,
  }),
)
sphere.rotation.y = -Math.PI / 2
earth.add(sphere)
const models = []
function pos(a, b) {
  return new T.Vector3(
    Math.cos(a * rad) * Math.sin(b * rad),
    Math.sin(a * rad),
    Math.cos(a * rad) * Math.cos(b * rad),
  )
}
function place(a, b, type, size, f) {
  let m = build(type, true)
  m.position.copy(pos(a, b)).multiplyScalar(1.016)
  m.rotation.set(-a * rad, b * rad, 0, 'YXZ')
  m.scale.setScalar(size)
  m.userData.size = size
  m.userData.f = f
  m.userData.type = type
  models.push(m)
  earth.add(m)
}
for (let f of films) {
  f.p = pos(f.a, f.b)
  if (f.model)
    place(
      f.a,
      f.b,
      f.model,
      ['India', 'Thailand', 'Japan', 'China', 'Egypt', 'Indonesia'].includes(f.name)
        ? 0.093
        : 0.074,
      f,
    )
  let b = document.createElement('button')
  b.className = 'tag'
  b.textContent = f.culture
  b.setAttribute('aria-label', f.culture + ' · ' + fmt(f.count) + ' clips')
  b.onclick = () => inspectCountry(f)
  b.onpointermove = (e) => {
    if (e.pointerType === 'mouse' && !e.buttons) inspectCountry(f)
  }
  b.onfocus = () => {
    if (b.matches(':focus-visible')) inspectCountry(f)
  }
  labels.append(b)
  f.tag = b
}
await mediaReady
const preview = createPreview(films, clips, await previewsReady)
let nextSwitch = 0,
  remaining = 0
const planet = $('.planet'),
  slot = $('#atlasSlot'),
  floatingButton = $('#floatButton'),
  tourToggle = $('#tourToggle'),
  tourStop = $('#tourStop'),
  floatName = $('#floatName'),
  reduceMotion = matchMedia('(prefers-reduced-motion:reduce)'),
  route = stops(films)
let { lat, lon, zoom } = home
let w,
  h,
  r,
  anim,
  timer,
  featured,
  floating = false,
  explicitlyPaused = false,
  miniStep = 0
let approaching,
  progress = 0
let idleTimer,
  inspecting = false,
  inView = true
let playing = !reduceMotion.matches,
  step = 0,
  ended = false

// The resize observer can fire again after docking or a font swap. Updating the
// drawing buffer even to the same size clears the canvas and reallocates GPU storage.
let pixelRatio, labelViewport, softwareFrame, softwareDepth
const point = new T.Vector3()
const spots = films.map((f, index) => ({ f, index }))
function resize(remeasure = false) {
  const width = world.clientWidth, height = world.clientHeight
  const ratio = renderer ? Math.min(devicePixelRatio, floating ? 2 : 1.6) : 1
  if (!width || !height) return
  const changed = width !== w || height !== h || ratio !== pixelRatio
  if (!changed && !remeasure) return
  w = width
  h = height
  pixelRatio = ratio
  // Label fonts depend on viewport width, not the dock's dimensions.
  if (remeasure) labelViewport = undefined
  if (!floating) {
    preview.layout(w, h)
    if (labelViewport !== innerWidth) {
      labelViewport = innerWidth
      for (const { tag } of films) tag.style.display = 'flex'
      for (const f of films) f.width = f.tag.offsetWidth
    }
  }
  if (changed) {
    if (renderer) renderer.setDrawingBufferSize(w, h, pixelRatio)
    else {
      canvas.width = w
      canvas.height = h
      softwareFrame = canvas.getContext('2d').createImageData(w, h)
      softwareDepth = new Float32Array(w * h)
    }
  }
  render()
}
function render() {
  r = floating ? Math.min(w, h) * 0.47 : Math.min(w * 0.444, h * 0.449) * zoom
  if (!floating) world.style.setProperty('--radius', r + 'px')
  cam.right = w / (2 * r)
  cam.left = -cam.right
  cam.top = h / (2 * r)
  cam.bottom = -cam.top
  cam.updateProjectionMatrix()
  earth.rotation.set(lat * rad, -lon * rad, 0, 'XYZ')
  for (const m of models) {
    // At thumbnail size the continents read better without the landmarks.
    if (floating) {
      m.visible = false
      continue
    }
    const v = point.copy(m.position).applyQuaternion(earth.quaternion)
    m.visible = v.z > -0.02
    if (!m.visible) continue
    const tilt = m.userData.type === 'songkran' ? 0.24 : 0.38
    m.children[0].rotation.x = T.MathUtils.clamp(
      tilt + Math.asin(T.MathUtils.clamp(v.y, -1, 1)) * 0.55,
      0.08,
      1.13,
    )
    const lift = m.userData.f === featured ? 1 : m.userData.f === approaching ? progress : 0
    m.scale.setScalar(m.userData.size * (1 + 0.42 * lift))
    m.children[0].rotation.y = -0.28 + 0.22 * lift
  }
  if (!floating) positionLabels()
  if (renderer) renderer.render(scene, cam)
  else software()
}

// Each label gets its measured width. Give priority to the current stop,
// then prefer clear gaps below the models to avoid hiding their neighbors.
function positionLabels() {
  const large = w > 465
  for (const spot of spots) {
    const v = point.copy(spot.f.p).applyQuaternion(earth.quaternion)
    spot.x = w / 2 + v.x * r
    spot.y = h / 2 - v.y * r
    spot.z = v.z
  }
  const used = []
  for (const spot of spots) {
    const { f, x: center, y: base, z } = spot
    const width = f.width || 80,
      active = f === featured
    const y = base + Math.max(large ? 21 : 17, r * (active ? 0.123 : 0.09))
    const side = width / 2 + 3
    let placed = false
    if (z > 0.13 && y > 16 && y < h - 16 && used.length < (large ? 10 : 6) * Math.min(zoom, 1)) {
      // Where two nearby landmarks share a latitude, tuck the labels off
      // center by a few pixels rather than letting one cover its neighbor.
      for (const shift of [0, -0.28, 0.28]) {
        const x = center + shift * width
        if (x < side || x > w - side) continue
        const box = preview.bounds
        if (
          box &&
          x + side > box.x - 4 &&
          x - side < box.x + box.width + 4 &&
          y + 18 > box.y &&
          y - 18 < box.y + box.height
        )
          continue
        if (
          !active &&
          used.some(
            (p) =>
              Math.abs(p.x - x) < (width + p.width) / 2 + 8 &&
              Math.abs(p.y - y) < (large ? 48 : 35),
          )
        )
          continue
        if (
          !active &&
          spots.some(
            (p) =>
              p !== spot &&
              p.z > 0.02 &&
              Math.abs(x - p.x) < width / 2 + r * 0.038 &&
              y < p.y + 6 &&
              y > p.y - r * 0.145 - 7,
          )
        )
          continue
        used.push({ x, y, width })
        f.tag.style.translate = x + 'px ' + y + 'px'
        placed = true
        break
      }
    }
    f.tag.style.display = placed ? 'flex' : 'none'
  }
}
function updateHint() {
  const label = ended
    ? 'Replay tour'
    : playing
      ? 'Pause tour'
      : step || approaching || inspecting
        ? 'Resume tour'
        : 'Start tour'
  tourToggle.title = label
  tourToggle.querySelector('span').textContent = label
  tourStop.hidden = !featured || !!preview.current
  $('#gesture').hidden = !tourStop.hidden
}
function highlight(f) {
  featured?.tag.classList.remove('featured')
  featured = f
  // Priority changes once per stop, not on every animation frame.
  spots.sort((a, b) => Number(b.f === featured) - Number(a.f === featured) ||
    a.index - b.index)
  if (f) {
    f.tag.classList.add('featured')
    tourStop.querySelector('span').innerHTML =
      '<b>' + f.culture + '</b> · ' + f.title + ' · ' + fmt(f.count) + ' clips'
  }
  updateHint()
}
function cancelMotion() {
  cancelAnimationFrame(anim)
  clearTimeout(timer)
}
function freezePreview() {
  preview.pause()
  if (nextSwitch) remaining = Math.max(1, nextSwitch - performance.now())
  nextSwitch = 0
}
function visible() {
  return inView && !floating && !document.hidden && !dialog.open && !document.fullscreenElement
}
function waitForIdle() {
  clearTimeout(idleTimer)
  if (playing || explicitlyPaused || !visible() || reduceMotion.matches || pointers.size) return
  idleTimer = setTimeout(() => {
    if (visible() && !pointers.size && !reduceMotion.matches) resume()
  }, 5000)
}
function inspectCountry(f) {
  if (!visible() || pointers.size) return
  if (inspecting && featured === f) {
    preview.play()
    return waitForIdle()
  }
  pause()
  inspecting = true
  approaching = null
  const side = f.p.clone().applyQuaternion(earth.quaternion).x >= 0 ? 1 : -1
  preview.select(f, side, w, h)
  highlight(f)
  render()
}
function resume() {
  explicitlyPaused = false
  clearTimeout(idleTimer)
  if (ended) {
    step = 0
    ended = false
  }
  if (inspecting) {
    preview.hide()
    highlight(null)
    inspecting = false
  }
  playing = true
  updateHint()
  if (preview.current) schedule()
  else nextStop()
}
function pause(manual = false) {
  if (floating) return
  playing = false
  freezePreview()
  cancelMotion()
  waitForIdle()
  if (manual && (featured || approaching)) {
    inspecting = false
    preview.hide()
    approaching = null
    highlight(null)
    render()
  }
  updateHint()
}
function moveTo(target, duration, done) {
  cancelMotion()
  const start = performance.now(),
    from = { lat, lon, zoom }
  // Bound automatic flights on high-refresh screens. Drag and pinch still
  // draw on every input, and elapsed time determines the final pose.
  const interval = 1000 / (floating ? 24 : 60)
  let nextFrame = start
  function move(now) {
    if (now + 1 < nextFrame && now < start + duration && !reduceMotion.matches) {
      anim = requestAnimationFrame(move)
      return
    }
    nextFrame += interval
    if (nextFrame < now) nextFrame = now + interval
    const t = reduceMotion.matches ? 1 : T.MathUtils.clamp((now - start) / duration, 0, 1)
    progress = T.MathUtils.smoothstep(t, 0.45, 1)
    ;({ lat, lon, zoom } = transition(from, target, t))
    render()
    if (t < 1) anim = requestAnimationFrame(move)
    else done?.()
  }
  anim = requestAnimationFrame(move)
}
// The flight is part of the three-second slot, not extra time between videos.
function playStop(resume = false) {
  const f = resume ? preview.current.film : preview.show(w, h)
  if (!f) return false
  if (resume) preview.play()
  else step++
  const delay = resume ? remaining || 3000 : 3000
  nextSwitch = performance.now() + delay
  const target = previewDestination(f)
  approaching = null
  highlight(f)
  if (
    !resume ||
    Math.abs(zoom - target.zoom) > 0.001 ||
    Math.abs(lat - target.lat) > 0.001 ||
    Math.abs(Math.sin(((lon - target.lon) * rad) / 2)) > 0.001
  ) {
    moveTo(target, Math.min(720, delay), null)
  } else render()
  timer = setTimeout(nextStop, Math.max(0, nextSwitch - performance.now()))
  return true
}
function nextStop() {
  if (playStop()) return
  if (step === route.length) {
    ended = true
    playing = false
    highlight(null)
    moveTo(home, 1450)
    return
  }
  const f = route[step]
  approaching = f
  highlight(null)
  moveTo(destination(f), 1500, () => {
    approaching = null
    step++
    highlight(f)
    render()
    timer = setTimeout(nextStop, 3500)
  })
}

// While the page is read, the small globe keeps touring the cultures by name, without clips.
function miniStop() {
  const f = route[miniStep++ % route.length]
  floatName.textContent = f.culture
  floatName.hidden = false
  moveTo(destination(f), 1200, null)
  timer = setTimeout(miniStop, 3000)
}

// Pausing the tour also stops the miniature. Never keep spinning behind a dialog.
function schedule() {
  clearTimeout(idleTimer)
  freezePreview()
  cancelMotion()
  floatName.hidden = true
  if (document.hidden || dialog.open || document.fullscreenElement || (!floating && !inView)) return
  if (floating) {
    if (playing && !reduceMotion.matches) miniStop()
  } else if (playing) {
    if (preview.current) return playStop(true)
    preview.preload()
    timer = setTimeout(nextStop, featured ? 3500 : step === 0 && !approaching ? 1750 : 100)
  }
}
tourToggle.onclick = () => {
  if (playing) {
    explicitlyPaused = true
    pause()
  } else resume()
}
tourStop.onclick = () => {
  if (featured) inspectCountry(featured)
}
function visibilityChanged() {
  // A hidden tab or modal suspends the tour without changing the user's setting.
  if (!visible() || playing) schedule()
  else {
    cancelMotion()
    waitForIdle()
  }
}
for (const event of ['pointermove', 'pointerdown', 'keydown', 'focusin']) {
  $('#top').addEventListener(event, () => {
    if (!playing) waitForIdle()
  })
}
document.addEventListener('visibilitychange', visibilityChanged)
document.addEventListener('fullscreenchange', visibilityChanged)
new MutationObserver(visibilityChanged).observe(dialog, {
  attributes: true,
  attributeFilter: ['open'],
})
reduceMotion.addEventListener('change', () => {
  if (reduceMotion.matches) {
    playing = false
    inspecting = false
    approaching = null
    preview.hide()
    highlight(null)
    render()
  }
  updateHint()
  schedule()
})

function dock(next) {
  if (floating === next) return
  const before = world.getBoundingClientRect()
  if (next && playing) {
    // The clip tour picks up with a fresh clip when the big globe returns.
    miniStep = route.indexOf(featured) + 1
    preview.hide()
    approaching = null
    highlight(null)
  } else if (next) pause()
  floating = next
  planet.classList.toggle('floating', next)
  floatingButton.hidden = !next
  world.inert = next
  world.getAnimations().forEach((animation) => animation.cancel())
  resize()
  const after = world.getBoundingClientRect()
  if (!reduceMotion.matches && before.bottom > 0 && after.bottom > 0) {
    const dx = before.left + before.width / 2 - after.left - after.width / 2
    const dy = before.top + before.height / 2 - after.top - after.height / 2
    const ratio = Math.min(before.width, before.height) / Math.min(after.width, after.height)
    world.animate(
      [
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + ratio + ')' },
        { transform: 'none' },
      ],
      { duration: 440, easing: 'cubic-bezier(.25,.75,.3,1)' },
    )
  }
  visibilityChanged()
}
function onScroll() {
  const box = slot.getBoundingClientRect()
  const headerHeight = $('header').offsetHeight
  const seen = box.top < innerHeight && box.bottom > headerHeight
  const changed = seen !== inView
  inView = seen
  const next = box.bottom < box.height * 0.48 + headerHeight
  if (next !== floating) dock(next)
  else if (changed) visibilityChanged()
}
floatingButton.onclick = () => {
  $('#top').focus({ preventScroll: true })
}
addEventListener('scroll', onScroll, { passive: true })
addEventListener('resize', onScroll)

function scale(z) {
  pause(true)
  zoom = T.MathUtils.clamp(z, 0.65, 3)
  updateHint()
  render()
}
$('#plus').onclick = () => scale(zoom * 1.25)
$('#minus').onclick = () => scale(zoom / 1.25)
$('#reset').onclick = () => {
  pause(true)
  step = 0
  ended = false
  moveTo(home, 480, updateHint)
}
canvas.onwheel = (e) => {
  if (!e.ctrlKey && !e.metaKey) return
  e.preventDefault()
  scale(zoom * Math.exp(-e.deltaY * 0.0014))
}
let pointers = new Map(),
  start,
  moved
function distance() {
  let [a, b] = [...pointers.values()]
  return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
}
canvas.onpointerdown = (e) => {
  if (!r) return
  pause(true)
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId, e)
  clearTimeout(idleTimer)
  start = e
  moved = pointers.size > 1
}
canvas.onpointermove = (e) => {
  if (!pointers.size && e.pointerType === 'mouse' && !e.buttons) {
    const film = countryAt(e)
    if (film) inspectCountry(film)
    return
  }
  let old = pointers.get(e.pointerId)
  if (!old) return
  let d = pointers.size > 1 ? distance() : 0
  pointers.set(e.pointerId, e)
  if (d) {
    scale((zoom * distance()) / d)
    return
  }
  if (Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) > 4) moved = true
  lon -= ((e.clientX - old.clientX) * 65) / r
  lat = T.MathUtils.clamp(lat + ((e.clientY - old.clientY) * 65) / r, -87, 87)
  render()
}
canvas.onpointercancel = (e) => {
  pointers.delete(e.pointerId)
  waitForIdle()
  moved = true
}
canvas.onpointerup = (e) => {
  pointers.delete(e.pointerId)
  waitForIdle()
  if (moved || !r) return
  const f = countryAt(e)
  if (f) inspectCountry(f)
}
function countryAt(e) {
  let x = (e.offsetX - w / 2) / r,
    y = (h / 2 - e.offsetY) / r
  if (renderer) {
    let ray = new T.Raycaster()
    ray.setFromCamera({ x: x / cam.right, y: y / cam.top }, cam)
    let hit = ray.intersectObjects(
      models.filter((m) => m.visible),
      true,
    )[0]
    if (hit && hit.point.z > 0 && hit.object.parent.parent.userData.f)
      return hit.object.parent.parent.userData.f
  }
  let z = 1 - x * x - y * y
  if (z < 0) return
  let v = new T.Vector3(x, y, Math.sqrt(z)).applyQuaternion(earth.quaternion.clone().invert()),
    a = Math.asin(v.y) / rad,
    b = Math.atan2(v.x, v.z) / rad
  let name =
    names[
      ids?.[Math.floor(((90 - a) * 1024) / 180) * 2048 + Math.floor(((b + 180) * 2048) / 360)] - 1
    ]
  let f =
    films.find((f) => f.name === name) ||
    (['Saudi Arabia', 'Bahrain', 'Qatar', 'Kuwait', 'Oman', 'United Arab Emirates'].includes(name)
      ? films.find((f) => f.culture === 'Gulf')
      : null)
  if (f) return f
  if (!renderer || !name) {
    let near = films.find((f) => f.p.distanceTo(v) < 0.08)
    if (near) return near
  }
}
let rgb = renderer ? null : pixels(map)
// The country map is only needed to answer a tap, so it loads after the globe shows and keeps one
// byte per pixel (2 MB). Until then a tap finds the nearest landmark.
let ids
load('pick.png').then((im) => {
  const rgba = pixels(im)
  ids = new Uint8Array(rgba.length / 4)
  for (let i = 0; i < ids.length; i++) ids[i] = rgba[4 * i]
})
// Compile the globe's shaders in the background so the first frame does not freeze the page.
await renderer?.compileAsync(scene, cam)
// Upload the maps here, apart from the start-up work above, so the two never freeze the page together.
// Then keep only the images, so the canvas copies can be freed.
for (const [t, im] of [[tex, map], [bump, height]]) {
  if (renderer) {
    renderer.initTexture(t)
    const staging = t.image
    t.image = im
    staging.width = 0
  }
}
$('#tip').remove()
dispatchEvent(new Event('globeready'))
new ResizeObserver(() => resize()).observe(world)
if (document.fonts.status === 'loading') document.fonts.ready.then(() => resize(true))
updateHint()
resize()
onScroll()
schedule()
function software() {
  earth.updateMatrixWorld()
  const out = softwareFrame.data, m = earth.matrix.elements
  out.fill(0)
  for (let j = Math.max(0, Math.floor(h / 2 - r)); j < Math.min(h, h / 2 + r); j++) {
    let y = (h / 2 - j) / r
    for (let i = Math.max(0, Math.floor(w / 2 - r)); i < Math.min(w, w / 2 + r); i++) {
      let x = (i - w / 2) / r,
        z = 1 - x * x - y * y
      if (z < 0) continue
      z = Math.sqrt(z)
      let a = Math.asin(m[4] * x + m[5] * y + m[6] * z),
        b = Math.atan2(m[0] * x + m[1] * y + m[2] * z, m[8] * x + m[9] * y + m[10] * z),
        k =
          4 *
          (((map.height / 2 - (a * map.height) / Math.PI) | 0) * map.width +
            ((map.width / 2 + (b * map.width) / (2 * Math.PI)) | 0)),
        t = 4 * (j * w + i),
        l = 0.71 + 0.32 * z + 0.18 * y - 0.12 * x
      for (let c = 0; c < 3; c++) out[t + c] = rgb[k + c] * l
      out[t + 3] = 255
    }
  }
  if (!floating) paintModels(out)
  canvas.getContext('2d').putImageData(softwareFrame, 0, 0)
}
function paintModels(out) {
  const depth = softwareDepth.fill(-Infinity),
    light = sun.position.clone().normalize(),
    col = new T.Color(),
    normal = new T.Vector3(),
    A = new T.Vector3(),
    B = new T.Vector3(),
    C = new T.Vector3()
  for (let obj of models) {
    if (!obj.visible) continue
    let mesh = obj.children[0].children[0],
      { position: p, color: c, normal: n } = mesh.geometry.attributes
    function screen(v, i) {
      v.fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld)
      v.x = v.x * r + w / 2
      v.y = h / 2 - v.y * r
    }
    for (let i = 0; i < p.count; i += 3) {
      normal.fromBufferAttribute(n, i).transformDirection(mesh.matrixWorld)
      if (normal.z < 0) continue
      screen(A, i)
      screen(B, i + 1)
      screen(C, i + 2)
      let dx = B.x - A.x,
        dy = B.y - A.y,
        ex = C.x - A.x,
        ey = C.y - A.y,
        det = dx * ey - ex * dy
      if (Math.abs(det) < 0.00001) continue
      let x0 = Math.max(0, Math.floor(Math.min(A.x, B.x, C.x))),
        x1 = Math.min(w - 1, Math.ceil(Math.max(A.x, B.x, C.x))),
        y0 = Math.max(0, Math.floor(Math.min(A.y, B.y, C.y))),
        y1 = Math.min(h - 1, Math.ceil(Math.max(A.y, B.y, C.y)))
      col
        .fromBufferAttribute(c, i)
        .multiplyScalar(0.52 + Math.max(0, normal.dot(light)) * 0.82)
        .convertLinearToSRGB()
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          let u = ((x - A.x) * ey - (y - A.y) * ex) / det,
            v = ((y - A.y) * dx - (x - A.x) * dy) / det
          if (u < -0.0001 || v < -0.0001 || u + v > 1.0001) continue
          let z = A.z + u * (B.z - A.z) + v * (C.z - A.z),
            k = y * w + x
          if (z <= depth[k]) continue
          depth[k] = z
          k *= 4
          out[k] = 255 * col.r
          out[k + 1] = 255 * col.g
          out[k + 2] = 255 * col.b
          out[k + 3] = 255
        }
    }
  }
}
