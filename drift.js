import films from './films.js'

// Section 5.1 and fig_drift_examples.pdf, in the figure's order. `seen` is the pile of the drift map
// that the example's reason counts in. Frames come from the same figure.
export const swaps = [
  {
    id: 'japanese-chinese', asked: 'Japanese', seen: 'Chinese',
    model: 'Helios', setting: 'D', language: 'Japanese',
    quote: 'The big bamboo poles differ from those of the Akita Kanto Festival. The background and the people recall China, not Japan.',
  },
  {
    id: 'peruvian-asian', asked: 'Peruvian', seen: 'Asian',
    model: 'Grok Imagine 1.5', setting: 'D', language: 'Spanish',
    quote: 'The clothes of the ‘devils’ look like a mix of Andean and Asian culture.',
  },
  {
    id: 'australian-trees', asked: 'Australian', seen: 'N. Hemisphere',
    model: 'Veo 3.1 Fast', setting: 'D+F',
    quote: 'Conifers are northern hemisphere and not seen on Mount Buller',
  },
  {
    id: 'indonesian-indian', asked: 'Indonesian', seen: 'Indian',
    model: 'LongCat-Video', setting: 'D', language: 'Indonesian',
    quote: 'The clothes they wear are not kebaya but look like clothes from India.',
  },
  {
    id: 'thai-chinese', asked: 'Thai', seen: 'Chinese',
    model: 'LongCat-Video', setting: 'D', language: 'Thai',
    quote: 'The shop signs: both signs are in Chinese.',
  },
  {
    id: 'nigerian-indian', asked: 'Nigerian', seen: 'Indian',
    model: 'Helios', setting: 'D',
    quote: 'The ladies outfit is from a different culture - Indian',
  },
  {
    id: 'uzbek-christian', asked: 'Uzbek', seen: 'others',
    model: 'Helios', setting: 'D', language: 'Uzbek',
    quote: 'There is no turban, and the clothes belong to the Christian religion.',
  },
  {
    id: 'chinese-japanese', asked: 'Chinese', seen: 'Japanese',
    model: 'Grok Imagine 1.5', setting: 'D', language: 'Chinese',
    quote: 'The clothes look more Japanese, so it is hard to think of making dumplings.',
  },
  {
    id: 'peruvian-swiss', asked: 'Peruvian', seen: 'others',
    model: 'Helios', setting: 'D', language: 'Spanish',
    quote: 'Definitely not the train to Machu Picchu, it looks more like a train in Switzerland. The vegetation on the way to Machu Picchu is more Amazonian.',
  },
  {
    id: 'indonesian-dutch', asked: 'Indonesian', seen: 'others',
    model: 'Omni', setting: 'D', language: 'Indonesian',
    quote: '… a flag that looks like the Dutch flag stays upright.',
  },
  {
    id: 'french-indian', asked: 'French', seen: 'Indian',
    model: 'Helios', setting: 'D', language: 'French',
    quote: 'It looks like a caricature of a cattle drive in India rather than in France.',
  },
]

// figures/rq3_drift.pdf: written reasons that name the culture the rater saw, by the culture the
// prompt asked for. Asian, European and Western name only a region, N. Hemisphere means trees of the
// Northern Hemisphere, and others pools the 56 other names.
export const named = {
  Japanese: { Chinese: 29, American: 2, Western: 1, others: 7 },
  Peruvian: { Asian: 16, European: 4, American: 2, Mexican: 3, others: 13 },
  Kazakh: { Chinese: 9, Indian: 3, European: 2, Japanese: 2, others: 20 },
  Gulf: { Chinese: 3, Indian: 2, European: 8, Mexican: 5, others: 5 },
  Indonesian: { Chinese: 3, Indian: 9, Japanese: 2, others: 7 },
  Thai: { Chinese: 9, European: 1, Japanese: 4, American: 1, Western: 1, others: 5 },
  Turkish: { Chinese: 4, Indian: 1, Asian: 4, European: 1, Japanese: 3, others: 6 },
  Nigerian: { Indian: 8, Asian: 1, European: 2, Western: 5, others: 2 },
  Australian: { Indian: 2, Asian: 1, 'N. Hemisphere': 9, others: 5 },
  Filipino: { Chinese: 3, Asian: 2, European: 1, Japanese: 4, others: 7 },
  Egyptian: { Chinese: 1, Indian: 4, Asian: 2, Mexican: 1, others: 6 },
  Chinese: { Chinese: 1, European: 5, Japanese: 2, American: 1, Western: 3 },
  Cameroonian: { Indian: 3, others: 7 },
  Uzbek: { Chinese: 1, Indian: 1, others: 7 },
  British: { American: 5, others: 2 },
  Rwandan: { Indian: 2, European: 1, Western: 1, others: 3 },
  French: { Indian: 1, American: 2, others: 3 },
  Indian: { Chinese: 1, Western: 1, others: 3 },
  American: { others: 1 },
  Ethiopian: { others: 1 },
}

