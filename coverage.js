import { categoryNames, collections } from './coverage-data.js'
import { escapeText as esc, fmt } from './ui.js'

// Each short label has the full category name on its control.
const labels = [
  'Rituals & festivals',
  'Performing arts',
  'Food',
  'Sports & games',
  'Nature & farming',
  'Social & home life',
  'Transport',
  'Crafts',
]
// The Gulf collection spans several countries, so give it a globe.
const flags = {
  Peruvian: '🇵🇪',
  Surinamese: '🇸🇷',
  French: '🇫🇷',
  British: '🇬🇧',
  American: '🇺🇸',
  Nigerian: '🇳🇬',
  Rwandan: '🇷🇼',
  Cameroonian: '🇨🇲',
  Ethiopian: '🇪🇹',
  Egyptian: '🇪🇬',
  Turkish: '🇹🇷',
  Gulf: '🌍',
  Uzbek: '🇺🇿',
  Indian: '🇮🇳',
  Kazakh: '🇰🇿',
  Indonesian: '🇮🇩',
  Chinese: '🇨🇳',
  Thai: '🇹🇭',
  Filipino: '🇵🇭',
  Japanese: '🇯🇵',
  Australian: '🇦🇺',
}
// A lantern, music notes, a bowl, a ball, a sprout, a home, a bus and thread.
const icons = [
  'M9 4V2h6v2M5 7l4-3h6l4 3M5 7h14v8l-4 3H9l-4-3zM5 15h14m-9-8v8m4-8v8m-2 3v4',
  'M9 17V6l11-3v12M9 10l11-3M9 17a3.5 3 0 1 1-7 0a3.5 3 0 1 1 7 0M20 15a3.5 3 0 1 1-7 0a3.5 3 0 1 1 7 0',
  'M2 11h20q-1 7-8 8v2h-4v-2q-7-1-8-8ZM7 7c-2-2 2-2 0-4m5 4c-2-2 2-2 0-4m5 4c-2-2 2-2 0-4',
  'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0ZM12 2v20M2 12h20M5 5q8 7 0 14M19 5q-8 7 0 14',
  'M12 21v-8Q12 3 22 3q0 10-10 10ZM12 17Q2 17 2 7q10 0 10 10ZM5 21h14',
  'M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9',
  'M5 18V6q0-3 3-3h8q3 0 3 3v12H5ZM5 6h14M5 12h14M8 15h1m6 0h1M7 18v3m10-3v3M2 8v3m20-3v3',
  'M6 5h12v14H6zM4 2h16v3H4zM4 19h16v3H4zM6 10l12-4M6 14l12-4M6 18l12-4M18 16q4 0 4 5',
]
const share = (n, total) => ((100 * n) / total).toFixed(1) + '%'
const count = (n) => fmt(n) + (n === 1 ? ' clip' : ' clips')

// One tab stop per group. Arrow keys also reach small, adjacent map markers.
function navigate(group) {
  const buttons = [...group.querySelectorAll('button')]
  function current(button) {
    for (const b of buttons) b.tabIndex = b === button ? 0 : -1
  }
  current(buttons[0])
  group.addEventListener('focusin', (e) => current(e.target))
  group.addEventListener('keydown', (e) => {
    const index = buttons.indexOf(e.target)
    const next = {
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      Home: 0,
      End: buttons.length - 1,
    }[e.key]
    if (next == null || index < 0) return
    e.preventDefault()
    buttons[(next + buttons.length) % buttons.length].focus()
  })
}

