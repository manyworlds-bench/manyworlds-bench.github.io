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
  lens.width = lens.height = 800
  layer.append(lens)
  document.body.append(layer)

  const colors = ['#e17200', '#3d6900', '#009f6c', '#007fbc', '#513dc5', '#aa71fc', '#b31e7d']
  const turn = (2 * Math.PI) / colors.length
  const radius = 48.5
  const events = ['pointerdown', 'keydown', 'wheel', 'pagehide', 'hashchange']
  let frame
  const timer = setTimeout(dismiss, 2200)
  function dismiss() {
    releaseGlobe()
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    for (const event of events) removeEventListener(event, dismiss)
    reduced.removeEventListener('change', dismiss)
    layer.remove()
  }
  for (const event of events) addEventListener(event, dismiss, { passive: true })
  reduced.addEventListener('change', dismiss)

  // Each blade runs tangent to one face of the central seven-sided aperture.
  // At rest the inner radius and orientation reproduce the paper's mark.
  function draw(opening, rotation) {
    ctx.setTransform(8, 0, 0, 8, 400, 400)
    ctx.clearRect(-50, -50, 100, 100)
    ctx.rotate(rotation)
    const angle = -Math.PI / 2 - turn / 2
    const edge = -Math.PI + Math.asin((opening * Math.cos(turn / 2)) / radius)
    const point = (a) => [opening * Math.cos(a), opening * Math.sin(a)]
    ctx.lineWidth = 2.4
    for (const color of colors) {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(...point(angle))
      ctx.arc(0, 0, radius, edge, edge - turn, true)
      ctx.lineTo(...point(angle - turn))
      ctx.closePath()
      ctx.fill()
      ctx.rotate(-turn)
    }
    ctx.strokeStyle = '#fff'
    ctx.beginPath()
    for (let i = 0; i < colors.length; i++) {
      ctx.moveTo(radius * Math.cos(edge), radius * Math.sin(edge))
      ctx.lineTo(...point(angle))
      ctx.rotate(-turn)
    }
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(0, 0, radius, 0, 2 * Math.PI)
    ctx.strokeStyle = '#262421'
    ctx.stroke()
  }

  let previous = performance.now()
  let elapsed = 0
  let closed = false
  const extent = Math.hypot(innerWidth, innerHeight) / 2
  function ease(t) {
    t = Math.max(0, Math.min(t, 1))
    return t * t * (3 - 2 * t)
  }
  function expose(now) {
    // Keep a slow first frame from skipping an entire phase of the shutter.
    elapsed += Math.max(0, Math.min(45, now - previous))
    previous = now
    if (elapsed >= 1060) return dismiss()
    const close = ease((elapsed - 140) / 350)
    const reveal = ease((elapsed - 540) / 520)
    draw(15.5 * (1 - close) + 36 * reveal, close * 0.48 - reveal * 0.68)
    if (close === 1 && !closed) {
      closed = true
      requestAnimationFrame(() => releaseGlobe())
    }
    if (reveal > 0) {
      const cut = reveal * (extent + 1)
      lens.style.transform = 'scale(' + (1 + cut / 78) + ')'
      layer.style.maskImage =
        'radial-gradient(circle, transparent ' + cut + 'px, black ' + (cut + 1) + 'px)'
      layer.style.opacity = 1 - reveal ** 3
    }
    frame = requestAnimationFrame(expose)
  }
  expose(previous)
})()
