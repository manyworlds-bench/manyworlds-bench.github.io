// Original diagrams of the requested actions. Neither scene depicts a model output.
const repeat = (n, render) => Array.from({ length: n }, (_, i) => render(i)).join('')
const amount = (x) => Math.min(1, Math.max(0, x))
const ease = (x) => amount(x) ** 2 * (3 - 2 * amount(x))
const slide = (node, x, y, angle = 0) =>
  node.setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`)

const tea = `
<svg viewBox="0 0 560 336" role="img" aria-label="Illustration of a bamboo scoop dropping matcha into a tea bowl and tapping the rim twice.">
  <defs>
    <linearGradient id="mw-glaze">
      <stop stop-color="#28483f"/><stop offset=".22" stop-color="#40796a"/>
      <stop offset=".62" stop-color="#22594f"/><stop offset="1" stop-color="#0e3534"/>
    </linearGradient>
    <linearGradient id="mw-jar">
      <stop stop-color="#6b2a19"/><stop offset=".18" stop-color="#b65331"/>
      <stop offset=".85" stop-color="#75281a"/><stop offset="1" stop-color="#4c221c"/>
    </linearGradient>
    <linearGradient id="mw-shade" x1="0" y1="0" x2=".85" y2="1">
      <stop stop-color="#fff5d8"/><stop offset="1" stop-color="#eac38c"/>
    </linearGradient>
    <pattern id="mw-fans" width="40" height="20" patternUnits="userSpaceOnUse">
      ${repeat(4, (i) => `<path d="M${i * 3} 20a${20 - i * 3} ${20 - i * 3} 0 0 1 ${40 - i * 6} 0" stroke="#eab866" stroke-width="1.1" fill="none"/>`)}
    </pattern>
    <clipPath id="mw-bowl"><path d="M162 210Q287 166 411 210Q387 302 337 304H228Q172 281 162 210Z"/></clipPath>
  </defs>
  <rect width="560" height="336" fill="url(#mw-shade)"/>
  <circle cx="130" cy="59" r="39" fill="#ec8550"/>
  <path d="M0 103Q39 117 61 109T145 93L216 64 259 80 300 64 462 125 560 130V210H0" fill="#bfc6a0"/>
  <path d="M0 73Q50 83 88 112T174 129Q242 115 290 119T431 89L560 94V210H0" fill="#90a889"/>
  <path d="M0 163Q35 142 101 150T282 145Q378 128 425 118T560 118V205H0" fill="#5a8876"/>
  <path d="M88 31H156M40 53H121M142 59H195M175 109H223" stroke="#fff6d4" stroke-linecap="round" stroke-width="3" opacity=".74"/>
  <path d="M0 0H36V182H0M518 0H560V182H518" fill="#d39e5e"/>
  <path d="M0 0H24V182H0M536 0H560V182H536M0 175H560V193H0" fill="#815133"/>
  <path d="M0 183H560V336H0" fill="#edbc80"/>
  <path d="M0 187H560V204H0ZM0 222H560L390 336H0" fill="#ffd89b"/>
  <path d="M0 204H560M0 237H560M0 289H560M0 327H560" stroke="#cb8e54"/>
  <path d="M12 211H145M2 216H55M25 285H136M70 311H248M10 314H157M402 209H538M397 316H553M452 319H512" stroke="#d9a567" stroke-width="2" stroke-linecap="round"/>
  <path d="M64 266H447L560 304H258L167 271Z" fill="#9d583e" opacity=".21"/>
  <!-- A turned bamboo whisk with separate tines. -->
  <ellipse cx="93" cy="266" rx="63" ry="11" fill="#975532" opacity=".34"/>
  <g transform="translate(92 0)">
    <path d="M-16 190L-18 112Q0 105 18 112L16 190" fill="#bd7738"/>
    <path d="M-11 189L-13 111H3L1 189" fill="#ffe3a0"/>
    <path d="M-18 148Q0 152 18 148V154Q0 158 -18 154" fill="#84502b"/>
    <ellipse cy="111" rx="18" ry="4.5" fill="#ffdf98"/>
    <ellipse cy="111" rx="14" ry="2.2" fill="#764527"/>
    <path d="M-16 190C-22 217 -55 234 -47 261Q0 280 47 261C55 234 22 217 16 190" fill="#a8612e"/>
    ${repeat(23, (i) => {
      const u = Math.sin(((i - 11) * Math.PI) / 22)
      return `<path d="M${u * 16} 186C${u * 18} 214 ${u * 60} 235 ${u * 47} ${270 - u * u * 9}q${-u * 3} 2 ${-u * 6} -3" stroke="${i < 13 ? '#ffe3a0' : '#e6a953'}" fill="none" stroke-width="2.9"/>`
    })}
    <path d="M-17 189Q0 193 17 189" stroke="#34291e" fill="none" stroke-width="6"/>
  </g>
  <!-- Tea caddy -->
  <ellipse cx="498" cy="267" rx="84" ry="13" fill="#a36035" opacity=".43"/>
  <path d="M427 174H532L531 251Q531 270 479 270T428 251Z" fill="url(#mw-jar)"/>
  <path d="M428 189C438 198 519 200 531 188M430 250C445 264 517 261 530 249" stroke="#ffbf63" stroke-width="2" fill="none"/>
  <ellipse cx="479.5" cy="174" rx="52.5" ry="12" fill="#391e16" stroke="#c37149" stroke-width="3"/>
  <path d="M439 178Q479 163 519 178Q480 190 439 178" fill="#809139"/>
  <path d="M461 241Q468 220 505 205M471 225Q449 227 446 204Q463 204 471 225M476 225Q498 220 504 236Q485 241 476 225M478 219Q470 198 490 201Q491 209 478 219" fill="#eaba69"/>
  <ellipse cx="293" cy="302" rx="130" ry="16" fill="#a76133" opacity=".32"/>
  <path d="M237 280H337L332 304Q298 319 242 306Z" fill="#193833"/>
  <path d="M162 210C172 272 194 301 285 301S405 266 412 210" fill="url(#mw-glaze)"/>
  <g clip-path="url(#mw-bowl)">
    <path d="M164 237Q178 276 253 286T408 258" stroke="#103731" stroke-width="19" opacity=".41" fill="none"/>
    <path d="M181 232Q185 255 202 264L197 245Z" fill="#a3be95"/>
    <path d="M184 245Q296 294 400 241L405 207H179Z" fill="url(#mw-fans)" opacity=".86"/>
    <path d="M183 250Q299 298 408 237M188 256Q298 304 404 244" fill="none" stroke="#deb571" stroke-width="2"/>
  </g>
  <ellipse cx="287" cy="210" rx="125" ry="28" fill="#112f2c" stroke="#f8d086" stroke-width="4"/>
  <ellipse cx="287" cy="212" rx="118" ry="23" fill="#48766a"/>
  <path d="M183 212Q285 168 393 213Q284 189 183 212" fill="#265149"/>
  <g data-art="mound">
    <ellipse rx="52" ry="8" fill="#2d5841"/>
    <path d="M-40 0Q-16 -13 -5 -15T39 0Q0 8 -40 0" fill="#809922"/>
    <path d="M-40 0Q-16 -13 -5 -15T12 -12L-14 2Z" fill="#b3bf43"/>
  </g>
  <g data-art="scoop">
    <!-- Coordinates are relative to the point of contact on the scoop. -->
    <path d="M430 -177L229 -107C202 -104 188 -101 168 -92L127 -68Q116 -61 123 -40Q132 -14 145 -16Q154 -17 154 -27Q170 -19 177 -31Q192 -26 198 -41Q215 -34 227 -48L254 -69L423 -92Z" fill="#cc7449"/>
    <path d="M134 -61Q151 -48 154 -27M158 -58Q173 -52 177 -31M178 -66Q193 -60 198 -41" fill="none" stroke="#974c2b" stroke-width="2"/>
    <path d="M0 -8Q8 -1 30 -9L235 -67Q241 -64 239 -59L33 -2Q7 6 0 -8" fill="#965323"/>
    <path d="M0 -12Q8 -6 29 -12L236 -69L238 -64L31 -6Q8 1 0 -12" fill="#ffd981"/>
    <path data-art="powder" d="M2 -11Q11 -20 21 -20T40 -14L17 -8Z" fill="#6a851e"/>
    <path d="M434 -176L246 -120Q194 -110 172 -100L134 -82L109 -51Q104 -41 114 -38Q127 -35 140 -52L159 -68L173 -64L157 -57Q140 -50 144 -38Q149 -28 166 -34L191 -44Q224 -41 241 -62L255 -75L430 -105Z" fill="#ed9c67"/>
    <path d="M162 -68L192 -70M194 -45Q200 -48 209 -65M141 -53L157 -67" fill="none" stroke="#bc6142" stroke-width="2"/>
    <path d="M146 -44Q159 -57 164 -43Q149 -34 146 -44" fill="#ffd1a3"/>
    <path d="M248 -131L268 -55L500 -102V-240Z" fill="#1b544b"/>
    <path d="M252 -126L270 -58" stroke="#f5dca1" stroke-width="7"/>
    <path d="M274 -148L299 -50L500 -105V-240Z" fill="url(#mw-fans)"/>
  </g>
  <g data-art="grain" fill="#889d2c">
    ${repeat(28, (i) => `<circle cx="${((i * 23) % 19) - 9}" cy="${((i * 13) % 29) - 14}" r="${1 + (i % 3)}"/>`)}
  </g>
  <path data-art="tap" d="M144 203L128 194M151 193L139 174M162 189L162 177" stroke="#a44423" stroke-width="4" fill="none" stroke-linecap="round"/>
