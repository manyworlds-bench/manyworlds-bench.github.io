// Tooltip text for the four rating dimensions. Edit the text here; every
// place that shows a dimension name (model breakdown, clip scores and the
// "Adding one frame" chart) reads it from this list.
export const metricInfo = {
  'Cultural fit': 'The scene fits the culture',
  'Description match': 'The described event happens in the video',
  'Continuity': 'The video stays consistent over time',
  'Physical behavior': 'People and objects move realistically',
}

const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
  )

// The name followed by a small "i" button. Hover, focus or tap shows the text.
// A name with no text gets no button.
export function withTip(name) {
  const text = metricInfo[name]
  if (!text) return escape(name)
  return `${escape(name)}<span class="metric-tip"><button type="button"
    aria-label="About ${escape(name)}: ${escape(text)}">i</button><span role="tooltip"
    aria-hidden="true">${escape(text)}</span></span>`
}

// The explorer replaces its rows dynamically, so handle all tooltip instances here.
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return
  for (const tip of document.querySelectorAll('.metric-tip:is(:hover, :focus-within)')) {
    tip.classList.add('dismissed')
  }
})

function reopenTip(event) {
  const tip = event.target.closest('.metric-tip')
  if (tip && !tip.contains(event.relatedTarget)) tip.classList.remove('dismissed')
}

document.addEventListener('pointerover', reopenTip)
document.addEventListener('focusin', reopenTip)
document.addEventListener('click', reopenTip)
