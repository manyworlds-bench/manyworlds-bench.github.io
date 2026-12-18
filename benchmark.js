import { $, escapeText } from './ui.js'
import { mountExplorer, dimensions } from './models.js'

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

// Results keeps the missed-action card. The frame and judge cards sit in chapters 02 and 03.
function renderFindings(roots, { miss, openMean, judges }) {
  const raters = judges.filter(judge => judge.physics)
  const choices = raters.map(j => `<option value="${j.id}">${escapeText(j.name)}</option>`).join('')
  const cards = [
    finding('Missing the action', '',
      dots('API generators', 'rust') + dots('Real endings', 'teal')),
    finding('Adding one frame', choice('Generator input', ['Text only', 'Text + frame']),
      `<div class="frame-bars">${dimensions.map(name =>
        `<div><span>${name}</span><i aria-hidden="true"></i><b></b></div>`
      ).join('')}<span>Mean score out of 5</span></div>`),
    finding('Catching errors', `<select aria-label="Compare an AI judge with a human rater">${choices}</select>`,
      dial('AI judge', 'rust') + dial('Human rater', 'teal')),
  ]
  roots.forEach((root, i) => (root.innerHTML = cards[i]))
  const [events, frame, errors] = roots.map(root => root.firstElementChild)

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
      ? 'Across six open models, one frame raised cultural fit by 0.85 points and description match by 0.46. Continuity and physical plausibility both fell slightly.'
      : 'Across six open models, the scene fit the culture better than the action matched the prompt.'
  })

  const select = errors.querySelector('select')
  function updateJudge() {
    const judge = raters.find(j => j.id === select.value)
    errors.querySelectorAll('.result-dial').forEach((dial, i) => {
      const score = judge.physics[i]
      dial.querySelector('strong').textContent = score + '%'
      dial.querySelector('circle + circle').style.strokeDasharray = score + ' 100'
    })
    errors.querySelector('p').textContent =
      'The human rater caught more physical errors. We set the AI judge to accept the same share of physically plausible videos as the human rater.'
  }
  select.onchange = updateJudge
  updateJudge()
}

export async function mountResults() {
  const response = await fetch('results.json')
  if (!response.ok) throw new Error('Results data could not load')
  const results = await response.json()
  const followLink = await mountExplorer($('#explorer'), results)
  renderFindings([$('#findings'), $('#frameFinding'), $('#judgeFinding')], results)
  return followLink
}