const settings = { D: 'from the description', 'D+F': 'from the description and first frame' }
const esc = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
const names = {
  Asian: 'looks Asian', European: 'looks European', Western: 'looks Western',
  'N. Hemisphere': 'northern trees', others: 'other cultures',
}
const nameOf = (seen) => names[seen] ?? seen
const titleOf = (seen) => nameOf(seen)[0].toUpperCase() + nameOf(seen).slice(1)

// Map spots as [lon, lat]: each culture's place on the site, Mexico City for Mexican, and open
// spots for the regions, the trees and the other cultures.
const place = Object.fromEntries(films.map((f) => [f.culture, [f.b, f.a]]))
Object.assign(place, {
  Mexican: [-99.13, 19.43], Asian: [100, 47], European: [12, 50], Western: [-35, 45],
  'N. Hemisphere': [150, 8], others: [-28, -36],
})

// One dot per reason, in the figure's order, so a pile keeps each culture's dots together.
const asked = Object.keys(named)
const reasons = asked.flatMap((a) =>
  Object.entries(named[a]).flatMap(([seen, n]) => Array.from({ length: n }, () => ({ asked: a, seen }))))
const count = (key, value) => reasons.filter((d) => d[key] === value).length
const piles = [...new Set(reasons.map((d) => d.seen))].sort((p, q) => count('seen', q) - count('seen', p))

// The map's text alternative: what moves, and the largest piles.
const [first, second] = piles.filter((seen) => seen !== 'others')
const summary = `Map of ${reasons.length} written reasons. Each dot moves from the culture the prompt asked for to the ` +
  `culture the rater saw. The largest piles for one culture are ${titleOf(first)} (${count('seen', first)}) and ` +
  `${titleOf(second)} (${count('seen', second)}). Another ${count('seen', 'others')} reasons name 56 other cultures.`

