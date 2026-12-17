import { destinations } from './authors.js'
import { $, modal, science } from './ui.js'
import { drawCoverage } from './coverage.js'
import { showMarks } from './partners.js'
import { loadRecordings, showPaperLink } from './release.js'
import { reviewStories } from './media.js'

showPaperLink()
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
showMarks($('#logoGrid'), (institution) => {
  const people = data.authors.filter((author) =>
    author.affiliations.some((id) => data.affiliations[id].split(', ').includes(institution)),
  )
  modal(
    `<h2 id="dialogTitle">${institution}</h2>
     <div class="names">${people.map((person) => `<span>${linkedName(person.name)}</span>`).join('')}</div>`,
    'institutionModal',
  )
})
const names = data.authors
  .map(
    (a) =>
      `<span class="${a.core ? 'core' : ''}">${linkedName(a.name)}<sup>${a.affiliations.join(',')}${a.core ? '<img class="coreMark" src="manyworlds.svg" alt="Core author">' : ''}</sup></span>`,
  )
  .join(' ')
$('#authors').innerHTML = names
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
const generator = $('#generatorExample')
const judge = $('#judgeExample')
const lead = $('#dataHeading + p')
const judgeHeading = $('#judge h2')
const initial = {
  lead: lead.textContent,
  judge: judgeHeading.textContent,
}
const chapters = Promise.all([import('./pipeline.js'), import('./examples.js')])
async function renderStories(recordings) {
  const [{ mountPipeline }, { mountExamples }] = await chapters
  lead.textContent = recordings
    ? 'People from each culture choose events, find footage and describe the action in their own language. Follow a projection across the sails of the Sydney Opera House.'
    : initial.lead
  judgeHeading.textContent = recordings ? 'What do local raters notice?' : initial.judge
  mountPipeline(pipeline, recordings?.data)
  mountExamples(generator, judge, recordings)
}
const recordings = Promise.resolve(reviewStories)
  .then((review) => loadRecordings(review, () => renderStories()))
const [followModelLink] = await Promise.all([
  import('./benchmark.js').then(async ({ mountResults }) =>
    mountResults(reviewStories ? null : await recordings),
  ).catch((error) => {
    console.error('Benchmark results unavailable', error)
    $('#findings').textContent = 'The results could not load. Refresh the page to try again.'
    $('#models').hidden = true
  }),
  import('./drift.js').then(({ mountDrift }) => mountDrift($('#driftExplorer'))),
  recordings.then(renderStories),
])

// Align deep links after the players and fonts have dimensions.
if (initialHash && initialHash === location.hash) {
  await document.fonts.ready
  if (initialHash.startsWith('#models/')) followModelLink?.()
  else document.getElementById(initialHash.slice(1))?.scrollIntoView()
}
updateNav()
