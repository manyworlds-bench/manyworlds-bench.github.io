import { localData, posterURL, previewURL } from './media.js'
import { releasedPairs } from './release.js'

export async function modelExamples(publicRecordings) {
  if (publicRecordings) return releasedPairs(publicRecordings)
  const clips = await localData('models.json', [])
  return clips.map(clip => ({ ...clip, src: previewURL(clip), poster: posterURL(clip) }))
}

const waiting = `<div class="model-wait">
  <svg aria-hidden="true" viewBox="0 0 34 28"><rect x="2" y="5" width="21" height="18" rx="4"/>
    <path d="M23 11l9-5v16l-9-5z"/></svg>
  <span>Preview coming soon</span>
</div>`

function setting(clip) {
  return clip.setting === 'D' ? 'Text only' : 'Text + frame'
}

function describeClip(target, clip) {
  const observation = target.querySelector('.clip-observation')
  if (clip.drift) {
    const link = document.createElement('a')
    link.href = '#drift'
    link.textContent = 'Cultural drift'
    observation.append(link, ' · ')
  }
  observation.append(clip.observation)
  const notes = target.querySelector('.clip-rating')
  if (clip.unrated) {
    notes.textContent = 'Unrated · Visually reviewed'
    return
  }
  if (clip.source) {
    const link = document.createElement('a')
    link.href = clip.source
    link.textContent = clip.credit
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    notes.append('Source · ', link)
    return
  }
  const scores = [
    ['Cultural fit', clip.fit], ['Description match', clip.match],
    ['Continuity', clip.continuity], ['Physical plausibility', clip.physical],
  ]
  const [label, score] = scores.reduce((low, row) => row[1] < low[1] ? row : low)
  notes.innerHTML = `<details>
    <summary>Lowest clip score · ${label} ${score.toFixed(2)}/5</summary>
    <div>Clip scores from ${clip.n} ${clip.n === 1 ? 'rater' : 'raters'}</div>
    ${scores.map(([key, value]) => `<div>${key}<b>${value.toFixed(2)}/5</b></div>`).join('')}
  </details>`
}

// Each excerpt already contains both endings, so the two views cannot drift apart.
function playPair(target, clip) {
  target.innerHTML = `<div class="model-film">
      <div class="model-captions"><span>Real</span><span>Generated</span></div>
      <video muted playsinline preload="metadata" loop></video>
      <div class="ex-controls">
        <button type="button" class="ex-play">Play</button>
        <input type="range" min="0" max="1000" value="0" aria-label="Seek through the comparison">
        <button type="button" class="clip-enlarge" aria-label="Toggle full screen">
          <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M2 7V2H7M13 2H18V7M18 13V18H13M7 18H2V13"/></svg>
        </button>
      </div>
    </div>
    <p class="clip-observation"></p><div class="clip-rating"></div>`
  const video = target.querySelector('video')
  const film = target.querySelector('.model-film')
  const play = target.querySelector('.ex-play')
  const enlarge = target.querySelector('.clip-enlarge')
  const seek = target.querySelector('input')
  const labels = target.querySelector('.model-captions')
  labels.style.gridTemplateColumns = clip.split + 'fr ' + (1 - clip.split) + 'fr'
  describeClip(target, clip)
  video.setAttribute('aria-label', clip.title + ', real on the left and ' + clip.model + ' on the right')
  video.style.aspectRatio = clip.width + ' / ' + clip.height
  video.muted = true
  video.poster = clip.poster
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const controls = new AbortController()
  const { signal } = controls
  let playing = !reduced.matches
  let visible = false
  let animation
  function updateTime() {
    if (!video.duration) return
    const progress = video.currentTime / video.duration
    seek.value = Math.round(progress * 1000)
    seek.style.setProperty('--progress', progress * 100 + '%')
    seek.setAttribute('aria-valuetext', video.currentTime.toFixed(1) + ' of ' + video.duration.toFixed(1) + ' seconds')
  }
  function tick() {
    updateTime()
    if (!video.paused) animation = requestAnimationFrame(tick)
  }
  function sync() {
    if (playing && visible && !document.hidden) {
      video.play().catch(error => {
        if (signal.aborted || error.name === 'AbortError') return
        playing = false
        sync()
      })
    } else video.pause()
    play.textContent = playing ? 'Pause' : 'Play'
    play.setAttribute('aria-label', play.textContent + ' comparison for ' + clip.model)
  }
  play.onclick = video.onclick = () => {
    playing = !playing
    sync()
  }
  seek.oninput = () => {
    if (!video.duration) return
    playing = false
    video.currentTime = video.duration * Number(seek.value) / 1000
    sync()
    updateTime()
  }
  enlarge.hidden = !document.fullscreenEnabled && !video.webkitEnterFullscreen
  enlarge.onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen()
    else if (document.fullscreenEnabled) film.requestFullscreen().catch(() => {})
    else video.webkitEnterFullscreen()
  }
  document.addEventListener('visibilitychange', sync, { signal })
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      playing = false
      sync()
    }
  }, { signal })
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= 0.3
    sync()
  }, { threshold: 0.3 })
  function stop() {
    controls.abort()
    observer.disconnect()
    cancelAnimationFrame(animation)
    video.onerror = video.onpause = video.onplay = video.onloadedmetadata = null
    video.pause()
    video.removeAttribute('src')
    video.load()
  }
  video.onloadedmetadata = updateTime
  video.onpause = () => {
    cancelAnimationFrame(animation)
    if (video.paused && visible && !document.hidden) {
      playing = false
      sync()
    }
  }
  video.onplay = tick
  video.onerror = () => {
    stop()
    target.innerHTML = waiting
  }
  video.src = clip.src
  observer.observe(video)
  return stop
}

export function mountPreview(root, clips) {
  if (!clips.length) {
    root.innerHTML = waiting
    return
  }
  const paired = clips.length === 2 && clips[0].title === clips[1].title &&
    clips[0].setting !== clips[1].setting
  root.innerHTML = `<div class="clip-toolbar">
      <span class="clip-location"></span>
      ${paired ? `<div class="result-switch" role="group" aria-label="Preview input">
        ${clips.map(c => `<button type="button">${setting(c)}</button>`).join('')}
      </div>` : clips.length > 1 ? `<div class="clip-picker">
        <button aria-label="Previous clip">←</button><span></span><button aria-label="Next clip">→</button>
      </div>` : ''}
    </div>
    <h5 aria-live="polite"></h5><div class="clip-player"></div>`
  const buttons = root.querySelectorAll('button')
  let stop
  let index = 0
  function select(i) {
    stop?.()
    index = (i + clips.length) % clips.length
    const clip = clips[index]
    const meta = [clip.culture]
    if (!paired) meta.push(setting(clip))
    root.querySelector('.clip-location').textContent = meta.join(' · ')
    root.querySelector('h5').textContent = clip.title
    if (paired) buttons.forEach((btn, j) => btn.setAttribute('aria-pressed', j === index))
    else if (buttons.length) root.querySelector('.clip-picker span').textContent =
      (index + 1) + ' / ' + clips.length
    stop = playPair(root.querySelector('.clip-player'), clip)
  }
  buttons.forEach((btn, i) => btn.onclick = () => select(paired ? i : index + (i ? 1 : -1)))
  select(0)
  return () => stop?.()
}
