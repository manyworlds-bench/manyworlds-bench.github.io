import { releaseVideo, watchPlayback } from './playback.js'

// This hand-drawn example is independent of the team's reference footage.
// The timeline scrubs the explanation, not a particular recording.
const illustratedSteps = [
  [
    'Find a continuous shot',
    'A curator looks for a local event, checks the location and finds footage that shows the action without a cut.',
  ],
  [
    'Split at the action',
    'An annotator picks a moment while the ferry is moving. The first part is the opening. The rest is the real ending.',
  ],
  [
    'Describe both parts',
    'The annotator writes two descriptions in their own language. The generator gets the descriptions, while the real ending stays hidden.',
  ],
]

const recordingSteps = [
  [
    'Find a continuous shot',
    'A curator finds footage of a goma fire ritual in Japan.',
  ],
  [
    'Split at the action',
    'An annotator cuts the clip at five seconds, while the men are still crossing the ashes.',
  ],
  [
    'Describe both parts',
    'The annotator describes each half in their own language. The generator gets both descriptions but never sees the real ending.',
  ],
]

const icons = {
  Play: '<path d="M6 3l14 9L6 21z"/>',
  Pause: '<path d="M5 4h5v16H5zm9 0h5v16h-5z"/>',
  Replay:
    '<path stroke="currentColor" fill="none" stroke-width="2.2" d="M4 10a8 8 0 1 1 1.3 7M4 4v6h6"/>',
}

