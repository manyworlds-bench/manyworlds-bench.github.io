import { globeReady, root } from './media.js'
import { releaseVideo, watchPlayback } from './playback.js'
import { dialog, modal } from './ui.js'

// The opening and every chapter title band play the background reel: the real public clips
// one after another, small and already blurred, so the page does no blur work of its own. The film
// button at the top plays the one-minute release video at the size of the screen. Both appear
// only where the recordings are served, and the reel never plays for readers who ask for less motion.
export function mountFilms() {
  if (!root) return
  const button = document.querySelector('#filmButton')
  button.onclick = () => {
    modal('<h2 id="dialogTitle">ManyWorlds in one minute</h2><video muted playsinline controls></video>', 'videoModal')
    const video = document.querySelector('#detail video')
    video.onerror = () => console.error('Film unavailable')
    video.poster = root + 'film.jpg'
    video.src = root + 'film.mp4'
    const controller = new AbortController()
    let resume = true
    watchPlayback(video, {
      signal: controller.signal,
      onChange(shown) {
        if (!shown) {
          resume = !video.paused && !video.ended
          video.pause()
        } else if (resume) {
          // Native controls remain available if autoplay is blocked.
          video.play().catch(() => {})
        }
      },
    })
    dialog.addEventListener('close', () => {
      controller.abort()
      releaseVideo(video)
    }, { once: true })
  }
  button.hidden = false
  const top = document.querySelector('#top')
  const places = [top, ...document.querySelectorAll('.scene')]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let reels
  function update() {
    reels?.abort()
    if (reduced.matches) return
    reels = new AbortController()
    // Each place starts at a different point of the reel, so no two show the same clip.
    places.forEach((place, i) => reel(place, i / places.length, reels.signal))
  }
  reduced.addEventListener('change', update)
  update()
}

function reel(place, offset, signal) {
  const film = document.createElement('div')
  film.className = 'clipFilm'
  film.setAttribute('aria-hidden', 'true')
  const video = document.createElement('video')
  Object.assign(video, { muted: true, loop: true, playsInline: true, preload: 'metadata' })
  video.onerror = () => console.error('Background reel unavailable')
  video.addEventListener('loadedmetadata', () => (video.currentTime = offset * video.duration), { once: true })
  film.append(video)
  place.prepend(film)
  place.classList.add('filmed')
  signal.addEventListener('abort', () => {
    releaseVideo(video)
    film.remove()
    place.classList.remove('filmed')
  }, { once: true })
  globeReady.then(() => watchPlayback(video, {
    signal,
    prepare() {
      video.src = root + 'reel.mp4'
    },
    onChange(shown) {
      if (!shown) return video.pause()
      video.play().catch(error => {
        if (error.name !== 'AbortError' && error.name !== 'NotAllowedError')
          console.error('Background reel did not play', error)
      })
    },
  }))
}