</svg>`

// The scoop's tip is the pivot. The powder leaves once, before either impact.
function matchaMotion(part) {
  return (t) => {
    const pour = ease((t - 0.06) / 0.22)
    const reach = ease((t - 0.4) / 0.19) - ease((t - 0.82) / 0.16)
    const tap = Math.max(0, 1 - Math.min(Math.abs(t - 0.615), Math.abs(t - 0.794)) / 0.075)
    const x = 212 + 57 * pour - 107 * reach
    const y = 141 + 10 * pour + 25 * reach + tap * 34
    slide(
      part.scoop,
      x,
      y,
      -10 * ease((t - 0.22) / 0.1) + 10 * ease((t - 0.37) / 0.11) - 3 * reach + 4 * tap,
    )
    part.powder.setAttribute('opacity', 1 - ease((t - 0.26) / 0.05))
    slide(part.grain, 280, 140 + 78 * amount((t - 0.28) / 0.13) ** 2)
    part.grain.setAttribute('opacity', ease((t - 0.265) / 0.032) - ease((t - 0.398) / 0.03))
    part.mound.setAttribute('transform', `translate(280 224) scale(${ease((t - 0.37) / 0.065)})`)
    part.tap.setAttribute('opacity', ease((tap - 0.55) / 0.33))
  }
}

const pole = `
  <rect x="-40" y="11" width="650" height="16" fill="#7e4127" opacity=".4"/>
  <rect x="-40" y="-10" width="650" height="21" fill="url(#mw-cane)"/>
  <path d="M-40 -5H600M-40 7H600" stroke="#fff0a0" stroke-width="1" opacity=".6"/>
  ${repeat(
    6,
    (i) => `<g transform="translate(${11 + i * 106} 0)">
    <path d="M0 -11Q-4 2 0 11H6Q3 0 6 -11" fill="#40552d"/>
    <path d="M0 -9Q-4 2 0 9" stroke="#cfd47a" stroke-width="2" fill="none"/>
    <path d="M50 2H87M64 -1H103M11 4H36" stroke="#52692e" opacity=".6"/>
  </g>`,
  )}
