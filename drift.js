import films from './films.js'

// Section 5.1 and fig_drift_examples.pdf, in the figure's order, without its Uzbek example (left out of the site on 19 Dec 2026). `seen` is the pile of the drift map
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

// figures/rq3_drift.pdf draws an arrow for every route from a culture asked for to a pile that has 8 or
// more reasons. The map draws the same arrows once every dot has landed. A dashed arrow ends at a pile that
// names no country.
export const routes = asked.flatMap((a) => Object.entries(named[a])
  .filter(([seen, n]) => seen !== 'others' && n >= 8).map(([seen, n]) => ({ asked: a, seen, n })))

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

// Put each label at its first spot inside the drawing that clears the piles, the boxes already taken and the
// labels placed before it. A label may ignore one taken box, its skip. A label with no such spot is dropped
// when optional. Returns the boxes of the labels placed, in order.
function placeLabels(labels, circles, W, H, taken = []) {
  const boxes = [...taken], placed = []
  let skip
  const clear = (b) => b.x >= 0 && b.x + b.width <= W && b.y >= 0 && b.y + b.height <= H &&
    boxes.every((o) => o === skip || b.x > o.x + o.width + 3 || b.x + b.width + 3 < o.x || b.y > o.y + o.height || b.y + b.height < o.y) &&
    circles.every(([x, y, r]) => Math.hypot(x - clamp(x, b.x, b.x + b.width), y - clamp(y, b.y, b.y + b.height)) > r + 1)
  const move = (el, x, y, anchor) => {
    el.setAttribute('x', x)
    el.setAttribute('y', y)
    el.setAttribute('text-anchor', anchor)
  }
  for (const label of labels) {
    const { el, x, y, r, optional } = label
    skip = label.skip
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
    const box = el.getBBox()
    boxes.push(box)
    placed.push(box)
  }
  return placed
}

// The world region of each culture asked for and of each pile. A dot turns from the first color to the second
// as it flies. Colors are the validated categorical slots, in order.
const regions = [
  ['East Asia', '#257de0', ['Japanese', 'Chinese', 'Asian']],
  ['Southeast Asia and Oceania', '#f47230', ['Indonesian', 'Thai', 'Filipino', 'Australian']],
  ['Central and South Asia', '#00b894', ['Kazakh', 'Uzbek', 'Indian']],
  ['Middle East', '#f2a600', ['Gulf', 'Turkish']],
  ['Africa', '#ee7fac', ['Egyptian', 'Nigerian', 'Cameroonian', 'Rwandan', 'Ethiopian']],
  ['Europe', '#008a17', ['British', 'French', 'European', 'Western']],
  ['Americas', '#6a4ce2', ['Peruvian', 'American', 'Mexican']],
  ['No single region', '#b4bab5', ['N. Hemisphere', 'others']],
]
export const colorOf = Object.fromEntries(regions.flatMap(([, color, names]) => names.map((name) => [name, color])))
const regionStyle = (d) => `--a:${colorOf[d.asked]};--b:${colorOf[d.seen]}`

const pauseIcon = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 2.5h3v11h-3zm6 0h3v11h-3z"/></svg>'
// A circular arrow, for playing the comets again.
const replayIcon = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5a5.5 5.5 0 1 1-5.2 3.7l1.4.5A4 4 0 1 0 8 4h-.5v2L4 3.25 7.5.5v2z"/></svg>'

