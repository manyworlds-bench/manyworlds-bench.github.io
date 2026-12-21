import { $, escapeText } from './ui.js'
import { mountExplorer, dimensions } from './models.js'
import { modelExamples, mountPreview } from './model-preview.js'
import { withTip } from './metrics.js'

function choice(label, alternatives) {
  return `<div class="result-switch" role="group" aria-label="${label}">
    ${alternatives.map(text => `<button type="button">${text}</button>`).join('')}
  </div>`
}

function finding(title, controls, chart) {
  return `<div class="finding">
    <h3>${title}</h3>
    <div class="finding-control">${controls}</div>
    <div class="finding-chart" aria-live="polite" aria-atomic="true">${chart}</div>
    <p></p>
  </div>`
}

function toggle(root, paint) {
  const buttons = [...root.querySelectorAll('button')]
  function select(index) {
    buttons.forEach((btn, i) => btn.setAttribute('aria-pressed', i === index))
    paint(index)
  }
  buttons.forEach((btn, i) => btn.onclick = () => select(i))
  select(0)
}

// Fill the last dot proportionally. Each entire grid represents 100% of ratings.
function dots(label, color) {
  return `<div class="dot-count ${color}">
    <div class="dot-field" aria-hidden="true">${'<i></i>'.repeat(100)}</div>
    <strong></strong><span>${label}</span>
  </div>`
}

function fillDots(group, value) {
  group.querySelectorAll('i').forEach((dot, i) => {
    dot.style.setProperty('--fill', Math.max(0, Math.min(1, value - i)) * 100 + '%')
  })
  group.querySelector('strong').textContent = value.toFixed(1) + '%'
}

function dial(label, color) {
  return `<div class="result-dial ${color}">
    <div><svg aria-hidden="true" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="44" pathLength="100"></circle>
      <circle cx="50" cy="50" r="44" pathLength="100"></circle>
    </svg><strong></strong></div>
    <span>${label}</span>
  </div>`
}

function renderFindings(root, { miss, openMean }) {
  root.innerHTML = [
    finding('Missing the action', '',
      dots('API generators', 'rust') + dots('Real endings', 'teal')),
    finding('Adding one frame', choice('Generator input', ['Text only', 'Text + frame']),
      `<div class="frame-bars">${dimensions.map(name =>
        `<div><span>${withTip(name)}</span><i aria-hidden="true"></i><b></b></div>`
      ).join('')}<span>Mean score out of 5</span></div>`),
  ].join('')
  const [events, frame] = root.children

  const groups = events.querySelectorAll('.dot-count')
  fillDots(groups[0], miss.all)
  fillDots(groups[1], miss.real)
  events.querySelector('p').textContent =
    'Description match scores of 1 or 2 out of 5 were almost twice as common for API videos as for the real endings.'

  toggle(frame, withFrame => {
    const scores = withFrame ? openMean.frame : openMean.text
    frame.querySelectorAll('.frame-bars div').forEach((row, i) => {
      row.querySelector('b').textContent = scores[i].toFixed(2)
      row.querySelector('i').style.setProperty('--fill', scores[i] * 20 + '%')
    })
    frame.querySelector('p').textContent = withFrame
      ? 'Across six open models, one frame raised Cultural fit by 0.85 points and Description match by 0.46. Continuity and Physical behavior both fell slightly.'
      : 'Across six open models, the scene fit the culture better than the action matched the description.'
  })

}

// Physics: the generators' scores, how many physics errors the judges find, and what their hidden states find.
function renderPhysics(root, { generators, judges, physics, probes }) {
  // Gemini leads the list and shows first. The others keep their order, from most errors found to fewest.
  const lead = judges.find(judge => judge.id === 'gemini-3-8-flash')
  const raters = [lead, ...judges.filter(judge => judge.physics && judge !== lead)]
  const choices = raters.map(j => `<option value="${j.id}">${escapeText(j.name)}</option>`).join('')
  const bar = (label, score, color) => `<div class="${color}"><span>${label}</span><i aria-hidden="true" style="--fill:${score * 20}%"></i><b>${score.toFixed(2)}</b></div>`
  // The axis of the probe chart runs from chance, 0.5, to 0.8.
  const at = (auroc) => (auroc - 0.5) / 0.3 * 100 + '%'
  const ranked = [...probes.judges].sort((p, q) => q.probe - p.probe)
  root.innerHTML = [
    finding('Breaking physics', '', `<div class="frame-bars">
      ${bar('Real endings', physics.real, 'teal')}${bar('Paid API', physics.api, 'rust')}${bar('Open weights', physics.open, 'rust')}
      <span>Physical behavior, mean out of 5 · generators from text only</span></div>`),
    finding('Catching errors', `<select aria-label="Pick a model to compare with a native rater">${choices}</select>`,
      dial(escapeText(lead.name), 'rust') + dial('Human rater', 'teal')),
    finding('Reading hidden states', '', `<div class="probe-chart" role="img" aria-label="${ranked.map(j =>
      `${j.name}: written score ${j.written.toFixed(2)}, probe ${j.probe.toFixed(2)}`).join('. ')}">
      ${ranked.map(j => `<div><span>${escapeText(j.name)}</span><div class="track" style="--gemini:${at(probes.gemini)}">
        <i class="gain" style="--from:${at(j.written)};--to:${at(j.probe)}"></i></div></div>`).join('')}
      <span>AUROC from chance (0.5) to 0.8 · dashed: Gemini's written score</span></div>`),
  ].join('')
  const [scores, errors, states] = root.children

  const best = generators.filter(g => g.group !== 'separate').reduce((p, q) => q.text[3] > p.text[3] ? q : p)
  scores.querySelector('p').textContent =
    `No generator reaches the real endings, with or without a real first frame. The best, ${best.name}, scores ${best.text[3].toFixed(2)} from text only.`
  const beat = probes.judges.filter(j => j.probe > probes.gemini).length
  states.querySelector('p').textContent =
    `A linear probe on each open judge's hidden states (filled) finds the videos with physics problems better than the judge's own score (hollow). ${beat === probes.judges.length ? 'All ' + beat : beat + ' of ' + probes.judges.length} beat Gemini's written score.`

  const select = errors.querySelector('select')
  function updateJudge() {
    const judge = raters.find(j => j.id === select.value)
    errors.querySelectorAll('.result-dial').forEach((dial, i) => {
      const score = judge.physics[i]
      dial.querySelector('strong').textContent = score + '%'
      dial.querySelector('circle + circle').style.strokeDasharray = score + ' 100'
    })
    errors.querySelector('.result-dial span').textContent = judge.name
    errors.querySelector('p').textContent =
      `At the same false positive rate, the native rater caught more physics errors than ${judge.name}.`
  }
  select.onchange = updateJudge
  updateJudge()
}

export async function mountResults() {
  const response = await fetch('results.json', { cache: 'no-cache' })
  if (!response.ok) throw new Error('Results data could not load')
  const results = await response.json()
  const followLink = await mountExplorer($('#explorer'), results)
  renderFindings($('#findings'), results)
  renderPhysics($('#physicsFindings'), results)
  // One generated clip with a clear physics error. Only its Physical behavior score shows.
  const clip = (await modelExamples()).find(c => c.id === 'nigerian-zanku')
  if (clip) {
    mountPreview($('#physicsExample'), [clip])
    $('#physicsExample .clip-rating').textContent =
      `Physical behavior ${clip.physical.toFixed(2)}/5 from ${clip.n} raters`
  }
  return followLink
}
