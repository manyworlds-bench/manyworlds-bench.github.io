import { $, fmt } from './ui.js'
import { globeURL, previewURL, posterURL } from './media.js'
import { releaseVideo, watchPlayback } from './playback.js'
import { previewDestination, previewTour } from './tour.js'

// Keep one muted, paired movie on the globe and stage only the next one.
export function createPreview(films, clips, previews) {
  const route = previewTour(films, clips, previews)
  const card = $('#preview')
  const compact = new Set(previews.filter(p => p.globe).map(p => p.id))
  let active, queued, bounds, observer
  let requested = false, visible = false
  function dispose(stop) {
    if (!stop?.video) return
    stop.video.onerror = null
    releaseVideo(stop.video)
  }
  function prepare(stop = route.next().value) {
    if (!stop) return
    const video = document.createElement('video')
    video.muted = true
    video.playsInline = true
    video.preload = 'auto'
    video.poster = posterURL(stop.clip)
    let small = compact.has(stop.clip.id)
    video.onerror = () => {
      if (!small) return dispose({ video })
      // Caches and mirrors may still have an older set of media.
      compact.delete(stop.clip.id)
      small = false
      video.src = previewURL(stop.clip)
      if (active?.video === video) sync()
    }
    video.src = small ? globeURL(stop.clip) : previewURL(stop.clip)
    return { ...stop, video }
  }
  function sync() {
    const video = active?.video
    if (!video?.hasAttribute('src')) return
    if (!requested || !visible) return video.pause()
    video.play().catch(() => {}) // The poster remains visible if autoplay is blocked.
    if (!video.loop) queued ??= prepare()
  }
  function play() {
    requested = true
    sync()
  }
  function pause() {
    requested = false
    active?.video?.pause()
  }
  function clearActive() {
    observer?.abort()
    visible = false
    dispose(active)
    bounds = active = null
  }
  function hide() {
    clearActive()
    dispose(queued)
    queued = null
    card.hidden = true
    card.querySelector('.sample').replaceChildren()
  }
  function layout(w, h) {
    if (!active || !w || !h) return
    const { clip, film } = active
    const width = Math.round(Math.min(clip ? 250 : 180, w * 0.435))
    card.style.width = width + 'px'
    const height = clip
      ? Math.min(Math.round((width * clip.height) / clip.width), Math.floor(h * 0.44))
      : 0
    card.querySelector('.sample').style.height = height + 'px'
    const side = active.side ?? previewDestination(film).side
    const x = side > 0 ? 8 : w - width - 8
    const y = Math.max(6, Math.round((h - card.offsetHeight) * 0.5))
    card.style.left = x + 'px'
    card.style.top = y + 'px'
    bounds = { x, y, width, height: card.offsetHeight }
  }
  function display(stop, w, h) {
    clearActive()
    active = stop
    const { film, clip, video } = stop
    card.hidden = false
    const pair = card.querySelector('.pair')
    pair.hidden = !clip
    if (clip) pair.style.gridTemplateColumns = clip.split + 'fr ' + (1 - clip.split) + 'fr'
    const label = film.culture + ' · ' + fmt(film.count) + ' clips'
    const event = card.querySelector('.event')
    event.textContent = label
    if (clip?.model) {
      const note = document.createElement('small')
      note.textContent = (clip.unrated ? 'Unrated · ' : 'Model error · ') + clip.model
      event.append(note)
    }
    card.querySelector('.sample').replaceChildren(...(video ? [video] : []))
    card.setAttribute('aria-label', event.innerText)
    layout(w, h)
    if (video) {
      requested = true
      observer = new AbortController()
      watchPlayback(video, {
        signal: observer.signal,
        onChange(inView) {
          visible = inView
          sync()
        },
      })
    }
    return film
  }
  function select(film, side, w, h) {
    if (active?.film === film) {
      active.side = side
      if (active.video) active.video.loop = true
      layout(w, h)
      play()
      return
    }
    const pool = clips.filter(
      (c) => c.culture === film.culture && previews.some((p) => p.id === c.id && p.duration === 3),
    )
    const clip = pool[Math.floor(Math.random() * pool.length)]
    const stop = clip ? prepare({ film, clip }) : { film }
    stop.side = side
    if (stop.video) stop.video.loop = true
    display(stop, w, h)
  }
  function show(w, h) {
    const stop = queued || prepare()
    if (!stop) return
    queued = null
    display(stop, w, h)
    return stop.film
  }
  return {
    show,
    select,
    hide,
    pause,
    play,
    layout,
    preload() {
      queued ??= prepare()
    },
    get bounds() {
      return bounds
    },
    get current() {
      return active
    },
  }
}
