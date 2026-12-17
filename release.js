// Populate only with public, cleared material. Local review is a separate server feature.
export const paperURL = null
export const originals = []
const events = ['sydney', 'hoop', 'aarti']

const filled = (value) => typeof value === 'string' && value.trim().length > 0
function complete(clips) {
  if (!Array.isArray(clips) || clips.length !== events.length) return false
  if (new Set(clips.map((c) => c?.id)).size !== events.length) return false
  const [data, generator, judge] = events.map((event) => clips.find((c) => c?.event === event))
  return (
    [data, generator, judge].every((c) => filled(c?.id) && filled(c.credit) && filled(c.title)) &&
    data.split === 5 &&
    generator.model === 'MAGI-1' &&
    judge.model === 'Helios' &&
    Number.isInteger(judge.n) &&
    judge.n > 0 &&
    [judge.fit, judge.match, judge.continuity, judge.physical].every(
      (n) => Number.isFinite(n) && n >= 1 && n <= 5,
    )
  )
}

export function readySet(clips) {
  return (
    complete(clips) &&
    clips.every(
      (c) =>
        c.cleared === true &&
        c.src === 'references/' + c.event + '.mp4' &&
        (c.event !== 'hoop' || c.framed === 'references/hoop-frame.mp4') &&
        /^https:\/\//.test(c.source),
    )
  )
}

// Reuse the public chapter pairs in the explorer only after the whole edition loads.
export function releasedPairs(recordings) {
  if (!recordings || !readySet([recordings.data, recordings.generator, recordings.judge])) return []
  const { generator, judge } = recordings
  if (generator.signal.aborted) return []
  function pair(record, src, culture, setting, observation) {
    const { title, model, credit, source, video } = record
    return {
      title, model, credit, source, culture, setting, observation, src,
      poster: src.replace('.mp4', '.jpg'), split: 0.5, width: video.videoWidth, height: video.videoHeight,
    }
  }
  return [
    pair(generator, generator.src, 'British', 'D', 'Two small red hoops replace the single large wheel.'),
    pair(generator, generator.framed, 'British', 'D+F', 'The wheel falls flat while the performer floats above it.'),
    pair(judge, judge.src, 'Indian', 'D+F', 'A dense white cloud appears where a thin stream of smoke should rise.'),
  ]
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

// Probe the entire edition before switching any players, descriptions or scores.
// The two hoop inputs are synchronized comparisons of the same reference ending.
export async function loadRecordings(review, onFailure) {
  if (review ? !complete(review) : !readySet(originals)) return
  const clips = review || originals
  const folder = review ? '/examples/' : 'references/'
  const controller = new AbortController()
  const { signal } = controller
  const players = []
  let mounted = false
  let timer
  function fail() {
    if (signal.aborted) return
    controller.abort()
    for (const video of players) {
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
    if (mounted) onFailure()
  }
  function load(name) {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video')
      players.push(video)
      video.muted = video.playsInline = true
      video.preload = 'metadata'
      video.poster = folder + name + '.jpg'
      signal.addEventListener('abort', () => reject(new Error('Incomplete recording set')), {
        once: true,
      })
      video.addEventListener('error', fail, { signal })
      video.onloadedmetadata = () => {
        if (!(video.duration > 0 && video.videoWidth)) return fail()
        resolve(video)
      }
      video.src = folder + name + '.mp4'
    })
  }
  try {
    timer = setTimeout(fail, 7000)
    const [sydney, hoop, aarti, framed] = await Promise.all([...events, 'hoop-frame'].map(load))
    if (
      signal.aborted ||
      Math.abs(sydney.duration - 10) > 0.1 ||
      Math.abs(hoop.duration - framed.duration) > 0.1 ||
      [hoop, framed, aarti].some((v) => Math.abs(v.videoWidth / v.videoHeight - 3.56) > 0.04)
    ) {
      fail()
      return
    }
    mounted = true
    const record = (event, video) => ({ ...clips.find((c) => c.event === event), video, signal })
    return {
      data: record('sydney', sydney),
      generator: { ...record('hoop', hoop), framedVideo: framed },
      judge: record('aarti', aarti),
    }
  } catch {
    fail()
  } finally {
    clearTimeout(timer)
  }
}
