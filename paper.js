import { authorList } from './authors.js'
import { $, modal, science } from './ui.js'
import { drawCoverage } from './coverage.js'
import { loadRecordings, showPaperLink, showResourceLinks } from './release.js'
import { reviewStories } from './media.js'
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
let activeAnchor = anchors[0]
function updateNav() {
  const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 3
  const current = end
    ? anchors.length - 1
    : sections.findLastIndex((s) => s.getBoundingClientRect().top < innerHeight * 0.3)
  const next = anchors[current]
  if (next === activeAnchor) return
  activeAnchor?.removeAttribute('aria-current')
  next?.setAttribute('aria-current', 'location')
  activeAnchor = next
}
addEventListener('scroll', updateNav, { passive: true })
addEventListener('resize', updateNav)

const data = await science
$('#fullTitle').setAttribute('aria-label', data.title)
const { names, inline } = authorList(data.authors)
// Published pages include the names in the first paint, before science.json arrives.
if (!$('#authors').childElementCount) $('#authors').innerHTML = inline
$('#authors .more button').onclick = () => {
  $('#authors').classList.add('all')
  $('#authors .more').remove()
}
// The last chart has hundreds of SVG nodes. Reserve its space and build it
// as the reader approaches. Direct links to the footer need its final height.
let driftReady, approach
function loadDrift() {
  approach?.disconnect()
  driftReady ??= import('./drift.js').then(({ mountDrift }) => mountDrift($('#driftExplorer'))).catch((error) => {
    console.error('Drift map unavailable', error)
    $('#driftExplorer').textContent = 'The map could not load. Refresh the page to try again.'
  })
  return driftReady
}

// Links within the page glide to their section and leave the address as it is, without a #section.
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="#"]')
  if (!link || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const target = document.getElementById(link.hash.slice(1))
  if (!target) return
  e.preventDefault()
  // Start loading the adjacent chart without delaying a jump to the citation.
  if (target.id === 'drift') loadDrift()
  const behavior = matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'
  if (target.id === 'top') scrollTo({ top: 0, behavior })
  else target.scrollIntoView({ behavior })
  // Keyboard users continue from the section, as they would after a normal jump.
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
  target.focus({ preventScroll: true })
  if (target.id === 'cite') {
    // The final legend can change the position of the footer. Only realign
    // if this jump still owns focus and no one scrolled away while it loaded.
    const initialY = scrollY
    loadDrift().then(() => {
      if (document.activeElement !== target || scrollY < initialY - 1) return
      if ($('#copy').getBoundingClientRect().bottom > innerHeight) target.scrollIntoView({ behavior })
    })
  }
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
const recordings = Promise.resolve(reviewStories)
  .then((review) => loadRecordings(review, () => renderStories()))
approach = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting)) loadDrift()
}, { rootMargin: '850px 0px' })
if (!driftReady) approach.observe($('#drift'))

const [followModelLink] = await Promise.all([
  import('./benchmark.js').then(({ mountResults }) => mountResults()).catch((error) => {
    console.error('Benchmark results unavailable', error)
    $('#findings').textContent = 'The results could not load. Refresh the page to try again.'
    $('#models').hidden = true
  }),
  initialHash === '#drift' || initialHash === '#cite' ? loadDrift() : undefined,
  recordings.then(renderStories),
])

// Align deep links after the players and fonts have dimensions.
if (initialHash && initialHash === location.hash) {
  await document.fonts.ready
  if (initialHash.startsWith('#models/')) followModelLink?.()
  else document.getElementById(initialHash.slice(1))?.scrollIntoView()
}
updateNav()
