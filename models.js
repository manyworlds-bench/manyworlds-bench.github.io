import { modelLogos, modelMakers } from './model-logos/index.js'
import { modelExamples, mountPreview } from './model-preview.js'
import { escapeText } from './ui.js'

export const dimensions = ['Cultural fit', 'Description match', 'Continuity', 'Physical plausibility']
const filters = { all: 'All', open: 'Open weights', api: 'API' }
const videoIcon = `<svg aria-hidden="true" class="model-camera" viewBox="0 0 20 18">
  <rect x="1.5" y="3.5" width="11" height="11" rx="2.5"/><path d="M12.5 7l6-3v10l-6-3z"/></svg>`

function mark(name) {
  const path = modelLogos[name]
  return `<span class="model-mark" aria-hidden="true">${path
    ? `<img src="${escapeText(path)}" alt="" loading="lazy">`
    : escapeText(name.slice(0, 2))}</span>`
}

function scoreCell(value, max) {
  return `<span class="model-score" style="--fill:${value * 100 / max}%">
    ${max === 5 ? value.toFixed(2) : value + '%'}
  </span>`
}

function metric(label, a, b, max) {
  return `<div class="model-metric"><span>${label}</span>${scoreCell(a, max)}${scoreCell(b, max)}</div>`
}

function breakdown(model) {
  const judge = !model.text
  if (judge && !model.physics)
    return `<p>DeeptraceReward looks for signs that a video was generated. It did not score physical
      errors, so there is no human detection rate to compare here.</p>`
  const rows = judge
    ? [metric('Physical errors', ...model.physics, 100),
        ...(model.continuity ? [metric('Continuity errors', ...model.continuity, 100)] : [])]
    : dimensions.map((d, i) => metric(d, model.text[i], model.frame[i], 5))
  const header = judge
    ? '<span>Flawed clips caught</span><span>AI judge</span><span>Human</span>'
    : '<span>Mean out of 5</span><span>Text only</span><span>Text + frame</span>'
  const extra = judge ? `<details>
      <summary>Compare with three raters</summary>
      <p>This smaller set includes videos with at least five ratings. The human comparison
      uses the mean of three raters on each video.</p>
      <div class="model-metric metric-head"><span>Flawed clips caught</span><span>AI judge</span><span>3 raters</span></div>
      ${metric('Physical errors', ...model.physicsThree, 100)}
      ${model.continuityThree ? metric('Continuity errors', ...model.continuityThree, 100) : ''}
    </details>` : ''
  return `<div class="model-metric metric-head">${header}</div>${rows.join('')}${extra}`
}

function modelRow(model, hasVideo, judge) {
  const head = judge ? model.physics : [model.text[4], model.frame[4]]
  const label = judge ? ['AI judge', 'human rater'] : ['text only', 'text plus frame']
  const amounts = head?.map(n => judge ? n + '%' : n.toFixed(2) + ' out of 5')
  const summary = head ? amounts.map((n, i) => label[i] + ' ' + n).join(', ') : 'Generation detector'
  return `<button type="button" class="model-row" data-model="${model.id}" aria-controls="modelDetail"
      aria-label="${escapeText(model.name + ', ' + summary + (hasVideo ? ', video available' : ''))}">
      <span class="model-name">${mark(model.name)}<span>${escapeText(model.name)}</span>
      ${hasVideo ? videoIcon : ''}</span>
      ${head ? head.map(n => scoreCell(n, judge ? 100 : 5)).join('') : '<span class="detector">Detector</span>'}
      <span aria-hidden="true" class="model-chevron"></span>
    </button>`
}

