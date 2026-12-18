// Populate only with public, cleared material. Local review is a separate server feature.
export const paperURL = null
// Placeholders until the code and the dataset are public. Each link turns on once its URL is set.
export const codeURL = null
export const dataURL = null
export const originals = []
// Chapter 01 plays one real recording. Generated clips stay out of the chapters: the explorer shows them.
const filled = (value) => typeof value === 'string' && value.trim().length > 0
function complete(clips) {
  if (!Array.isArray(clips) || clips.length !== 1) return false
  const [data] = clips
  return data?.event === 'goma' && [data.id, data.credit, data.title].every(filled) && data.split === 5 && data.seconds > data.split
}

export function readySet(clips) {
  return (
    complete(clips) &&
    clips.every((c) => c.cleared === true && c.src === 'references/' + c.event + '.mp4' && /^https:\/\//.test(c.source))
  )
}

export function showPaperLink(url = paperURL) {
  if (!/^https:\/\/arxiv\.org\/abs\/\d{4}\.\d{4,5}(v\d+)?$/.test(url)) return
  for (const selector of ['.actions', '.links']) {
    const link = document.createElement('a')
    link.href = url
    link.textContent = 'Paper on arXiv'
    link.target = '_blank'
    link.rel = 'noopener'
    document.querySelector(selector).append(link)
  }
}

export function showResourceLinks(links = { codeLink: codeURL, dataLink: dataURL }) {
  for (const [id, url] of Object.entries(links)) {
    if (!/^https:\/\/(github\.com|huggingface\.co)\//.test(url)) continue
    const link = document.getElementById(id)
    link.href = url
    link.target = '_blank'
    link.rel = 'noopener'
    link.removeAttribute('aria-disabled')
  }
}

// Probe the recording before switching the player or its description.
export async function loadRecordings(review, onFailure) {
  if (review ? !complete(review) : !readySet(originals)) return
  const [clip] = review || originals
  const folder = review ? '/examples/' : 'references/'
  const controller = new AbortController()
  const { signal } = controller
  const video = document.createElement('video')
  let mounted = false
  let timer
  function fail() {
    if (signal.aborted) return
    controller.abort()
    video.pause()
    video.removeAttribute('src')
    video.load()
    if (mounted) onFailure()
  }
  try {
    timer = setTimeout(fail, 7000)
    await new Promise((resolve, reject) => {
      video.muted = video.playsInline = true
      video.preload = 'metadata'
      video.poster = folder + clip.event + '.jpg'
      signal.addEventListener('abort', () => reject(new Error('Recording unavailable')), { once: true })
      video.addEventListener('error', fail, { signal })
      video.onloadedmetadata = () => (video.duration > 0 && video.videoWidth ? resolve() : fail())
      video.src = folder + clip.event + '.mp4'
    })
    if (signal.aborted || Math.abs(video.duration - clip.seconds) > 0.1) {
      fail()
      return
    }
    mounted = true
    return { data: { ...clip, video, signal } }
  } catch {
    fail()
  } finally {
    clearTimeout(timer)
  }
}
