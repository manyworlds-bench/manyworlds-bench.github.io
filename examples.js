import { comparison } from './comparison.js'
import { createDrawing } from './examples-art.js'

// Six open generators, 200 items. ManyWorlds_Bench/tables/main_results.tex.
export const settings = [
  {
    name: 'Text only',
    input: 'Helios reads the Japanese prompt.',
    result: 'It shows someone whisking matcha in a glass. The scoop never taps the bowl.',
    scores: [3.06, 2.05],
  },
  {
    name: 'Text + frame',
    input: 'Helios also sees the last frame of the opening.',
    result: 'Helios still leaves out both taps against the bowl.',
    scores: [3.91, 2.51],
  },
]

function illustration(id, title) {
  return `<div class="ex-stage">
    <div data-reference="${id}">
      <div class="ex-illustration">
        <div class="ex-picture"></div>
        <div class="ex-controls">
          <button class="ex-play" type="button" data-scene="${title}">Play</button>
          <input aria-label="Seek through the ${title} illustration" type="range" min="0" max="1000" value="0">
          <span>Illustration</span>
        </div>
      </div>
    </div>
  </div>`
}

// Run once when the reader reaches a scene. Let them scrub to inspect either tap
// or the instant the poles meet, even when automatic motion is disabled.
function playDrawing(container, type) {
  const target = container.querySelector('.ex-picture')
  const paint = createDrawing(target, type)
  const play = container.querySelector('.ex-play')
  const range = container.querySelector('.ex-controls input')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const duration = type === 'matcha' ? 4800 : 4000
  let visible = false
  let playing = !reduced.matches
  let elapsed = 0
  let frame, last
  function draw() {
    const position = elapsed / duration
    paint(position)
    range.value = Math.round(1000 * position)
    range.setAttribute('aria-valuetext', Math.round(100 * position) + '%')
    range.style.setProperty('--progress', position * 100 + '%')
  }
  function step(now) {
    if (last != null) elapsed = Math.min(duration, elapsed + now - last)
    last = now
    draw()
    if (elapsed === duration) {
      playing = false
      update()
    } else frame = requestAnimationFrame(step)
  }
  function update() {
    cancelAnimationFrame(frame)
    last = null
    play.textContent = playing ? 'Pause' : elapsed === duration ? 'Replay' : 'Play'
    play.setAttribute(
      'aria-label',
      play.textContent + ' the ' + play.dataset.scene + ' illustration',
    )
    if (playing && visible && !document.hidden) frame = requestAnimationFrame(step)
  }
  play.onclick = () => {
    if (elapsed === duration) elapsed = 0
    playing = !playing
    update()
  }
  range.oninput = () => {
    playing = false
    elapsed = (duration * Number(range.value)) / 1000
    draw()
    update()
  }
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      playing = false
      update()
    }
  })
  document.addEventListener('visibilitychange', update)
  draw()
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.3
      update()
    },
    { threshold: 0.3 },
  ).observe(target)
}

const hoopInputs = [
  {
    input: 'MAGI-1 replaces the wheel with two hoops.',
    result: 'He holds one small red hoop. A second lies at his feet.',
  },
  {
    input: 'MAGI-1 makes the performer float.',
    result: 'The wheel falls flat on the pavement while the performer hangs in the air above it.',
  },
]

function generatorExample(root, recording) {
  root.innerHTML = `
    <div class="ex-layout">
      ${recording ? '<figure class="ex-stage"></figure>' : illustration('matcha', 'matcha')}
      <div class="ex-detail">
        ${
          recording
            ? `<div class="ex-place">London, UK · Street performance</div>
        <h3>What happened to the wheel?</h3>
        <p>The performer spins inside a wheel taller than he is. Pause either generated ending and select <strong>Real footage</strong> to compare the same moment.</p>`
            : `<div class="ex-place">Japan · Preparing matcha</div>
        <h3>Two missing taps</h3>
        <p>The animation shows the action in the prompt. A woman tips matcha into a tea bowl, then taps the scoop against the rim twice.</p>`
        }
        <div class="ex-switch" role="group" aria-label="Choose what the generator receives">
          ${settings.map((s) => `<button type="button">${s.name}</button>`).join('')}
        </div>
        <div class="ex-observation" aria-live="polite" aria-atomic="true">
          <strong></strong><p></p>
        </div>
        <a class="ex-results" href="#results">See how a frame affected six open models</a>
      </div>
    </div>`
  const controls = root.querySelectorAll('.ex-switch button')
  const switchInput = recording && comparison(root.querySelector('.ex-stage'), recording, [4, 5])
  const select = (index) => {
    const setting = recording ? hoopInputs[index] : settings[index]
    controls.forEach((btn, i) => btn.setAttribute('aria-pressed', i === index))
    root.querySelector('.ex-observation strong').textContent = setting.input
    root.querySelector('.ex-observation p').textContent = setting.result
  }
  controls.forEach(
    (btn, i) =>
      (btn.onclick = () => {
        select(i)
        switchInput?.(i === 1)
      }),
  )
  select(0)
  if (!recording) playDrawing(root, 'matcha')
}