export function drawCoverage(container, data) {
  const cultures = data.cultures.map((c) => ({ ...c, ...collections[c.name] }))
  const categories = categoryNames.map((name) => data.categories.find((c) => c.name === name))
  const total = cultures.reduce((sum, c) => sum + c.clips, 0)
  const regions = [...new Set(cultures.map((c) => c.region))]
  const region = (c) => 'cv-region-' + regions.indexOf(c.region)
  const options = (names) => names.map((n, i) => `<option value="${i}">${esc(n)}</option>`).join('')

  container.classList.add('mw-coverage')
  container.innerHTML = `
    <figure>
      <div class="cv-toolbar">
        <div class="cv-selects">
          <select aria-label="Filter by culture" data-cultures>
            <option value="">All cultures</option>
            ${options(cultures.map((c) => c.name))}
          </select>
          <select aria-label="Filter by event category" data-categories>
            <option value="">All categories</option>
            ${options(labels)}
          </select>
        </div>
        <output aria-live="polite" aria-atomic="true"></output>
        <button type="button" class="under" data-clear disabled>Clear selection</button>
      </div>
      <div class="cv-grid">
        <div class="cv-geo">
          <h4>Collection locations</h4>
          <p class="cv-guide"></p>
          <div class="cv-map" role="toolbar" aria-label="Select a collection on the map using arrow keys">
            <img src="coverage-map.svg" width="1440" height="625" alt="" loading="lazy">
            ${cultures
              .map((c) => {
                const [x, y, diameter] = c.marker
                return `<button type="button" class="cv-dot ${region(c)}" data-marker="${esc(c.name)}"
                style="left:${x}%;top:${y}%;width:${diameter}%"></button>`
              })
              .join('')}
            <span class="cv-tip" aria-hidden="true" hidden></span>
          </div>
          <ul class="cv-regions" aria-label="Map regions">
            ${regions.map((r, i) => `<li class="cv-region-${i}">${esc(r.replace(' and ', ' & '))}</li>`).join('')}
          </ul>
        </div>
        <div class="cv-categories">
          <h4>Events by category</h4>
          <p class="cv-guide"></p>
          <div class="cv-key" role="toolbar" aria-orientation="vertical" aria-label="Select an event category using arrow keys">
            ${categories
              .map(
                (c, i) => `
              <button type="button" data-category="${esc(c.name)}" class="cv-cat cv-color-${i}">
                <span class="cv-event">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"
                    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[i]}"/></svg>
                  ${esc(labels[i])}
                </span>
                <span class="cv-track"><span></span></span>
                <span class="cv-value"></span><span class="cv-pct"></span>
              </button>`,
              )
              .join('')}
          </div>
        </div>
      </div>
      <div class="cv-collections">
        <h4>Inside each collection</h4>
        <p class="cv-guide"></p>
        <div class="cv-list" role="toolbar" aria-orientation="vertical" aria-label="Select a culture using arrow keys">
          ${cultures
            .map(
              (c) => `
            <button type="button" data-row="${esc(c.name)}" class="cv-row ${region(c)}">
              <span class="cv-label"><span class="cv-flag" aria-hidden="true">${flags[c.name]}</span>${esc(c.name)}</span>
              <span class="cv-mix">${c.mix
                .map(
                  (n, j) =>
                    `<span class="cv-color-${j}" style="width:${(100 * n) / c.clips}%" title="${esc(labels[j])} · ${count(n)} (${share(n, c.clips)})"></span>`,
                )
                .join('')}</span>
              <span class="cv-value"></span>
            </button>`,
            )
            .join('')}
        </div>
      </div>
      <figcaption>
        Counts cover the full release. The evaluation used 20 cultures and excluded the Surinamese collection.
      </figcaption>
    </figure>`

  const get = (s) => container.querySelector(s)
  const all = (s) => Array.from(container.querySelectorAll(s))
  const map = get('.cv-map')
  const tip = get('.cv-tip')
  const markers = all('[data-marker]')
  const rows = all('[data-row]')
  const keys = all('[data-category]')
  const cultureSelect = get('[data-cultures]')
  const categorySelect = get('[data-categories]')
  const clear = get('[data-clear]')
  const summary = get('output')
  let culture = null,
    category = null

  function readout(c) {
    if (category === null) return c.name + ' · ' + count(c.clips)
    const n = c.mix[category]
    return c.name + ' · ' + fmt(n) + ' of ' + count(c.clips) + ' (' + share(n, c.clips) + ')'
  }

  function render() {
    const item = cultures[culture]
    const filter = categories[category]
    cultureSelect.value = culture ?? ''
    categorySelect.value = category ?? ''
    clear.disabled = !item && !filter
    summary.textContent =
      item && filter
        ? fmt(item.mix[category]) +
          ' of ' +
          count(item.clips) +
          ' (' +
          share(item.mix[category], item.clips) +
          ')'
        : item
          ? count(item.clips) + ' · ' + fmt(item.terms) + ' events'
          : filter
            ? count(filter.clips) + ' (' + share(filter.clips, total) + ')'
            : count(total) + ' · ' + cultures.length + ' cultures'

    get('.cv-geo .cv-guide').textContent = filter
      ? 'Inner circles show matches. Outlines show totals.'
      : 'Circle size shows clip count. Color shows region.'
    get('.cv-categories .cv-guide').textContent = item
      ? 'Share of ' + count(item.clips) + ' in the ' + item.name + ' collection.'
      : 'Share of all ' + count(total) + '.'
    get('.cv-collections .cv-guide').textContent = filter
      ? 'Share and count of clips in ' + labels[category].toLowerCase() + ' by culture.'
      : 'Category mix and total clips by culture.'

    const counts = item ? item.mix : categories.map((c) => c.clips)
    const max = Math.max(...counts)
    keys.forEach((key, i) => {
      const n = counts[i]
      const pct = share(n, item?.clips ?? total)
      key.setAttribute('aria-pressed', i === category)
      key.title = categories[i].name
      key.setAttribute('aria-label', categories[i].name + ', ' + count(n) + ', ' + pct)
      key.querySelector('.cv-track span').style.width = (100 * n) / max + '%'
      key.querySelector('.cv-value').textContent = fmt(n)
      key.querySelector('.cv-pct').textContent = pct
    })
    container.classList.toggle('cv-filtered', !!filter)
    rows.forEach((row, i) => {
      const c = cultures[i]
      row.setAttribute('aria-pressed', i === culture)
      markers[i].setAttribute('aria-pressed', i === culture)
      // Area, not diameter, is proportional to the number of matching clips.
      const diameter = filter ? Math.sqrt(c.mix[category] / c.clips) * 100 : 100
      markers[i].style.setProperty('--cv-share', diameter + '%')
      row.setAttribute('aria-label', readout(c) + ' · ' + (filter?.name ?? c.region))
      markers[i].setAttribute('aria-label', row.getAttribute('aria-label'))
      row.querySelector('.cv-value').textContent = fmt(filter ? c.mix[category] : c.clips)
      Array.from(row.querySelector('.cv-mix').children).forEach((bar, j) => {
        bar.hidden = !!filter && j !== category
      })
    })
  }

  function highlight(i, showTip) {
    rows.forEach((row, index) => {
      row.classList.toggle('cv-hover', i === index)
      markers[index].classList.toggle('cv-hover', i === index)
    })
    tip.hidden = !showTip
    if (showTip) {
      const item = cultures[i]
      tip.textContent = readout(item)
      const [x, y] = item.marker
      const mid = tip.offsetWidth / 2
      tip.style.left =
        Math.max(mid, Math.min(map.clientWidth - mid, (map.clientWidth * x) / 100)) + 'px'
      tip.style.top = y + '%'
      tip.classList.toggle('cv-below', y < 28)
    }
  }

  function select(i) {
    culture = culture === i ? null : i
    render()
  }
  for (const group of all('[role=toolbar]')) navigate(group)
  for (const group of [markers, rows]) {
    group.forEach((button, i) => {
      const enter = () => highlight(i, group === markers)
      const leave = () => highlight(-1, false)
      button.onpointerenter = (e) => {
        if (e.pointerType === 'mouse') enter()
      }
      button.onpointerleave = leave
      button.onfocus = () => {
        if (button.matches(':focus-visible')) enter()
      }
      button.onblur = leave
      button.onclick = () => select(i)
    })
  }
  // Nearest-center testing extends the tap area of the small circles.
  map.onclick = (e) => {
    if (e.target.closest('button')) return
    const rect = map.getBoundingClientRect()
    const distances = cultures.map(({ marker: [x, y] }) =>
      Math.hypot(
        e.clientX - rect.left - (rect.width * x) / 100,
        e.clientY - rect.top - (rect.height * y) / 100,
      ),
    )
    const min = Math.min(...distances)
    if (min <= 14) select(distances.indexOf(min))
  }
  keys.forEach((key, i) => {
    key.onclick = () => {
      category = category === i ? null : i
      render()
    }
  })
  cultureSelect.onchange = () => {
    culture = cultureSelect.value === '' ? null : Number(cultureSelect.value)
    render()
  }
  categorySelect.onchange = () => {
    category = categorySelect.value === '' ? null : Number(categorySelect.value)
    render()
  }
  clear.onclick = () => {
    const moveFocus = clear.matches(':focus-visible')
    category = culture = null
    render()
    if (moveFocus) cultureSelect.focus()
  }
  render()
}