function harbour() {
  return `<svg viewBox="0 0 800 430" role="img" aria-label="Illustration of a green and gold ferry crossing Sydney Harbour from the bridge towards the Opera House">
    <defs>
      <linearGradient id="pl-air" x2="0" y2="1">
        <stop stop-color="#efb77e"/><stop offset="1" stop-color="#ffebbb"/>
      </linearGradient>
      <linearGradient id="pl-water" x2="0" y2="1">
        <stop stop-color="#7bb9ad"/><stop offset="1" stop-color="#2d8080"/>
      </linearGradient>
      <pattern id="pl-windows" width="16" height="17" patternUnits="userSpaceOnUse">
        <rect x="1" y="1" width="13" height="14" rx="2" fill="#163f3e"/>
        <path d="M3 12V3h8L4 12" fill="#356265"/>
      </pattern>
      <pattern id="pl-truss" width="58" height="43" patternUnits="userSpaceOnUse">
        <path d="M0 0l58 43M0 43L58 0" fill="none" stroke="#285756" stroke-width="4"/>
      </pattern>
      <pattern id="pl-tile" width="6" height="7" patternUnits="userSpaceOnUse">
        <path d="M0 0v7M3 0v7M0 4h3m0-3h3" stroke="#e4c698" stroke-width=".7"/>
      </pattern>
      <path id="pl-shell" d="M0 0Q-2-53-72-134Q17-129 73 0z"/>
      <g id="pl-sail">
        <use href="#pl-shell" fill="#fff9dc"/>
        <use href="#pl-shell" fill="url(#pl-tile)"/>
        <path d="M0 0Q-2-53-72-134Q-24-122 46 0Z" fill="#d2b08a"/>
        <path d="M0 0Q-2-53-72-134Q-33-103 28 0Z" fill="#9e7968"/>
      </g>
      <path id="pl-gull" d="M-15 0Q-5-2 0 5Q6-5 20-5Q8-2 0 9Q-6 2-15 0"/>
    </defs>
    <rect width="800" height="245" fill="url(#pl-air)"/>
    <circle cx="375" cy="120" r="68" fill="#fff4c4"/>
    <g fill="#fff0cc" opacity=".72">
      <path d="M505 67q35-17 61-11 17-15 48-9 50-39 106-6 26-12 68 4l67 21zM130 135q80-23 112-12 10-11 34-4 48-9 74 6l60 10z"/>
      <path d="M440 89l112-7 55 7zM684 102l83-13 72 13z"/>
    </g>
    <path fill="#e6a675" d="M0 194l81-11 55 11 121-17 78 14 121-13 40 9 109-26 95 13 100-9v88H0z"/>
    <path fill="#af9180" d="M0 186h65v-26h48v32h50v-44h20v36h30v-23h40v23h37v-32h22v48h46v-32h30v19h32v-47h15v42h11v-27h35v32h14v-60h21v30h26v58h140v-58h41v-24h23v34h30v-17h30v73H0z"/>
    <path fill="#758989" d="M0 219h140v-27h97v-5h80v15h37v-24h17v12h42v23h24v-34h39v22h14v-27h46v42h235v-45h42v61H0z"/>
    <path d="M0 218q43-12 91-4 20-22 87-4 63-11 119 5 79-20 161 0 59-16 128 1l214-13v38H0z" fill="#527970"/>
    <!-- The arch and vertical hangers of the harbour bridge. -->
    <g fill="#285756">
      <path d="M-15 22Q168 24 270 227L255 231Q141 62-15 64z" fill="url(#pl-truss)"/>
      <path d="M-15 22Q168 24 270 227M255 231Q141 62-15 64" fill="none" stroke="#285756" stroke-width="6"/>
      <path d="M13 64v121m21-118v117m21-113v113m21-106v106m21-96v96m21-86v86m21-72v72m21-57v57m21-40v40m21-22v22"
        stroke="#285756" stroke-width="3"/>
      <path d="M-10 181h362v12H-10zm287 10h6v46h-6zm27 0h6v46h-6zm29 0h6v46h-6z"/>
      <path d="M218 238l6-110h36l8 110z" fill="#9c7661"/><path d="M240 128h20l8 110h-26z" fill="#cf956d"/>
      <path d="M220 123h40v6h-40zM224 153v-19h4v19zm7 0v-19h4v19z"/>
      <path d="M0 236V136h24l9 55h45l10 22h120l16-10 10 6h36v30z"/>
    </g>
    <g class="pl-birds" fill="#3b5349">
      <use href="#pl-gull" x="308" y="83"/><use href="#pl-gull" transform="translate(263 66) scale(.72)"/>
      <use href="#pl-gull" transform="translate(353 55) scale(.9)"/>
    </g>
    <!-- Eastern headland and tiled shells. -->
    <g>
      <path d="M474 231l46-40h241l28 40z" fill="#634c3e"/>
      <use href="#pl-sail" transform="translate(555 206) scale(.62)"/>
      <use href="#pl-sail" transform="translate(737 208) scale(-.74 .74)"/>
      <use href="#pl-sail" transform="translate(666 206) scale(.83 .94)"/>
      <use href="#pl-sail" transform="translate(607 206) scale(1.05)"/>
      <use href="#pl-sail" transform="translate(658 206) scale(-.68 .83)"/>
      <use href="#pl-sail" transform="translate(705 208) scale(-.7 .58)"/>
      <path fill="#e0a56e" d="M491 219h90l14-16h147l14 15h32v13H473z"/>
      <path d="M480 224h309m-285-9h73m-33-5h38m36 5h130" stroke="#f6d494" stroke-width="3"/>
      <path d="M444 236l25-7h331v9z" fill="#69483c"/>
    </g>
    <path d="M0 236h800v194H0z" fill="url(#pl-water)"/>
    <g fill="#245f63" opacity=".7">
      <path d="M0 237h312l-77 6-97 4 103 4-17 3-174-1 60 6H0zm800 0H460l58 5 123-1-45 7h204z"/>
      <path d="M0 295l184 8-184 6zm800-15l-140 5 140 4zM0 413l69-8 137 3 108 8-173-2-66 10zm800-39l-28 7-112-4-45 6 134 5 51-5z"/>
    </g>
    <g fill="#ffe8ac" opacity=".83">
      <path d="M302 240l80-2 67 1-60 5-82 3 18 3 78 1-35 4 93 5-123-2-39 8 69-2 59 3-2 3-133 4 33 4 82-3 57 7-130 3-63 5 67 3 90-4 56 6-157 2-68 9 67 4 51-6 50 4-73 7-47-3z"/>
      <path d="M270 333l80-8 75 6-25 3-64-1-70 5zm4 32l103-6 63 5-91-1-112 7zm48 18l26-4 60 2 27 4-66-3zM75 276l67-3 53 3zm406 17l173-3-51 5zm207-23l41-2 63 4z"/>
    </g>
    <g class="pl-ripples" stroke="#bde5d1" stroke-width="3" fill="none" stroke-linecap="round">
      <path d="M14 333l75-4 34 3m-86 40l83 2 72-6 35 3m-105 24l74-3 33 4m288-86l74-4 40 2m39 9l51 2 85-6m-237 45l26-2 52 3 79-4m-205 45l69-5 111 6m-376 7l86-6 72 2"/>
    </g>
    <g class="pl-ferry">
      <path d="M-218 3l127-3 115 3-90 3-182 7 37-5-124-2z" fill="#ceedd9"/>
      <path d="M-96-27Q-82 5-65 6H66Q87-2 97-27L0-22z" fill="#154f47"/>
      <path d="M-94-25Q0-13 94-25" stroke="#f4c55b" stroke-width="4" fill="none"/>
      <rect x="-77" y="-45" width="154" height="20" fill="#ffc24b"/>
      <path d="M-72-42h144v14H-72z" fill="url(#pl-windows)"/>
      <path d="M-85-46H85" stroke="#173e3f" stroke-width="5"/>
      <path d="M-70-49v-17H67v17z" fill="#ffca53"/>
      <path d="M-65-65H65v13H-65z" fill="url(#pl-windows)"/>
      <path d="M-73-67H73" stroke="#285756" stroke-width="5"/>
      <path d="M-31-69v-13h18v13" fill="#e18936"/>
      <path d="M-31-78v-6h18v6" fill="#163f3e"/>
      <path d="M-1-69v-29m-9 11H9" stroke="#123938" stroke-width="2"/>
      <path d="M0-98l-19 6 19 3z" fill="#e26531"/>
      <path d="M-79-24v-20M79-24v-20" stroke="#fff0b1" stroke-width="3"/>
      <path d="M-117 4l67-2 13 4 46-3 49 1 24-8 10 5 13-3-31 12L-8 7l-92 2z" fill="#fdf3ce"/>
    </g>
  </svg>`
}