`
// Silhouette drawn in local coordinates, with the heel on the floor at y=0.
const foot = `
  <path d="M-41 -235Q-28 -200 -27 -151Q-39 -108 -23 -59Q-15 -37 -22 -20Q-32 1 -5 0L20 -3Q34 -5 45 -1H70Q80 -3 76 -11Q73 -16 53 -18L26 -28Q13 -34 15 -52L22 -158L18 -240Z" fill="currentColor"/>
  <path d="M-41 -235Q-28 -200 -27 -151Q-39 -108 -23 -59Q-15 -37 -22 -20Q-32 1 -5 0L20 -3Q34 -5 45 -1H70L76 -7Q52 -5 41 -9L9 -11Q-14 -13 -12 -26C-1 -56 -26 -98 -6 -129Q-8 -159 14 -209Z" fill="#753828" opacity=".42"/>
  <path d="M5 -93Q8 -65 3 -55L10 -51L16 -106Z" fill="#ffc590" opacity=".72"/>
  <path d="M-3 -35Q4 -25 8 -31M48 -18L52 -14M62 -15Q70 -14 67 -6M56 -16Q63 -13 60 -6M-5 -10Q7 -7 22 -9" stroke="#93462e" stroke-width="1.7" fill="none" stroke-linecap="round"/>
  <path d="M70 -13Q79 -12 74 -8L69 -9Z" fill="#ffcca2"/>
