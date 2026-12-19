// Run before the hero is painted. Only WebGL setup waits for the blades to close.
;(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const seen = 'manyworlds:shutter-seen'
  if (location.hash || reduced.matches) return
  try {
    if (localStorage.getItem(seen)) return
    localStorage.setItem(seen, '1')
  } catch {
    return
  }

  const layer = document.createElement('div')
  const lens = document.createElement('canvas')
  const ctx = lens.getContext('2d')
  if (!ctx) return
  layer.id = 'shutter'
  let releaseGlobe
  layer.apertureClosed = new Promise((resolve) => {
    releaseGlobe = resolve
  })
  layer.setAttribute('aria-hidden', 'true')
  layer.append(lens)
  document.body.append(layer)

  const colors = ['#e17200', '#3d6900', '#009f6c', '#007fbc', '#513dc5', '#aa71fc', '#b31e7d']
  const turn = (2 * Math.PI) / colors.length
  const radius = 48.5
  // Fully open, the blades leave the disc. Scaled by `cover`, the disc covers the whole screen.
  const wide = radius / Math.cos(turn / 2)
  const dpr = Math.min(devicePixelRatio || 1, 1.5)
  const cx = innerWidth / 2
  const cy = innerHeight / 2
  const cover = (Math.hypot(innerWidth, innerHeight) / 2 + 6) / radius
  lens.width = Math.round(innerWidth * dpr)
  lens.height = Math.round(innerHeight * dpr)
  lens.style.width = innerWidth + 'px'
  lens.style.height = innerHeight + 'px'

  const inOut = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2)
  const span = (t, start, length) => inOut(Math.max(0, Math.min((t - start) / length, 1)))

  // Each blade runs tangent to one face of the central seven-sided aperture.
  // Each is outlined in its own colour, so no seam shows between neighbours.
  function iris(opening, rotation) {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, lens.width, lens.height)
    ctx.setTransform(cover * dpr, 0, 0, cover * dpr, cx * dpr, cy * dpr)
    ctx.rotate(rotation)
    const angle = -Math.PI / 2 - turn / 2
    const edge = -Math.PI + Math.asin(Math.min(1, (opening * Math.cos(turn / 2)) / radius))
    const point = (a) => [opening * Math.cos(a), opening * Math.sin(a)]
    ctx.beginPath()
    ctx.arc(0, 0, radius, 0, 2 * Math.PI)
    ctx.clip()
    ctx.lineWidth = 1.5 / (cover * dpr)
    for (const color of colors) {
      ctx.fillStyle = ctx.strokeStyle = color
      ctx.beginPath()
      ctx.moveTo(...point(angle))
      ctx.arc(0, 0, radius, edge, edge - turn, true)
      ctx.lineTo(...point(angle - turn))
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      ctx.rotate(-turn)
    }
  }

  const events = ['pointerdown', 'keydown', 'wheel', 'pagehide', 'hashchange']
  let frame
  const timer = setTimeout(dismiss, 2600)
  function dismiss() {
    releaseGlobe()
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    for (const event of events) removeEventListener(event, dismiss)
    reduced.removeEventListener('change', dismiss)
    layer.remove()
    lens.width = 0
  }
  for (const event of events) addEventListener(event, dismiss, { passive: true })
  reduced.addEventListener('change', dismiss)

  // The blades close in from the screen edges, hold shut while the globe starts, then open.
  let previous = performance.now()
  let elapsed = 0
  let closed = false
  function expose(now) {
    // Keep a slow first frame from skipping an entire phase of the opening.
    elapsed += Math.max(0, Math.min(45, now - previous))
    previous = now
    if (elapsed >= 1060) return dismiss()
    const close = span(elapsed, 0, 490)
    const k = 1 - close + span(elapsed, 570, 490)
    iris(wide * k, -0.7 * k)
    if (close === 1 && !closed) {
      closed = true
      requestAnimationFrame(() => releaseGlobe())
    }
    frame = requestAnimationFrame(expose)
  }
  expose(previous)
})()