const unmount = new WeakMap()
const clock = (ms) => '0:' + String(Math.floor(ms / 1000)).padStart(2, '0')

// Use the supplied video's clock for footage and a separate, longer timeline
// for the animated explanation. Remounting cleans up both playback modes.
export function mountPipeline(container, recording) {
  unmount.get(container)?.()
  const video = recording?.video
  const stages = video ? recordingSteps : illustratedSteps
  const stepTime = 5200
  const duration = video ? Math.round(recording.seconds * 1000) : stepTime * stages.length
  const cut = video ? recording.split * 1000 : null
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const controller = new AbortController()
  const { signal } = controller
  const controlName = video ? 'goma fire ritual video' : 'data collection animation'

  container.innerHTML = `<div class="pl-grid">
    <figure class="pl-player ${video ? 'pl-recording' : 'pl-illustrated'}">
      <div class="pl-stage">
        <div data-reference="australia">${video ? '' : harbour()}</div>
        <span class="pl-stamp">${video ? 'Japan · Real footage' : 'Australia · Illustration'}</span>
      </div>
      <div class="pl-strip"${video ? ` style="grid-template-columns: ${cut}fr ${duration - cut}fr"` : ''}>
        ${
          video
            ? `<div><b>Opening</b></div>
             <div><b>Ending</b></div>`
            : `<div><b>Opening</b><span>A ferry leaves the bridge behind.</span></div>
             <div><b>Ending</b><span>It passes the Opera House.</span></div>`
        }
      </div>
      <div class="pl-controls">
        <button type="button" class="pl-play"></button>
        <input type="range" min="0" max="${duration}" step="100" value="0" aria-label="Seek through the ${controlName}">
        <span class="pl-time" aria-hidden="true"></span>
      </div>
    </figure>
    <div class="pl-steps" role="group" aria-label="Jump to a step in data collection">
      ${stages
        .map(
          ([name, text], index) => `<button type="button" class="pl-step">
        <span class="pl-num">${index + 1}</span>
        <span><strong>${name}</strong><span>${text}</span></span>
      </button>`,
        )
        .join('')}
    </div>
  </div>`

  const player = container.querySelector('.pl-player')
  const play = container.querySelector('.pl-play')
  const time = container.querySelector('.pl-time')
  const slider = container.querySelector('input')
  const ferry = container.querySelector('.pl-ferry')
  const ripples = container.querySelector('.pl-ripples')
  const birds = container.querySelector('.pl-birds')
  const buttons = [...container.querySelectorAll('.pl-step')]
  let elapsed = 0,
    previous = 0,
    animation = 0,
    active = -1,
    lastSecond = -1
  let ready = !video,
    visible = false,
    playing = !reduce.matches

  if (video) {
    video.muted = true
    video.playsInline = true
    video.loop = false
    video.controls = false
    video.setAttribute('aria-label', recording.title)
    container.querySelector('[data-reference]').append(video)
    // Under each half, the annotator's own description of it in quotes, then its English translation.
    container.querySelectorAll('.pl-strip > div').forEach((half, i) => {
      const quote = document.createElement('span')
      quote.lang = 'ja'
      quote.textContent = `“${[recording.opening, recording.ending][i]}”`
      const english = document.createElement('span')
      english.className = 'pl-english'
      english.textContent = [recording.openingEnglish, recording.endingEnglish][i]
      half.append(quote, english)
    })
    const credit = document.createElement('figcaption')
    credit.append(recording.title + ' · ')
    if (recording.source) {
      const source = document.createElement('a')
      source.href = recording.source
      source.textContent = recording.credit
      source.target = '_blank'
      source.rel = 'noopener noreferrer'
      credit.append(source)
    } else credit.append(recording.credit)
    player.append(credit)

    video.addEventListener(
      'ended',
      () => {
        elapsed = duration
        playing = false
        paint()
        sync()
      },
      { signal },
    )
    video.addEventListener(
      'pause',
      () => {
        if (playing && visible && !document.hidden && video.paused && !video.ended) {
          playing = false
          sync()
        }
      },
      { signal },
    )
  }

  function drawFerry(step) {
    // Play the complete shot, then revisit the cut and the two descriptions.
    const progress = elapsed / stepTime - step
    const path = step === 1 ? 0.34 + 0.32 * progress : progress
    const sway = elapsed / 430
    ferry.setAttribute(
      'transform',
      `translate(${122 + 565 * path} ${330 + Math.sin(sway) * 2.7}) rotate(${Math.sin(sway - 0.5) * 1.4})`,
    )
    ripples.setAttribute('transform', `translate(${12 * Math.sin(sway / 3)} 0)`)
    birds.setAttribute('transform', `translate(${elapsed / 83} ${6 * Math.cos(sway / 2)})`)
    return path
  }

  function paint() {
    // Spotlight the cut for a second on either side of the exact split.
    const step = video
      ? elapsed < cut - 1000
        ? 0
        : elapsed < cut + 1000
          ? 1
          : 2
      : Math.min(stages.length - 1, Math.floor(elapsed / stepTime))
    const second = Math.floor(elapsed / 1000)
    if (active !== step || lastSecond !== second) {
      lastSecond = second
      time.textContent = clock(elapsed)
      slider.setAttribute('aria-valuetext', `${stages[step][0]}, ${second} seconds`)
    }
    if (active !== step) {
      active = step
      player.dataset.step = step
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === step))
    }
    const position = video ? elapsed / duration : drawFerry(step)
    player.style.setProperty('--pl-head', position * 100 + '%')
    slider.value = elapsed
    slider.style.setProperty('--played', (elapsed / duration) * 100 + '%')
  }

  function frame(now) {
    if (video) elapsed = Math.min(duration, video.currentTime * 1000)
    else if (previous) elapsed = Math.min(duration, elapsed + Math.min(100, now - previous))
    previous = now
    paint()
    if (elapsed < duration) animation = requestAnimationFrame(frame)
    else {
      playing = false
      sync()
    }
  }

  function sync() {
    cancelAnimationFrame(animation)
    previous = 0
    if (ready && playing && visible) {
      if (video?.paused) {
        video.play().catch((error) => {
          if (signal.aborted || error.name === 'AbortError') return
          playing = false
          sync()
        })
      }
      animation = requestAnimationFrame(frame)
    } else video?.pause()
    const label = playing ? 'Pause' : elapsed >= duration ? 'Replay' : 'Play'
    play.innerHTML = `<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${icons[label]}</svg>${label}`
    play.setAttribute('aria-label', label + ' ' + controlName)
  }

  function seek(t) {
    elapsed = t
    playing = false
    if (video && ready) video.currentTime = t / 1000
    paint()
    sync()
  }

  play.onclick = () => {
    if (elapsed >= duration) seek(0)
    playing = !playing
    sync()
  }
  // The middle still lands exactly on the opening/ending boundary.
  const stills = video ? [0, cut, duration * 0.85] : [0.16, 1.5, 2.84].map((n) => n * stepTime)
  buttons.forEach((b, i) => {
    b.onclick = () => seek(stills[i])
  })
  slider.oninput = () => seek(+slider.value)
  reduce.addEventListener(
    'change',
    () => {
      if (reduce.matches) seek(elapsed)
    },
    { signal },
  )
  function prepare() {
    recording.prepare(signal, () => {
      ready = true
      // A viewer may have selected the five-second cut while metadata loaded.
      if (elapsed) video.currentTime = elapsed / 1000
      sync()
    })
  }
  watchPlayback(video || container.querySelector('.pl-stage'), {
    signal,
    threshold: 0.25,
    prepare: video ? prepare : undefined,
    onChange(shown) {
      visible = shown
      sync()
    },
  })
  unmount.set(container, () => {
    controller.abort()
    cancelAnimationFrame(animation)
    if (video) releaseVideo(video)
  })
  paint()
  sync()
}