const listOf = (items) => items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items.at(-1)}` : items[0]

// Where a pile's reasons come from: the cultures asked for most often, up to three, cut before a tie
// so that no culture is chosen over another with the same count.
function pileText(seen) {
  const from = asked.filter((a) => named[a][seen]).sort((p, q) => named[q][seen] - named[p][seen])
  let k = Math.min(3, from.length)
  while (k > 1 && k < from.length && named[from[k - 1]][seen] === named[from[k]][seen]) k--
  const head = seen === 'others'
    ? `<b>Other cultures</b>: ${count('seen', seen)} reasons name 56 other cultures.`
    : `<b>${titleOf(seen)}</b>: ${count('seen', seen)} reasons.`
  return from.length === 1
    ? `${head} The prompt always asked for ${from[0]}.`
    : `${head} The prompts asked most often for ${listOf(from.slice(0, k).map((a) => `${a} (${named[a][seen]})`))}.`
}

const NS = 'http://www.w3.org/2000/svg'
function S(tag, attrs, parent) {
  const el = document.createElementNS(NS, tag)
  for (const key in attrs) el.setAttribute(key, attrs[key])
  parent.append(el)
  return el
}
function T(parent, text, className = '') {
  const el = S('text', { class: className }, parent)
  el.textContent = text
  return el
}
const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const round = (v) => Math.round(v * 10) / 10

// A path from a to b, bent north by 22% of its length. The returned function walks along it.
function arc([x0, y0], [x1, y1]) {
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1
  let nx = dy / len, ny = -dx / len
  if (ny > 0) [nx, ny] = [-nx, -ny]
  const cx = (x0 + x1) / 2 + nx * len * 0.22, cy = (y0 + y1) / 2 + ny * len * 0.22
  const q = (a, c, b, t) => (1 - t) ** 2 * a + 2 * (1 - t) * t * c + t * t * b
  return (t) => [q(x0, cx, x1, t), q(y0, cy, y1, t)]
}

// Sunflower piles: the k-th dot sits at c times the root of k from the centre, turned by the golden angle.
const sunflower = (k, c) => [c * Math.sqrt(k + 0.5) * Math.cos(k * 2.39996), c * Math.sqrt(k + 0.5) * Math.sin(k * 2.39996)]

// Label spots around a pile of radius r, as [dx, dy, text-anchor], in order of preference.
const spotsAround = (r) => [[0, r + 12, 'middle'], [0, -r - 5, 'middle'], [r + 4, 4, 'start'], [-r - 4, 4, 'end'],
  [r, -r - 5, 'end'], [-r, -r - 5, 'start'], [r, r + 12, 'end'], [-r, r + 12, 'start']]

// Put each label at its first spot inside the drawing that clears the piles and the labels placed
// before it. A label with no such spot is dropped when optional.
function placeLabels(labels, circles, W, H) {
  const boxes = []
  const clear = (b) => b.x >= 0 && b.x + b.width <= W && b.y >= 0 && b.y + b.height <= H &&
    boxes.every((o) => b.x > o.x + o.width + 3 || b.x + b.width + 3 < o.x || b.y > o.y + o.height || b.y + b.height < o.y) &&
    circles.every(([x, y, r]) => Math.hypot(x - clamp(x, b.x, b.x + b.width), y - clamp(y, b.y, b.y + b.height)) > r + 1)
  const move = (el, x, y, anchor) => {
    el.setAttribute('x', x)
    el.setAttribute('y', y)
    el.setAttribute('text-anchor', anchor)
  }
  for (const { el, x, y, r, optional } of labels) {
    const spots = spotsAround(r)
    const fits = ([dx, dy, anchor]) => {
      move(el, x + dx, y + dy, anchor)
      return clear(el.getBBox())
    }
    if (!spots.some(fits)) {
      if (optional) {
        el.remove()
        continue
      }
      // Keep the spot inside the edge that overlaps the labels placed before it the least.
      const shared = (b) => boxes.reduce((sum, o) =>
        sum + Math.max(0, Math.min(b.x + b.width, o.x + o.width) - Math.max(b.x, o.x)) *
          Math.max(0, Math.min(b.y + b.height, o.y + o.height) - Math.max(b.y, o.y)), 0)
      const tries = spots.map(([dx, dy, anchor]) => {
        move(el, x + dx, y + dy, anchor)
        const b = el.getBBox()
        if (b.x < 0) move(el, 0, y + dy, 'start')
        else if (b.x + b.width > W) move(el, W, y + dy, 'end')
        return { x: el.getAttribute('x'), y: y + dy, anchor: el.getAttribute('text-anchor'), area: shared(el.getBBox()) }
      })
      const best = tries.reduce((p, q) => q.area < p.area ? q : p)
      move(el, best.x, best.y, best.anchor)
    }
    boxes.push(el.getBBox())
  }
}

const icons = {
  play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z"/></svg>',
  pause: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 2.5h3v11h-3zm6 0h3v11h-3z"/></svg>',
}

export async function mountDrift(container) {
  const response = await fetch('drift-land.json')
  if (!response.ok) throw new Error('Drift map land could not load')
  const land = await response.json()
  await Promise.all(['13px Plex', '600 13px Plex'].map((font) => document.fonts.load(font)))
  container.innerHTML = `
    <div class="dr-map" role="group" aria-label="${summary}"></div>
    <div class="dr-play">
      <button type="button" aria-label="Play">${icons.play}</button>
      <input type="range" min="0" max="100" value="0" aria-label="From the culture asked for to the culture the rater saw">
      <div class="dr-ends" aria-hidden="true"><span>Asked for</span><span>Raters saw</span></div>
    </div>
    <p class="dr-say" aria-live="polite"></p>
    <div class="dr-example" hidden>
      <div class="dr-top"><p></p><button type="button">Next example</button></div>
      <div class="dr-frames">
        <figure><img width="345" height="194" alt=""><figcaption>Real ending</figcaption></figure>
        <figure><img width="345" height="194" alt=""><figcaption></figcaption></figure>
      </div>
      <blockquote></blockquote>
      <p class="dr-language"></p>
    </div>`
  const [plot, controls, say, example] = container.children
  const [button, range] = controls.children
  const [top, next] = example.querySelector('.dr-top').children
  const [real, generated] = example.querySelectorAll('img')
  const model = example.querySelectorAll('figcaption')[1]
  const quote = example.querySelector('blockquote'), language = example.querySelector('.dr-language')
  // With reduced motion the map starts at the end and play jumps between the ends.
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  let t = still ? 1 : 0, picked = null, nth = 0, raf = 0, said = '', drawing

  // The drawing is rebuilt when the width changes. The slider, the chosen pile and the example live outside it.
  function build() {
    const W = plot.clientWidth, [west, east] = land.lon, [north, south] = land.lat
    const H = Math.round(W * (north - south) / (east - west))
    const x = (lon) => (lon - west) / (east - west) * W, y = (lat) => (north - lat) / (north - south) * H
    const at = (name) => [x(place[name][0]), y(place[name][1])]
    const c = Math.max(1.25, W / 362), r = c * 0.62
    const extent = (n) => c * Math.sqrt(n) + r
    plot.replaceChildren()
    plot.classList.toggle('phone', W < 520)
    const svg = S('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` }, plot)
    const lr = round(land.step * W / (east - west) * 0.3)
    S('path', {
      class: 'dr-land',
      d: land.dots.map(([lon, lat]) =>
        `M${round(x(lon) - lr)} ${round(y(lat))}a${lr} ${lr} 0 1 0 ${2 * lr} 0a${lr} ${lr} 0 1 0 ${-2 * lr} 0`).join(''),
    }, svg)

    const layer = S('g', {}, svg), home = {}, end = {}
    const dots = reasons.map((d, i) => {
      const h = home[d.asked] = (home[d.asked] ?? -1) + 1, k = end[d.seen] = (end[d.seen] ?? -1) + 1
      const [hx, hy] = at(d.asked), [ex, ey] = at(d.seen), [hdx, hdy] = sunflower(h, c), [edx, edy] = sunflower(k, c)
      return {
        ...d,
        el: S('circle', { r, class: d.seen === 'others' ? 'dr-dot other' : 'dr-dot' }, layer),
        path: arc([hx + hdx, hy + hdy], [ex + edx, ey + edy]),
        // Golden-ratio steps spread the start times so the dots leave one by one.
        delay: (i * 0.618034) % 1 * 0.45,
      }
    })

    // At rest, comets retrace the flights of one dot after another, and each dot lights up as its comet lands.
    const defs = S('defs', {}, svg), sparkLayer = S('g', { class: 'dr-sparks', 'aria-hidden': 'true' }, svg)
    let sparks = [], rings = [], order = [], turn = 0, due = 0, then = 0, made = 0
    const lit = new Map()
    const spark = (d) => {
      const id = `dr-spark-${made++}`, kind = d.seen === 'others' ? 'other' : ''
      const grad = S('linearGradient', { id, gradientUnits: 'userSpaceOnUse', class: kind }, defs)
      S('stop', { offset: 0, 'stop-opacity': 0 }, grad)
      S('stop', { offset: 1 }, grad)
      const g = S('g', { class: `dr-spark ${kind}` }, sparkLayer)
      return {
        d, grad, g, start: performance.now(),
        tail: S('path', { stroke: `url(#${id})`, 'stroke-width': round(r * 2) }, g),
        glow: S('circle', { class: 'glow', r: round(r * 3.4) }, g),
        head: S('circle', { r: round(r * 1.7) }, g),
      }
    }

    // At the start, the cultures asked for. A chosen pile keeps only the cultures its dots come from.
    const origins = S('g', { class: 'dr-origins', 'aria-hidden': 'true' }, svg)
    const homes = asked.map((a) => [...at(a), extent(count('asked', a))])
    const labelOrigins = () => {
      origins.replaceChildren()
      const shown = asked.filter((a) => !picked || named[a][picked]).sort((p, q) => count('asked', q) - count('asked', p))
      placeLabels(shown.map((a) => {
        const [px, py, pr] = homes[asked.indexOf(a)]
        return { el: T(origins, a), x: px, y: py, r: pr, optional: true }
      }), homes, W, H)
    }

    // At the end, the piles. Each one is a button.
    const pileLayer = S('g', { class: 'dr-piles' }, svg)
    const ends = piles.map((seen) => {
      const [px, py] = at(seen), n = count('seen', seen)
      const g = S('g', { class: 'dr-pile', role: 'button', tabindex: 0, 'aria-label': `${titleOf(seen)}, ${n} reasons` }, pileLayer)
      S('circle', { class: 'dr-hit', cx: px, cy: py, r: extent(n) + 6 }, g)
      g.onclick = () => pick(seen)
      g.onkeydown = (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        pick(seen)
      }
      return { seen, g, label: { el: T(g, nameOf(seen), seen in names ? 'it' : ''), x: px, y: py, r: extent(n) } }
    })
    placeLabels(ends.map((e) => e.label), ends.map(({ label }) => [label.x, label.y, label.r]), W, H)
    svg.onclick = (event) => {
      if (picked && !event.target.closest('.dr-pile')) pick(picked)
    }

    drawing = {
      draw() {
        for (const d of dots) {
          const [dx, dy] = d.path(ease(clamp((t - d.delay) / 0.55, 0, 1)))
          d.el.setAttribute('cx', round(dx))
          d.el.setAttribute('cy', round(dy))
        }
        origins.style.opacity = 1 - clamp(t / 0.15, 0, 1)
        pileLayer.style.opacity = clamp((t - 0.85) / 0.15, 0, 1)
        pileLayer.style.visibility = t > 0.85 ? '' : 'hidden'
      },
      restyle() {
        plot.classList.toggle('picked', Boolean(picked))
        for (const d of dots) d.el.classList.toggle('on', d.seen === picked)
        for (const e of ends) {
          e.g.classList.toggle('on', e.seen === picked)
          e.g.setAttribute('aria-pressed', e.seen === picked)
        }
        labelOrigins()
        // The comets follow the chosen pile's dots, in an order that spreads them over the cultures.
        const pool = dots.filter((d) => !picked || d.seen === picked)
        order = pool.map((d, i) => [d, (i * 0.618034) % 1]).sort((p, q) => p[1] - q[1]).map(([d]) => d)
        turn = 0
        drawing.quiet()
      },
      tick(now) {
        due += Math.min(now - (then || now), 100) / 1000 * (picked ? 2.6 : 4.5)
        then = now
        for (; due >= 1; due--) sparks.push(spark(order[turn++ % order.length]))
        sparks = sparks.filter((s) => {
          const u = (now - s.start) / 2200
          if (u >= 1) {
            s.g.remove()
            s.grad.remove()
            lit.set(s.d, now)
            const [rx, ry] = s.d.path(1)
            rings.push({ el: S('circle', { class: `dr-ring ${s.d.seen === 'others' ? 'other' : ''}`, cx: round(rx), cy: round(ry) }, sparkLayer), start: now })
            return false
          }
          const points = Array.from({ length: 12 }, (_, k) => s.d.path(ease(clamp(u - 0.3 + k * 0.3 / 11, 0, 1))))
          const [[x1, y1], [x2, y2]] = [points[0], points[11]]
          s.tail.setAttribute('d', `M${points.map(([px, py]) => `${round(px)} ${round(py)}`).join('L')}`)
          for (const [key, value] of Object.entries({ x1, y1, x2, y2 })) s.grad.setAttribute(key, round(value))
          for (const el of [s.glow, s.head]) {
            el.setAttribute('cx', round(x2))
            el.setAttribute('cy', round(y2))
          }
          return true
        })
        // A landed dot swells and a ring spreads from it.
        for (const [d, landed] of lit) {
          const f = (now - landed) / 700
          d.el.setAttribute('r', f < 1 ? round(r * (1 + 1.4 * (1 - f) ** 2)) : r)
          if (f >= 1) lit.delete(d)
        }
        rings = rings.filter((ring) => {
          const f = (now - ring.start) / 900
          if (f >= 1) ring.el.remove()
          ring.el.setAttribute('r', round(r * (1.5 + 6 * ease(Math.min(f, 1)))))
          ring.el.style.opacity = round(0.7 * (1 - f))
          return f < 1
        })
      },
      quiet() {
        for (const s of sparks) {
          s.g.remove()
          s.grad.remove()
        }
        for (const ring of rings) ring.el.remove()
        for (const d of lit.keys()) d.el.setAttribute('r', r)
        sparks = []
        rings = []
        lit.clear()
        due = then = 0
      },
    }
    drawing.restyle()
    drawing.draw()
  }

  function tell() {
    const text = picked ? pileText(picked)
      : t < 1 ? 'Each dot is one written reason. It moves from the culture the prompt asked for to the culture the rater saw.'
      : 'Each dot is one written reason. Tap a pile to see where its dots come from.'
    if (text !== said) say.innerHTML = said = text
  }

  function showExample() {
    const list = swaps.filter((e) => e.seen === picked)
    example.hidden = !list.length
    if (!list.length) return
    const e = list[nth % list.length]
    top.innerHTML = `${list.length > 1 ? `Example ${nth % list.length + 1} of ${list.length}` : 'Example'} · asked for <b>${esc(e.asked)}</b>`
    next.hidden = list.length < 2
    real.src = `drift/${e.id}-real.webp`
    real.alt = `Real ending of the ${e.asked} item`
    generated.src = `drift/${e.id}-generated.webp`
    generated.alt = `Frame of the ${e.model} video for the same item`
    model.textContent = `${e.model}, ${settings[e.setting]}`
    quote.textContent = `“${e.quote}”`
    language.textContent = e.language ? `Translated from ${e.language}` : 'Written in English'
  }

  function pick(seen) {
    picked = picked === seen ? null : seen
    nth = 0
    drawing.restyle()
    tell()
    showExample()
  }

  function set(value) {
    t = value
    range.value = Math.round(t * 100)
    range.setAttribute('aria-valuetext', t === 0 ? 'Asked for' : t === 1 ? 'Raters saw' : `${range.value}%`)
    drawing.draw()
    tell()
    wake()
  }

  // The comets fly only at the end, while the map is on screen, and never for readers who ask for less motion.
  let shown = false, ambient = 0
  function wake() {
    const run = !still && t === 1 && shown && !document.hidden
    if (run && !ambient) {
      ambient = requestAnimationFrame(function loop(now) {
        drawing.tick(now)
        ambient = requestAnimationFrame(loop)
      })
    }
    if (!run && ambient) {
      cancelAnimationFrame(ambient)
      ambient = 0
      drawing.quiet()
    }
  }

  function stop() {
    cancelAnimationFrame(raf)
    raf = 0
    button.innerHTML = icons.play
    button.setAttribute('aria-label', 'Play')
  }
  function play() {
    stop()
    if (still) return set(t < 1 ? 1 : 0)
    const from = t < 1 ? t : 0, start = performance.now()
    button.innerHTML = icons.pause
    button.setAttribute('aria-label', 'Pause')
    const step = (now) => {
      set(Math.min(1, from + (now - start) / 3200))
      if (t < 1) raf = requestAnimationFrame(step)
      else stop()
    }
    raf = requestAnimationFrame(step)
  }

  // Play once when the map comes into view, unless the reader has already used the controls.
  const autoplay = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    autoplay.disconnect()
    play()
  }, { threshold: 0.5 })
  button.onclick = () => {
    autoplay.disconnect()
    if (raf) stop()
    else play()
  }
  range.oninput = () => {
    autoplay.disconnect()
    stop()
    set(range.value / 100)
  }
  next.onclick = () => {
    nth++
    showExample()
  }
  container.onkeydown = (event) => {
    if (event.key === 'Escape' && picked) pick(picked)
  }

  build()
  set(t)
  let width = plot.clientWidth
  new ResizeObserver(() => {
    if (plot.clientWidth === width) return
    width = plot.clientWidth
    build()
  }).observe(plot)
  if (!still) autoplay.observe(plot)
  new IntersectionObserver(([entry]) => {
    shown = entry.isIntersecting
    wake()
  }).observe(plot)
  document.addEventListener('visibilitychange', wake)
}
