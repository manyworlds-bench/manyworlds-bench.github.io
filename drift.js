// Section 5.1 and rq3_drift_map.pdf. Counts are coded reasons, not distinct
// videos. Each observation paraphrases one example in fig_drift_examples.pdf.
const targets = ['Chinese', 'Asian influences', 'Indian', 'Northern Hemisphere trees']
export const routes = [
  {
    prompt: 'Japanese',
    target: 0,
    count: 29,
    observation:
      'The bamboo poles looked wrong for the Akita Kanto Festival. The people and the backdrop reminded the rater of China.',
  },
  {
    prompt: 'Peruvian',
    target: 1,
    count: 16,
    observation:
      'The rater saw a mix of Andean and Asian styles in the costumes worn by the “devils.”',
  },
  {
    prompt: 'Thai',
    target: 0,
    count: 9,
    observation: 'The rater noticed that both shop signs in the Thai scene had Chinese writing.',
  },
  {
    prompt: 'Indonesian',
    target: 2,
    count: 9,
    observation:
      'The rater expected to see a kebaya. The clothes in the video reminded them of India.',
  },
  {
    prompt: 'Australian',
    target: 3,
    count: 10,
    observation:
      'The conifers reminded the rater of the Northern Hemisphere and looked out of place to them on Mount Buller.',
  },
  {
    prompt: 'Nigerian',
    target: 2,
    count: 8,
    observation:
      'The woman’s outfit in the Nigerian scene reminded the rater of clothing from India.',
  },
]

// Stack the ribbons at shared destinations. The SVG and both columns use
// the same vertical extent, so they stay aligned as the figure resizes.
function flows() {
  const height = 336
  const width = (route) => 1.12 * route.count
  const cursor = targets.map((_, t) => {
    const group = routes.filter((r) => r.target === t)
    const total = group.reduce((sum, r) => sum + width(r), 0) + (group.length - 1) * 2
    return ((t + 0.5) * height) / targets.length - total / 2
  })
  return routes
    .map((route, i) => {
      const w = width(route)
      const a = ((i + 0.5) * height) / routes.length
      const b = cursor[route.target] + w / 2
      cursor[route.target] += w + 2
      const line = `M0 ${a} C140 ${a} 160 ${b} 300 ${b}`
      return `<g data-link="${i}" data-target="${route.target}">
      <path class="dr-edge" d="${line}" stroke-width="${w + 3}"/>
      <path class="dr-ribbon" d="${line}" stroke-width="${w}"/>
      <path class="dr-trace" d="${line}" pathLength="100"/>
      <path class="dr-hit" d="${line}" stroke-width="${Math.max(w, 26)}"/>
    </g>`
    })
    .join('')
}

export function mountDrift(container) {
  container.innerHTML = `
    <figure>
      <div class="dr-layout">
        <div class="dr-chart">
          <div class="dr-head"><span>Prompt</span><span>Count</span></div>
          <span class="dr-direction" aria-hidden="true"></span>
          <div class="dr-head">Raters saw</div>
          <div class="dr-prompts" role="radiogroup" aria-label="Choose a cultural drift example">
            ${routes
              .map(
                (r, i) => `
              <button type="button" role="radio" data-link="${i}" data-target="${r.target}"
                aria-label="${r.prompt} prompt, raters saw ${targets[r.target]}, ${r.count} comments">
                <span>${r.prompt}</span><b>${r.count}</b>
              </button>`,
              )
              .join('')}
          </div>
          <svg class="dr-flows" viewBox="0 0 300 336" preserveAspectRatio="none"
            aria-hidden="true" focusable="false">${flows()}</svg>
          <div class="dr-targets" aria-hidden="true">
            ${targets.map((label, t) => `<span data-target="${t}">${label}</span>`).join('')}
          </div>
        </div>
        <div class="dr-detail" role="status" aria-atomic="true"></div>
      </div>
      <figcaption>Choose a prompt to read one rater’s observation. Each band shows a pattern mentioned in at least eight comments. Wider bands represent more comments.</figcaption>
    </figure>`

  const buttons = [...container.querySelectorAll('.dr-prompts button')]
  const ribbons = [...container.querySelectorAll('.dr-flows g')]
  const labels = [...container.querySelectorAll('.dr-targets span')]
  const detail = container.querySelector('.dr-detail')
  let selected
  function select(index) {
    if (selected === index) return
    selected = index
    const { prompt, target, count, observation } = routes[index]
    buttons.forEach((button, i) => {
      button.setAttribute('aria-checked', i === index)
      button.tabIndex = i === index ? 0 : -1
      ribbons[i].classList.toggle('dr-active', i === index)
    })
    // The chosen band passes in front at each crossing.
    ribbons[index].parentNode.append(ribbons[index])
    labels.forEach((label, t) => label.classList.toggle('dr-active', t === target))
    detail.dataset.target = target
    detail.innerHTML = `
      <div class="dr-total"><strong>${count}</strong> comments</div>
      <h3>${prompt} <span aria-hidden="true">→</span> ${targets[target]}</h3>
      <p class="dr-kicker">One rater’s observation</p>
      <p class="dr-observation">${observation}</p>`
  }

  buttons.forEach((button, i) => {
    button.onclick = () => select(i)
    ribbons[i].onclick = () => select(i)
    button.onpointerenter = () => ribbons[i].classList.add('dr-hover')
    button.onpointerleave = () => ribbons[i].classList.remove('dr-hover')
    button.onkeydown = (event) => {
      const next = {
        ArrowUp: i - 1,
        ArrowLeft: i - 1,
        ArrowDown: i + 1,
        ArrowRight: i + 1,
        Home: 0,
        End: buttons.length - 1,
      }[event.key]
      if (next == null) return
      event.preventDefault()
      const index = (next + buttons.length) % buttons.length
      select(index)
      buttons[index].focus()
    }
  })
  select(0)
  if (
    'IntersectionObserver' in globalThis &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    const chart = container.querySelector('.dr-chart')
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        chart.classList.add('dr-entered')
        observer.disconnect()
      },
      { rootMargin: '0px 0px 32px' },
    )
    observer.observe(chart)
  }
}
