// Keep "would the visitor like this playing?" in each player. Visibility only
// suspends it temporarily, e.g. while an affiliations dialog covers the page.
const dialog = document.getElementById('dialog')
const changes = new EventTarget()
const notify = () => changes.dispatchEvent(new Event('change'))
document.addEventListener('visibilitychange', notify)
document.addEventListener('fullscreenchange', notify)
new MutationObserver(notify).observe(dialog, { attributeFilter: ['open'] })

// Native video fullscreen on iPhone does not set document.fullscreenElement.
let nativePlayer
document.addEventListener('webkitbeginfullscreen', event => {
  nativePlayer = event.target
  notify()
}, true)
document.addEventListener('webkitendfullscreen', () => {
  nativePlayer = null
  notify()
}, true)

export function watchPlayback(target, { signal, onChange, threshold = 0.001, prepare }) {
  if (signal.aborted) return
  let nearby = false, inView = false, active = false
  let approach
  function sync() {
    if (signal.aborted) return
    const fullscreen = nativePlayer || document.fullscreenElement
    const available = !document.hidden && (!dialog.open || dialog.contains(target)) &&
      (!fullscreen || fullscreen.contains(target))
    const visible = available && (inView || fullscreen === target)
    if (prepare && available && (nearby || visible)) {
      approach.disconnect()
      prepare()
      prepare = null
    }
    if (active === visible) return
    active = visible
    onChange(visible)
  }

  // Fetching a poster or metadata just ahead of the viewport is fine. Never
  // use that expanded rectangle to decide whether to start playing.
  if (prepare) {
    approach = new IntersectionObserver(entries => {
      nearby = entries.at(-1).isIntersecting
      sync()
    }, { rootMargin: '200px 0px' })
    approach.observe(target)
  }
  const observer = new IntersectionObserver(entries => {
    const entry = entries.at(-1)
    inView = entry.isIntersecting && entry.intersectionRatio >= threshold
    sync()
  }, { threshold })
  observer.observe(target)
  changes.addEventListener('change', sync, { signal })
  signal.addEventListener('abort', () => {
    approach?.disconnect()
    observer.disconnect()
  }, { once: true })
}

export function releaseVideo(video) {
  video.pause()
  video.removeAttribute('src')
  video.load()
}
