import { root } from './media.js'

// Chapters 01 to 03 open with a short silent video. It plays while it is on screen, waits for a
// click from readers who ask for less motion, and appears only where the recordings are served.
export function mountChapterVideos() {
  if (!root) return
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  for (const video of document.querySelectorAll('.chapterVideo')) {
    const name = video.dataset.name
    let wanted = !still
    let visible = false
    const sync = () => {
      if (wanted && visible && !document.hidden)
        video.play().catch((error) => {
          if (error.name !== 'AbortError') wanted = false
        })
      else video.pause()
    }
    // A pause while the video is on screen comes from the reader, so it stays paused.
    video.onplay = () => {
      wanted = true
    }
    video.onpause = () => {
      if (visible && !document.hidden) wanted = false
    }
    video.onerror = () => {
      console.error('Chapter video unavailable', name)
      video.hidden = true
    }
    video.poster = root + name + '.jpg'
    video.src = root + name + '.mp4'
    video.hidden = false
    document.addEventListener('visibilitychange', sync)
    new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.3
        sync()
      },
      { threshold: 0.3 },
    ).observe(video)
  }
}