export async function mountDrift(container) {
  const response = await fetch('drift-land.json', { cache: 'no-cache' })
  if (!response.ok) throw new Error('Drift map land could not load')
  const land = await response.json()
  await Promise.all(['13px Plex', '600 13px Plex'].map((font) => document.fonts.load(font)))
  // Keep the reserved height while build() measures the empty map. Otherwise
  // the browser can clamp a reader's scroll position above the citation.
  container.style.minHeight = container.offsetHeight + 'px'
  container.innerHTML = `
    <div class="dr-map" role="group" aria-label="${summary}"></div>
    <ul class="dr-key" aria-hidden="true">${regions.map(([name, color]) =>
      `<li><i style="background:${color}"></i>${name}</li>`).join('')}</ul>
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
  const [plot, , say, example] = container.children
  const [top, next] = example.querySelector('.dr-top').children
  const [real, generated] = example.querySelectorAll('img')
  const model = example.querySelectorAll('figcaption')[1]
  const quote = example.querySelector('blockquote'), language = example.querySelector('.dr-language')
  // The map opens with every dot landed, under the paper's arrows. With reduced motion it stays so.
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  // Comets carry the dots one at a time, in an order spread over the cultures. A culture asked for
  // empties from its edge and a pile fills from its centre, so each dot's two places follow from that order.
  const leave = reasons.map((_, i) => [i, (i * 0.618034) % 1]).sort((p, q) => p[1] - q[1]).map(([i]) => i)
  const rank = [], homeSlot = [], endSlot = [], leftFrom = {}, cameTo = {}
  leave.forEach((i, k) => {
    const { asked: a, seen } = reasons[i]
    leftFrom[a] = (leftFrom[a] ?? -1) + 1
    cameTo[seen] = (cameTo[seen] ?? -1) + 1
    rank[i] = k
    homeSlot[i] = count('asked', a) - 1 - leftFrom[a]
    endSlot[i] = cameTo[seen]
  })
  const landed = new Set(reasons.keys())
  let launched = landed.size, t = landed.size / reasons.length, picked = null, nth = 0, said = '', drawing
  const hint = document.createElement('p')
  hint.className = 'dr-hint'
  hint.setAttribute('aria-hidden', 'true')
  hint.innerHTML = `${pauseIcon}<span></span>`
  // Once every dot has landed, the hint's corner holds a button that flies them again.
  const again = document.createElement('button')
  again.type = 'button'
  again.className = 'dr-hint dr-replay'
  again.innerHTML = `${replayIcon}<span>Replay</span>`
  again.setAttribute('aria-label', 'Replay the animation')
  again.hidden = true

  // The drawing is rebuilt when the width changes. The chosen pile and the example live outside it.
  function build() {
    const W = plot.clientWidth, [west, east] = land.lon, [north, south] = land.lat, phone = W < 520
    // A phone is too narrow for the labels, so its map is drawn taller, like a Mercator map, to give them room.
    const H = Math.round(W * (north - south) / (east - west) * (phone ? 1.35 : 1))
    const x = (lon) => (lon - west) / (east - west) * W, y = (lat) => (north - lat) / (north - south) * H
    const at = (name) => [x(place[name][0]), y(place[name][1])]
    const c = Math.max(1.25, W / 362), r = c * 0.62
    const extent = (n) => c * Math.sqrt(n) + r
    plot.replaceChildren(hint, again)
    plot.classList.toggle('phone', phone)
    const svg = S('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` }, plot)
    const lr = round(land.step * W / (east - west) * 0.3)
    S('path', {
      class: 'dr-land',
      d: land.dots.map(([lon, lat]) =>
        `M${round(x(lon) - lr)} ${round(y(lat))}a${lr} ${lr} 0 1 0 ${2 * lr} 0a${lr} ${lr} 0 1 0 ${-2 * lr} 0`).join(''),
    }, svg)

    // Dots still in the air when the drawing is rebuilt land at once.
    for (const i of leave.slice(0, launched)) landed.add(i)
    const layer = S('g', {}, svg)
    const dots = reasons.map((d, i) => {
      const [hx, hy] = at(d.asked), [ex, ey] = at(d.seen), [hdx, hdy] = sunflower(homeSlot[i], c), [edx, edy] = sunflower(endSlot[i], c)
      return {
        ...d, i,
        el: S('circle', { r, class: 'dr-dot', style: regionStyle(d) }, layer),
        path: arc([hx + hdx, hy + hdy], [ex + edx, ey + edy]),
      }
    })
    // A dot waits at home, is hidden while its comet flies, and shows in its pile once landed.
    const put = (d) => {
      const done = landed.has(d.i), flying = !done && rank[d.i] < launched, [px, py] = d.path(done ? 1 : 0)
      d.el.setAttribute('cx', round(px))
      d.el.setAttribute('cy', round(py))
      d.el.classList.toggle('home', !done && !flying)
      d.el.classList.toggle('away', flying)
    }

    // A comet flies one dot's path and turns from the region asked for to the region seen. Comets first carry
    // the dots. Then the map rests under the paper's arrows, and comets retrace flights only into a chosen pile.
    const defs = S('defs', {}, svg), sparkLayer = S('g', { class: 'dr-sparks', 'aria-hidden': 'true' }, svg)
    let sparks = [], rings = [], order = [], turn = 0, due = 0, then = 0, made = 0
    const lit = new Map()
    const spark = (d, carry) => {
      const id = `dr-spark-${made++}`
      const grad = S('linearGradient', { id, gradientUnits: 'userSpaceOnUse', style: regionStyle(d) }, defs)
      S('stop', { offset: 0, 'stop-opacity': 0 }, grad)
      S('stop', { offset: 1 }, grad)
      const g = S('g', { class: 'dr-spark', style: regionStyle(d) }, sparkLayer)
      return {
        d, carry, grad, g, start: performance.now(),
        tail: S('path', { stroke: `url(#${id})`, 'stroke-width': round(r * 2) }, g),
        glow: S('circle', { class: 'glow', r: round(r * 3.4) }, g),
        head: S('circle', { r: round(r * 1.7) }, g),
      }
    }
    const arrive = (d) => {
      landed.add(d.i)
      put(d)
    }

    // At the start, the cultures asked for. A chosen pile keeps only the cultures its dots come from. Their
    // labels keep clear of the pile labels. A culture that is also a pile sits at the same spot, so its label
    // hides once the pile's own label shows, and may share that label's spot.
    const origins = S('g', { class: 'dr-origins', 'aria-hidden': 'true' }, svg)
    const homes = asked.map((a) => [...at(a), extent(count('asked', a))])
    let originLabels = []
    const labelOrigins = () => {
      origins.replaceChildren()
      const shown = asked.filter((a) => !picked || named[a][picked]).sort((p, q) => count('asked', q) - count('asked', p))
      originLabels = shown.map((a) => {
        const [px, py, pr] = homes[asked.indexOf(a)]
        return { a, el: T(origins, a), x: px, y: py, r: pr, optional: true, skip: pileBoxes.get(a) }
      })
      placeLabels(originLabels, homes, W, H, [...pileBoxes.values()])
    }

    // At the end, the piles. Each one is a button, and shows once its first dot lands.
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
    // The paper's arrows, under the piles so the pile names stay readable. Each stops short of its pile, and
    // its count sits at its middle.
    const routeLayer = S('g', { class: 'dr-routes', 'aria-hidden': 'true' }, svg)
    svg.insertBefore(routeLayer, pileLayer)
    S('path', { d: 'M0 0L8 4L0 8z' }, S('marker', { id: 'dr-head', viewBox: '0 0 8 8', refX: 7, refY: 4,
      markerWidth: 8, markerHeight: 8, markerUnits: 'userSpaceOnUse', orient: 'auto' }, defs))
    const routeCounts = routes.map(({ asked: a, seen, n }) => {
      const path = arc(at(a), at(seen)), [ex, ey] = at(seen), gap = extent(count('seen', seen)) + 4
      let end = 1
      while (end > 0.5 && Math.hypot(path(end)[0] - ex, path(end)[1] - ey) < gap) end -= 0.01
      const points = Array.from({ length: 25 }, (_, k) => path(end * k / 24))
      S('path', { class: seen in names ? 'dashed' : '', 'marker-end': 'url(#dr-head)',
        d: `M${points.map(([px, py]) => `${round(px)} ${round(py)}`).join('L')}` }, routeLayer)
      const [mx, my] = path(end / 2)
      const label = T(routeLayer, n, 'dr-count')
      label.setAttribute('x', round(mx))
      label.setAttribute('y', round(my + 4.5))
      label.setAttribute('text-anchor', 'middle')
      return label.getBBox()
    })
    const placed = placeLabels(ends.map((e) => e.label), ends.map(({ label }) => [label.x, label.y, label.r]), W, H, routeCounts)
    const pileBoxes = new Map(ends.map((e, i) => [e.seen, placed[i]]))
    // The arrows' key, as in the paper, in the open ocean south of the Indian Ocean.
    const key = S('g', { class: 'dr-routekey' }, routeLayer), kx = x(28), line = phone ? 15 : 19
    ;[['asked for', 'shown instead', 'arrow'], ['', 'no country named', 'dashed'], ['9', 'number of reasons', '']].forEach(([from, to, mark], k) => {
      const ky = y(-30) + k * line, lead = T(key, from, mark ? '' : 'dr-count')
      lead.setAttribute('x', round(mark ? kx : kx + 23))
      lead.setAttribute('y', round(ky + 4))
      lead.setAttribute('text-anchor', mark ? 'end' : 'middle')
      if (mark) S('path', { class: mark, d: `M${round(kx + 6)} ${round(ky)}H${round(kx + 40)}`, 'marker-end': mark === 'arrow' ? 'url(#dr-head)' : '' }, key)
      const tail = T(key, to)
      tail.setAttribute('x', round(kx + 46))
      tail.setAttribute('y', round(ky + 4))
    })
    // Each arrow's start is named, as in the paper, unless a pile there already names it.
    const starts = [...new Set(routes.map((route) => route.asked))].filter((a) => !piles.includes(a)).map((a) => {
      const [sx, sy] = at(a)
      S('circle', { cx: round(sx), cy: round(sy), r: round(r * 1.6) }, routeLayer)
      return { el: T(routeLayer, a, 'dr-from'), x: sx, y: sy, r: r * 1.6 }
    })
    placeLabels(starts, [], W, H, [...placed, ...routeCounts, key.getBBox()])
    svg.onclick = (event) => {
      if (event.target.closest('.dr-pile')) return
      if (picked) pick(picked)
      else if (landed.size < reasons.length) {
        finish()
        update()
      }
    }

    drawing = {
      draw() {
        for (const d of dots) put(d)
        const filled = new Set([...landed].map((i) => reasons[i].seen))
        for (const e of ends) e.g.classList.toggle('empty', !filled.has(e.seen))
        for (const { a, el } of originLabels) el.style.display = filled.has(a) ? 'none' : ''
        origins.style.opacity = 1 - t
        routeLayer.classList.toggle('on', landed.size === reasons.length && !picked)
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
      // Without spawn, the comets in the air still land, and no new ones start. Landing a carried dot
      // returns true, so the caller can redraw the piles and the labels.
      tick(now, spawn) {
        const carrying = launched < reasons.length
        due = spawn ? due + Math.min(now - (then || now), 100) / 1000 * (carrying ? 16 : 2.6) : 0
        then = now
        for (; due >= 1; due--) {
          if (launched < reasons.length) {
            const d = dots[leave[launched++]]
            put(d)
            sparks.push(spark(d, true))
          } else if (landed.size === reasons.length && picked) sparks.push(spark(order[turn++ % order.length], false))
        }
        let moved = false
        sparks = sparks.filter((s) => {
          const u = (now - s.start) / 2200
          if (u >= 1) {
            s.g.remove()
            s.grad.remove()
            if (s.carry) {
              arrive(s.d)
              moved = true
            }
            lit.set(s.d, now)
            const [rx, ry] = s.d.path(1)
            rings.push({ el: S('circle', { class: 'dr-ring', style: regionStyle(s.d), cx: round(rx), cy: round(ry) }, sparkLayer), start: now })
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
          const p = ease(u).toFixed(2)
          s.g.style.setProperty('--p', p)
          s.grad.style.setProperty('--p', p)
          return true
        })
        // A landed dot swells and a ring spreads from it.
        for (const [d, landedAt] of lit) {
          const f = (now - landedAt) / 700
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
        return moved
      },
      idle: () => !sparks.length && !rings.length && !lit.size,
      // Stops every comet. A carried dot lands at once.
      quiet() {
        for (const s of sparks) {
          s.g.remove()
          s.grad.remove()
          if (s.carry) arrive(s.d)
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
      : t < 1 ? 'Each dot is one written reason. It flies from the culture the prompt asked for to the culture the rater saw, and takes on the color of its region.'
      : `Each dot is one written reason. The arrows show the ${routes.length} routes with 8 or more reasons. Tap a pile to see where its dots come from.`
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

  // Lands every dot still waiting or in the air.
  function finish() {
    drawing.quiet()
    launched = reasons.length
    for (const i of leave) landed.add(i)
  }

  // A few seconds after the map comes into view, the dots go home and the comets carry them again,
  // unless a pile has been chosen by then.
  function replay() {
    if (picked) return
    drawing.quiet()
    landed.clear()
    launched = 0
    update()
  }

  // Choosing a pile lands every dot still waiting, so the pile is complete.
  function pick(seen) {
    finish()
    picked = picked === seen ? null : seen
    nth = 0
    drawing.restyle()
    update()
    showExample()
  }

  function update() {
    t = landed.size / reasons.length
    drawing.draw()
    tell()
    wake()
  }

  // The comets fly once the map has come into view, while it is on screen, and never for readers who ask
  // for less motion. They rest while the pointer or the keyboard is on the map, and a click lands every dot.
  // The hint in the corner says so.
  const invite = matchMedia('(hover: hover)').matches ? 'Point to pause, click to skip' : 'Tap the map to skip'
  let started = false, shown = false, ambient = 0, holding = false
  function wake() {
    const run = !still && started && shown && !document.hidden
    hint.hidden = !started || (t === 1 && !picked)
    hint.classList.toggle('on', holding)
    hint.lastChild.textContent = holding ? 'Paused' : invite
    again.hidden = still || !started || t < 1 || !!picked
    if (run && !holding && !ambient) {
      // While the map rests, the comets in the air still land before the loop ends.
      ambient = requestAnimationFrame(function loop(now) {
        if (drawing.tick(now, !holding)) update()
        // Once every dot has landed and no pile is chosen, nothing new flies, so the loop ends when the air is clear.
        const flying = !holding && (launched < reasons.length || picked)
        ambient = flying || !drawing.idle() ? requestAnimationFrame(loop) : 0
      })
    }
    if (!run && ambient) {
      cancelAnimationFrame(ambient)
      ambient = 0
      drawing.quiet()
      update()
    }
  }
  // The replay button sits on the map, but pointing at it must not pause the comets it starts.
  const hold = (on) => (event) => {
    holding = on && !event?.target?.closest?.('.dr-replay')
    wake()
  }
  again.onpointerenter = hold(false)
  again.onpointerleave = () => {
    // Starting replay hides the button under the pointer.
    if (again.hidden) return
    holding = plot.matches(':hover')
    wake()
  }
  again.onclick = () => {
    holding = false
    replay()
  }
  plot.onpointerenter = hold(true)
  plot.onpointerleave = hold(false)
  plot.addEventListener('focusin', hold(true))
  plot.addEventListener('focusout', hold(false))

  const begin = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    begin.disconnect()
    started = true
    setTimeout(replay, 3000)
    wake()
  }, { threshold: 0.5 })
  next.onclick = () => {
    nth++
    showExample()
  }
  container.onkeydown = (event) => {
    if (event.key === 'Escape' && picked) pick(picked)
  }

  build()
  update()
  container.style.minHeight = ''
  let width = plot.clientWidth
  new ResizeObserver(() => {
    if (plot.clientWidth === width) return
    width = plot.clientWidth
    build()
    update()
  }).observe(plot)
  if (!still) begin.observe(plot)
  new IntersectionObserver(([entry]) => {
    shown = entry.isIntersecting
    wake()
  }).observe(plot)
  document.addEventListener('visibilitychange', wake)
}