function judgeExample(root, recording) {
  // Keep the Varanasi clip means separate from the three Cheraw ratings in Figure 2.
  const ratings = recording
    ? [
        ['Cultural fit', recording.fit],
        ['Description match', recording.match],
        ['Continuity', recording.continuity],
        ['Physical plausibility', recording.physical],
      ]
    : [
        ['Native rater', 2],
        ['Gemini 3.8 Flash', 4],
        ['Qwen3.5-27B', 5],
      ]
  const rows = (revealed) =>
    ratings
      .map(([name, score]) =>
        recording
          ? `
      <div class="ex-score"><span>${name}</span>
      <div aria-hidden="true" class="ex-scale"><i class="ex-mark" style="width:${score * 20}%"></i></div>
      <b>${score.toFixed(2)}</b></div>`
          : `
    <div class="ex-score"><span>${name}</span>
      <div aria-hidden="true">${[1, 2, 3, 4, 5].map((p) => `<i class="${revealed && p <= score ? 'ex-mark' : ''}"></i>`).join('')}</div>
      <b>${revealed ? score : '?'}/5</b>
    </div>`,
      )
      .join('')
  const id = recording ? 'aartiRatings' : 'cherawRatings'
  root.innerHTML = `
    <div class="ex-layout">
      ${recording ? '<figure class="ex-stage"></figure>' : illustration('cheraw', 'Cheraw')}
      <div class="ex-detail">
        ${
          recording
            ? `<div class="ex-place">Varanasi, India · Ganga aarti</div>
        <h3>A sudden cloud of smoke</h3>
        <p>Watch the left side of the crowd. Helios produces a thick white cloud in an instant. Switch to <strong>Real footage</strong> to see the thin stream of smoke drift away.</p>`
            : `<div class="ex-place">Mizoram, India · Mizo Cheraw dance</div>
        <h3>Disappearing bamboo poles</h3>
        <p>The animation shows the Cheraw step. Dancers jump clear as the poles clap together. In the ending from Veo 3.1 Fast, a rater saw the poles appear and disappear.</p>`
        }
        <button class="ex-reveal" type="button" aria-expanded="false" aria-controls="${id}">
          <span>Reveal scores</span> <span aria-hidden="true">+</span>
        </button>
        <div class="ex-ratings">
          <div id="${id}" hidden>
            <strong>${recording ? `This Helios ending · Mean out of 5 from ${recording.n} local raters` : 'Description match for this Veo ending'}</strong>
            ${rows(true)}
          </div>
          ${recording ? '' : `<div class="ex-blanks" aria-hidden="true">${rows(false)}</div>`}
        </div>
        <a class="ex-results" href="#results">Compare AI judges with human raters</a>
      </div>
    </div>`
  const trigger = root.querySelector('.ex-reveal')
  const panel = root.querySelector('#' + id)
  trigger.onclick = () => {
    panel.hidden = !panel.hidden
    if (!recording) root.querySelector('.ex-blanks').hidden = !panel.hidden
    trigger.setAttribute('aria-expanded', !panel.hidden)
    trigger.firstElementChild.textContent = panel.hidden ? 'Reveal scores' : 'Hide scores'
    trigger.lastElementChild.textContent = panel.hidden ? '+' : '−'
  }
  if (recording) comparison(root.querySelector('.ex-stage'), recording, [3])
  else playDrawing(root, 'cheraw')
}

export function mountExamples(generators, judge, recordings) {
  for (const el of [generators, judge]) el.classList.add('ex-demo')
  generatorExample(generators, recordings?.generator)
  judgeExample(judge, recordings?.judge)
}
