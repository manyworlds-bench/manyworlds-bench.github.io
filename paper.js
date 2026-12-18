import { destinations } from './authors.js'
import { $, modal, science } from './ui.js'
import { drawCoverage } from './coverage.js'
import { loadRecordings, showPaperLink, showResourceLinks } from './release.js'
import { globeReady, reviewStories } from './media.js'
import { mountFilms } from './film.js'

showPaperLink()
showResourceLinks()
mountFilms()
const menu = $('#hamburger')
function setMenu(open) {
  menu.setAttribute('aria-expanded', open)
  $('#nav').classList.toggle('open', open)
}
document.addEventListener('focusin', (event) => {
  if (!event.target.closest('#nav, #hamburger')) setMenu(false)
})
menu.onclick = (event) => {
  const open = !$('#nav').classList.contains('open')
  setMenu(open)
  if (open && event.detail === 0) $('#nav a').focus()
}
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) setMenu(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('#nav').classList.contains('open')) {
    setMenu(false)
    menu.focus()
  }
})
const anchors = [...document.querySelectorAll('nav a, .citeLink')]
const sections = anchors.map((a) => $(a.hash))
function updateNav() {
  const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 3
  const current = end
    ? anchors.length - 1
    : sections.findLastIndex((s) => s.getBoundingClientRect().top < innerHeight * 0.3)
  anchors.forEach((a, i) => {
    if (i === current) a.setAttribute('aria-current', 'location')
    else a.removeAttribute('aria-current')
  })
}
addEventListener('scroll', updateNav, { passive: true })
addEventListener('resize', updateNav)

const data = await science
$('#fullTitle').setAttribute('aria-label', data.title)
function linkedName(name) {
  const destination = destinations[name]
  if (!destination) return name
  const [url, label = 'Homepage'] = destination
  return `<a href="${url}" title="${label}" aria-label="${name} · ${label}" target="_blank" rel="noopener noreferrer">${name}</a>`
}
const spans = data.authors.map(
  (a) =>
    `<span class="${a.core ? 'core' : ''}">${linkedName(a.name)}<sup>${a.affiliations.join(',')}${a.core ? '<img class="coreMark" src="manyworlds.svg" alt="Core author">' : ''}</sup></span>`,
)
const names = spans.join(' ')
// Phones list only the core authors until the reader asks for the rest. The button sits where the rest begin.
const firstOther = data.authors.findIndex((a) => !a.core)
spans.splice(
  firstOther,
  0,
  `<span class="more"><button class="under">+${data.authors.filter((a) => !a.core).length} other authors</button></span>`,
)
$('#authors').innerHTML = spans.join(' ')
$('#authors .more button').onclick = () => {
  $('#authors').classList.add('all')
  $('#authors .more').remove()
}
// Links within the page glide to their section and leave the address as it is, without a #section.
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="#"]')
  if (!link || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const target = document.getElementById(link.hash.slice(1))
  if (!target) return
  e.preventDefault()
  const behavior = matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'
  if (target.id === 'top') scrollTo({ top: 0, behavior })
  else target.scrollIntoView({ behavior })
  // Keyboard users continue from the section, as they would after a normal jump.
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
  target.focus({ preventScroll: true })
  if (location.hash) history.pushState(null, '', location.pathname + location.search)
})
$('#affiliations').onclick = () =>
  modal(
    `<h2 id="dialogTitle">Authors &amp; affiliations</h2><div class="names">${names}</div><ol>${Object.values(
      data.affiliations,
    )
      .map((n) => '<li>' + n + '</li>')
      .join('')}</ol>`,
    'authorModal',
  )
$('#bibtex').textContent = data.bibtex
let feedback
$('#copy').onclick = async () => {
  const label = $('#copy span')
  try {
    await navigator.clipboard.writeText(data.bibtex)
    label.textContent = 'Copied'
  } catch {
    const selection = getSelection()
    selection.selectAllChildren($('#bibtex'))
    label.textContent = document.execCommand('copy') ? 'Copied' : 'Select and copy'
  }
  clearTimeout(feedback)
  feedback = setTimeout(() => (label.textContent = 'Copy BibTeX'), 2500)
}

drawCoverage($('#coverage'), data)
updateNav()

// The tour, the collection and the drift chart work independently of the recordings.
const initialHash = location.hash
const pipeline = $('#pipeline')
const chapters = import('./pipeline.js')
async function renderStories(recordings) {
  const { mountPipeline } = await chapters
  mountPipeline(pipeline, recordings?.data)
}
const recordings = globeReady.then(() => reviewStories)
  .then((review) => loadRecordings(review, () => renderStories()))
const [followModelLink] = await Promise.all([
  import('./benchmark.js').then(({ mountResults }) => mountResults()).catch((error) => {
    console.error('Benchmark results unavailable', error)
    $('#findings').textContent = 'The results could not load. Refresh the page to try again.'
    $('#models').hidden = true
  }),
  import('./drift.js').then(({ mountDrift }) => mountDrift($('#driftExplorer'))).catch((error) => {
    console.error('Drift map unavailable', error)
    $('#driftExplorer').textContent = 'The map could not load. Refresh the page to try again.'
  }),
  recordings.then(renderStories),
])

// Align deep links after the players and fonts have dimensions.
if (initialHash && initialHash === location.hash) {
  await document.fonts.ready
  if (initialHash.startsWith('#models/')) followModelLink?.()
  else document.getElementById(initialHash.slice(1))?.scrollIntoView()
}
updateNav()
