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

// Reserve the real player's layout from the approved record. Wait to fetch
// its poster and check its duration until the player approaches the screen.
export function loadRecordings(review, onFailure) {
  if (review ? !complete(review) : !readySet(originals)) return
  const [clip] = review || originals
  const folder = review ? '/examples/' : 'references/'
  const video = document.createElement('video')
  function prepare(signal, ready) {
    const timer = setTimeout(onFailure, 7000)
    signal.addEventListener('abort', () => clearTimeout(timer), { once: true })
    video.addEventListener('error', onFailure, { signal, once: true })
    video.addEventListener('loadedmetadata', () => {
      clearTimeout(timer)
      if (video.videoWidth && Math.abs(video.duration - clip.seconds) <= 0.1) ready()
      else onFailure()
    }, { signal, once: true })
    video.preload = 'metadata'
    video.poster = folder + clip.event + '.jpg'
    video.src = folder + clip.event + '.mp4'
  }
  return { data: { ...clip, video, prepare } }
}