`

const dance = `
<svg viewBox="0 0 560 336" role="img" aria-label="Illustration of a dancer stepping between two bamboo poles and jumping clear as the poles clap together.">
  <defs>
    <linearGradient id="mw-floor" x1=".1" y1="0" x2=".5" y2="1">
      <stop stop-color="#3f7868"/><stop offset=".5" stop-color="#87aa94"/><stop offset="1" stop-color="#bed2aa"/>
    </linearGradient>
    <linearGradient id="mw-cane" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#4e6031"/><stop offset=".17" stop-color="#cbca60"/><stop offset=".44" stop-color="#8b9a44"/><stop offset=".82" stop-color="#596931"/><stop offset="1" stop-color="#464923"/>
    </linearGradient>
    <linearGradient id="mw-folds">
      <stop stop-color="#202627" stop-opacity=".4"/><stop offset=".23" stop-color="#191a1b" stop-opacity="0"/>
      <stop offset=".4" stop-color="#101c1c" stop-opacity=".43"/><stop offset=".62" stop-color="#fff6d7" stop-opacity=".1"/>
      <stop offset=".65" stop-color="#141918" stop-opacity=".46"/><stop offset=".88" stop-color="#181f1d" stop-opacity="0"/>
      <stop offset="1" stop-color="#141517" stop-opacity=".63"/>
    </linearGradient>
    <pattern id="mw-woven" width="24" height="18" patternUnits="userSpaceOnUse">
      <path d="M0 9L12 0L24 9L12 18Z" fill="#fff0cd"/>
      <path d="M5 9L12 4L19 9L12 14Z" fill="#a62e26"/>
      <path d="M10 9H14" stroke="#ffd477" stroke-width="3"/>
    </pattern>
    <path id="mw-cloth" d="M-98 -95L-122 75Q-96 79 -61 77Q-40 87 -11 81L39 86L66 82L114 78L119 46L101 -100Z"/>
    <clipPath id="mw-hem"><use href="#mw-cloth"/></clipPath>
  </defs>
  <rect width="560" height="336" fill="url(#mw-floor)"/>
  <g transform="rotate(-4 280 192)">
    <path d="M-40 32H612M-40 99H612M-40 173H612M-40 253H612M-40 343H612M119 32L96 99M470 99L500 174M138 253L112 343M464 253L492 343" fill="none" stroke="#294e45" stroke-width="2" opacity=".44"/>
    <path d="M0 37H201M299 104H571M-20 178H405M235 258H581M75 59H264M45 62H185M365 139H425M406 143H476M101 225H278M340 310H476M28 316H176M343 314H386" stroke="#e1e7af" stroke-width="2" opacity=".56" stroke-linecap="round"/>
    <path d="M0 17L320 -58H-40V325L72 289L221 304L463 294L268 254L268 90Z" fill="#113e38" opacity=".26"/>
    <path d="M25 47L79 47L27 363H-34M449 28L503 28L600 338H530" fill="#863d2b"/>
    <path d="M29 47L66 47L7 369H-25M451 28L491 28L574 353H530" fill="#542f29"/>
    <ellipse data-art="shadowBack" cx="26" rx="68" ry="10" fill="#173530"/>
    <ellipse data-art="shadowFront" cx="26" rx="78" ry="11" fill="#18362c"/>
    <g data-art="rear">${pole}</g>
    <g data-art="back" color="#be6846">${foot}</g>
    <g data-art="near">${pole}</g>
    <g data-art="front" color="#e29159">${foot}</g>
    <g data-art="skirt">
      <use href="#mw-cloth" fill="#1b3739"/>
      <g clip-path="url(#mw-hem)">
        <path d="M-128 -70H145V5Q19 15 -131 2Z" fill="#b43429"/>
        <path d="M-130 -30Q0 -17 124 -29M-123 57Q-19 68 123 58" fill="none" stroke="#f8e5c3" stroke-width="13"/>
        <path d="M-133 -30Q0 -17 124 -29M-123 57Q-19 68 123 58" fill="none" stroke="#d95535" stroke-width="5"/>
        <path d="M-130 11Q0 25 122 12M-122 71Q0 84 122 70" fill="none" stroke="#f2b764" stroke-width="3"/>
        <rect x="-121" y="24" width="247" height="28" fill="#a3312e"/>
        <rect x="-121" y="27" width="247" height="23" fill="url(#mw-woven)"/>
        <path d="M-92 -72L-104 83L-89 76M34 -69L36 88L50 82M95 -69L97 80L111 79" fill="#152e2f" opacity=".48"/>
        <use href="#mw-cloth" fill="url(#mw-folds)"/>
      </g>
    </g>
    <g data-art="clap" stroke="#fff4cf" stroke-width="4" stroke-linecap="round" fill="none">
      <path d="M116 167L104 150M127 163V142M137 167L147 154M116 225L105 238M127 229V248M138 227L147 240"/>
      <path d="M423 165L412 148M434 164V147M446 165L455 151M424 224L413 238M435 226V248M446 225L455 239"/>
    </g>
  </g>