export async function mountExplorer(root, { generators, judges }, publicRecordings) {
  const clips = await modelExamples(publicRecordings)
  const narrow = matchMedia('(max-width: 800px)')
  const clipsFor = model => clips.filter(c => c.model === model.name)
  const detail = document.createElement('div')
  detail.id = 'modelDetail'
  detail.setAttribute('role', 'region')
  let category = 'all'
  let current
  let stopPreview
  let rows

  root.innerHTML = `
    <div class="model-tools">
      <div class="model-types" role="group" aria-label="Model type">
        <button type="button" data-kind="all">Generators <span>${generators.length}</span></button>
        <button type="button" data-kind="judges">AI judges <span>${judges.length}</span></button>
      </div>
      <div class="result-switch" role="group" aria-label="Filter generators">
        ${Object.entries(filters).map(([id, name]) => `<button type="button" data-filter="${id}">${name}</button>`).join('')}
      </div>
    </div>
    <p class="model-intro"></p>
    <div class="model-layout">
      <div class="model-list"></div>
    </div>`
  const list = root.querySelector('.model-list')
  const layout = root.querySelector('.model-layout')
  const types = root.querySelectorAll('[data-kind]')
  const filter = root.querySelector('.result-switch')
  const options = filter.querySelectorAll('button')

  function placePanel() {
    const button = rows.find(row => row.dataset.model === current?.id)
    for (const row of rows) {
      row.removeAttribute(narrow.matches ? 'aria-pressed' : 'aria-expanded')
      row.setAttribute(narrow.matches ? 'aria-expanded' : 'aria-pressed', row === button)
    }
    detail.hidden = !current
    const parent = narrow.matches && button ? list : layout
    const next = parent === list ? button.nextSibling : null
    if (next === detail || (parent === layout && detail.parentNode === layout)) return
    // Keep the clip, playhead and disclosure state across breakpoint changes.
    if (detail.isConnected && parent.moveBefore) parent.moveBefore(detail, next)
    else parent.insertBefore(detail, next)
  }

  function display(model) {
    stopPreview?.()
    stopPreview = null
    current = model
    placePanel()
    if (!model) {
      detail.replaceChildren()
      detail.removeAttribute('aria-label')
      return
    }
    const caption = [modelMakers[model.name], filters[model.group]].filter(Boolean)
    if (model.group === 'separate') caption.push('Separate study · 20 prompts')
    detail.setAttribute('aria-label', model.name + ' details')
    detail.innerHTML = `<div class="model-heading">
        ${mark(model.name)}
        <div><h4>${escapeText(model.name)}</h4>
        <span>${escapeText(caption.join(' · '))}</span></div>
      </div>
      <div class="model-preview"></div>
      <div class="model-breakdown">${breakdown(model)}</div>`
    stopPreview = mountPreview(detail.querySelector('.model-preview'), clipsFor(model))
  }

  function show(group, id) {
    category = group
    const judge = group === 'judges'
    layout.classList.toggle('judge-scores', judge)
    const models = judge ? judges : generators.filter(m => group === 'all' || m.group === group)
    types.forEach(btn => btn.setAttribute('aria-pressed', (btn.dataset.kind === 'judges') === judge))
    filter.hidden = judge
    options.forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.filter === group))
    root.querySelector('.model-intro').textContent = judge
      ? 'How often did each judge catch a physical error? We counted a clip as flawed when the other raters gave it a mean score of 3 out of 5 or lower. Each pair uses the same clips.'
      : 'We compared 15 generators on the same 200 prompts from 20 cultures. Each score averages four criteria on a five-point scale. Sora 2 ran separately on 20 prompts.'
    const header = judge
      ? '<span>Judge</span><span>AI judge</span><span>Human</span>'
      : '<span>Generator</span><span>Text only</span><span>Text + frame</span>'
    let prior
    const body = models.map(model => {
      const section = judge ? (model.physics ? 'Error detection' : 'Separate task') :
        (filters[model.group] || 'Separate study · 20 prompts')
      const label = prior !== section && (group === 'all' || judge)
      prior = section
      return (label ? `<div class="model-subhead">${section}</div>` : '') +
        modelRow(model, clipsFor(model).length > 0, judge)
    }).join('')
    list.innerHTML = `<div class="model-columns" aria-hidden="true">${header}</div>${body}`
    rows = [...list.querySelectorAll('.model-row')]
    rows.forEach((button, i) => {
      button.onclick = () => {
        const model = models[i]
        const collapse = narrow.matches && current === model
        display(collapse ? null : model)
        if (!collapse && narrow.matches) button.scrollIntoView({ block: 'start' })
        // Near the last rows the sticky panel can slide behind the navigation.
        const film = detail.querySelector('.model-film')
        if (film && !narrow.matches) {
          const offset = detail.getBoundingClientRect().top - parseFloat(getComputedStyle(detail).top)
          if (offset < -1 || film.getBoundingClientRect().bottom > innerHeight)
            window.scrollBy({ top: offset })
        }
      }
    })
    const selected = models.find(m => m.id === id)
    const firstClip = clips.find(c => models.some(m => m.name === c.model))
    const initial = models.find(m => m.name === firstClip?.model) || models[0]
    display(selected || (narrow.matches ? null : initial))
  }

  function reflow() {
    if (current || narrow.matches) placePanel()
    else show(category)
  }
  narrow.addEventListener('change', reflow)
  for (const btn of types) btn.onclick = () => {
    if (btn.getAttribute('aria-pressed') !== 'true') show(btn.dataset.kind)
  }
  for (const btn of options) btn.onclick = () => {
    if (category !== btn.dataset.filter) show(btn.dataset.filter)
  }
  function followLink() {
    const [, group, id] = location.hash.split('/')
    if (!location.hash.startsWith('#models/') || !['api', 'open', 'judges'].includes(group)) return
    if (group === 'judges' ? !judges.some(j => j.id === id) : id) return
    show(group, id)
    const target = id ? rows.find(row => row.dataset.model === id) : root.querySelector('[data-filter][aria-pressed="true"]')
    target.focus({ preventScroll: true })
    // Keep the panel heading visible even when the judge is near the end of the list.
    if (id && narrow.matches) target.scrollIntoView({ block: 'start' })
    else {
      root.parentElement.scrollIntoView({ block: 'start' })
      if (id && target.getBoundingClientRect().bottom > innerHeight - 16) {
        layout.scrollIntoView({ block: 'start' })
        target.scrollIntoView({ block: 'nearest' })
      }
    }
  }
  show('all')
  publicRecordings?.generator.signal.addEventListener('abort', () => {
    clips.length = 0
    show(category, current?.id)
  }, { once: true })
  window.addEventListener('hashchange', followLink)
  return followLink
}
