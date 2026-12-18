import { globeReady, root } from './media.js'
import { dialog, modal } from './ui.js'

// The opening and every chapter title band play the background reel: the real public clips
// one after another, small and already blurred, so the page does no blur work of its own. The film
// button at the top plays the one-minute release video at the size of the screen. Both appear
// only where the recordings are served, and the reel never plays for readers who ask for less motion.
export function mountFilms() {
  if (!root) return
  const button = document.querySelector('#filmButton')
  button.onclick = () => {
    modal('<h2 id="dialogTitle">ManyWorlds in one minute</h2><video muted playsinline controls autoplay></video>', 'videoModal')
    const video = document.querySelector('#detail video')
    video.onerror = () => console.error('Film unavailable')
    video.poster = root + 'film.jpg'
    video.src = root + 'film.mp4'
  }
  button.hidden = false
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const top = document.querySelector('#top')
  const places = [top, ...document.querySelectorAll('.scene')]
  // Each place starts at a different point of the reel, so no two show the same clip.
  places.forEach((place, i) => reel(place, i / places.length))
}

function reel(place, offset) {
  const film = document.createElement('div')
  film.className = 'clipFilm'
  film.setAttribute('aria-hidden', 'true')
  const video = document.createElement('video')
  Object.assign(video, { muted: true, loop: true, playsInline: true })
  video.onerror = () => console.error('Background reel unavailable')
  video.addEventListener('loadedmetadata', () => (video.currentTime = offset * video.duration), { once: true })
  film.append(video)
  place.prepend(film)
  place.classList.add('filmed')
  let shown = false
  // A pause that interrupts a starting play rejects it with AbortError, which is expected.
  const sync = () => {
    if (!shown || document.hidden || dialog.open) return video.pause()
    video.play().catch((error) => {
      if (error.name !== 'AbortError') console.error('Background reel did not play', error)
    })
  }
  document.addEventListener('visibilitychange', sync)
  dialog.addEventListener('close', sync)
  // The reel loads only after the globe shows, and once its place comes near the screen.
  globeReady.then(() => new IntersectionObserver(([entry]) => {
    shown = entry.isIntersecting
    if (shown && !video.src) video.src = root + 'reel.mp4'
    sync()
  }, { rootMargin: '200px 0px' }).observe(place))
}