</svg>`

function danceMotion(part) {
  return (t) => {
    // Two beats on the floor, then a clap with the dancer's feet outside the poles.
    const beat = (t * 2) % 1
    const outside = ease((beat - 0.43) / 0.2) - ease((beat - 0.82) / 0.18)
    const close = ease((beat - 0.55) / 0.1) - ease((beat - 0.76) / 0.105)
    const lift =
      44 * Math.sin(Math.PI * amount((beat - 0.43) / 0.2)) +
      44 * Math.sin(Math.PI * amount((beat - 0.82) / 0.18))
    const skip = 16 * Math.sin(Math.PI * amount((beat - 0.12) / 0.19))
    const x = 208 + Math.sin(t * Math.PI * 2) * 32
    const gap = 82 - close * 71
    const rearY = 165 - outside * 48
    const nearY = 234 + outside * 60
    const angle = (lift + skip) * 0.35
    slide(part.rear, -18, 196 - gap - skip * 0.42)
    slide(part.near, 9, 196 + gap - skip * 0.42)
    slide(part.back, x, rearY - lift - skip, angle)
    slide(part.front, x + 83, nearY - lift - skip, angle)
    slide(
      part.skirt,
      x + 44,
      4 + outside * 12 - lift * 0.4 - skip * 0.42,
      -4 * Math.cos(t * Math.PI * 2),
    )
    slide(part.shadowBack, x, rearY + 4)
    slide(part.shadowFront, x + 83, nearY + 4)
    part.shadowBack.setAttribute('opacity', 0.42 - lift / 160)
    part.shadowFront.setAttribute('opacity', 0.48 - lift / 160)
    part.clap.setAttribute('opacity', amount(1 - Math.abs(beat - 0.657) / 0.055))
  }
}

// Each drawing has its own clock so it can be paused, stepped or replayed.
export function createDrawing(slot, type) {
  const isTea = type === 'matcha'
  slot.innerHTML = isTea ? tea : dance
  const parts = {}
  for (const el of slot.querySelectorAll('[data-art]')) parts[el.dataset.art] = el
  return isTea ? matchaMotion(parts) : danceMotion(parts)
}
