import { loop, outOfTen, since } from './koi'
import type { Patch, Pond } from './koi'
import { scatter, water } from './ponds'

// The pond frozen over: penguins waddle on the ice where koi would swim.

const none = () => ''
const INK = '#16324a'
const each = (count: number, draw: (i: number) => string) => Array.from({ length: count }, (_, i) => draw(i)).join('')

type Wear = { scarf: string } | 'emperor'

/** A round penguin facing us, about 56 tall, its feet at 0,0. */
const figure = (wear: Wear, at: number) => {
  const side = (flip: number, lag: number) =>
    `<g transform="scale(${flip} 1)"><path class="flap" style="${since(at, 4.8)}" d="M15 -36C24 -31 29 -18 26 -13C22 -11 17 -17 15 -23Z" fill="#1f2d40"/>` +
    `<path class="step" style="${since(at + lag, 2.4)}" d="M4 -4C8 -6 15 -4 17 0C16 2 14 2 12.500 1Q10.500 3 8.500 1Q6 3 4 1C2 0 2 -3 4 -4Z" fill="#f2a33a" stroke="#d9852a" stroke-width="0.800"/></g>`
  return (
    `${side(1, 0)}${side(-1, 1.2)}` +
    '<path d="M0 -57C12 -57 17 -43 19.500 -29C23 -11 19 -2 0 -2C-19 -2 -23 -11 -19.500 -29C-17 -43 -12 -57 0 -57Z" fill="#2b3a4f"/>' +
    (wear === 'emperor' ? '<path d="M12 -45C17 -40 19 -31 17 -26L11 -30ZM-12 -45C-17 -40 -19 -31 -17 -26L-11 -30Z" fill="#f4b63f"/>' : '') +
    '<path d="M0 -43C3 -49 12 -48 14 -38C17 -25 18 -6 8 -5.500H-8C-18 -6 -17 -25 -14 -38C-12 -48 -3 -49 0 -43Z" fill="#ffffff"/>' +
    (wear === 'emperor' ? '<path d="M-14.800 -27Q0 -19 14.800 -27L15.600 -20Q0 -11 -15.600 -20Z" fill="#f9dc92"/>' : '') +
    `<g class="blink" style="${since(at, 7)}"><circle cx="-7" cy="-37" r="2.500" fill="#1b2431"/><circle cx="7" cy="-37" r="2.500" fill="#1b2431"/><circle cx="-6.200" cy="-37.900" r="0.800" fill="#ffffff"/><circle cx="7.800" cy="-37.900" r="0.800" fill="#ffffff"/></g>` +
    '<path d="M-3.200 -35.500Q0 -37.500 3.200 -35.500L0 -31Z" fill="#f2a33a" stroke="#f2a33a" stroke-width="1.200" stroke-linejoin="round"/>' +
    (wear === 'emperor'
      ? ''
      : `<path d="M5 -22L13 -23L14.500 -8L7 -7Z" fill="${wear.scarf}"/><path d="M7.500 -10.500L14 -11.500" stroke="#ffffff" stroke-width="1.500" opacity="0.6"/><path d="M-19.500 -29Q0 -21 19.500 -29L21 -23Q0 -14 -21 -23Z" fill="${wear.scarf}"/>`)
  )
}

/** `count` places evenly spaced along a loop's path, each with the way it heads there. */
const along = (path: string, count: number) => {
  const n = (path.match(/-?[\d.]+/g) ?? []).map(Number)
  const points: { x: number; y: number; at: number }[] = [{ x: n[0]!, y: n[1]!, at: 0 }]
  for (let c = 2; c + 5 < n.length; c += 6) {
    const from = points.at(-1)!
    for (let step = 1; step <= 24; step++) {
      const t = step / 24
      const mix = (a: number, k: number) => a * (1 - t) ** 3 + 3 * n[c + k]! * t * (1 - t) ** 2 + 3 * n[c + k + 2]! * t * t * (1 - t) + n[c + k + 4]! * t ** 3
      const [x, y, last] = [mix(from.x, 0), mix(from.y, 1), points.at(-1)!]
      points.push({ x, y, at: last.at + Math.hypot(x - last.x, y - last.y) })
    }
  }
  const whole = points.at(-1)!.at
  return Array.from({ length: count }, (_, i) => {
    const next = Math.max(1, points.findIndex(point => point.at >= (whole * i) / count))
    const [a, b] = [points[next - 1]!, points[next]!]
    const k = ((whole * i) / count - a.at) / (b.at - a.at)
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, turn: Math.atan2(b.y - a.y, b.x - a.x) }
  })
}

const PRINTS = 20
const FINE = 8
/**
 * Footprints round the loop, which fade in a while. The penguin is drawn upright,
 * so a print made under it would show below its feet as if it lay ahead. Each one
 * waits until the penguin's feet have moved off it to either side.
 */
const footprints = (path: string, at: number, lap: number, size: number) => {
  const places = along(path, PRINTS * FINE)
  const clear = 15 * size
  const prints = Array.from({ length: PRINTS }, (_, i) => {
    const { x, y, turn } = places[i * FINE]!
    let wait = 1
    while (wait < places.length && Math.abs(places[(i * FINE + wait) % places.length]!.x - x) < clear) wait++
    const foot = (i % 2 ? 5 : -5) * size
    const place = `${(x - Math.sin(turn) * foot).toFixed(1)} ${(y + Math.cos(turn) * foot).toFixed(1)}`
    const shown = lap * (2 - (i * FINE + wait) / places.length)
    return `<path class="print" opacity="0" style="animation-duration:${lap}s;${since(at + shown, lap)}" transform="translate(${place}) rotate(${Math.round((turn * 180) / Math.PI)})" d="M4 -3L-3 0L5 0M-3 0L4 3"/>`
  })
  return `<g fill="none" stroke="#5d8dab" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round">${prints.join('')}</g>`
}

/** A penguin waddling round its patch, always facing us. */
const penguin = ({ x, dx, y, w, h, lap, isClockwise }: Patch, i: number, seconds: number, wear: Wear, size: number) => {
  const at = seconds + i * 17
  // With motion off it rests where its lap has got to.
  const rest = (((at % lap) / lap) * 100).toFixed(1)
  const path = loop(w, h, isClockwise)
  return (
    `<svg x="${x}" y="${y}" overflow="visible"><g transform="translate(${dx} 28)">${footprints(path, at, lap, size)}<g class="roam" style="offset-path:path('${path}');offset-distance:${rest}%;animation-duration:${lap}s;${since(at, lap)}"><g transform="scale(${size})">` +
    '<ellipse cy="10" rx="13" ry="9" fill="#5f8aa8" opacity="0.14"/><ellipse cy="1" rx="22" ry="4.500" fill="#4f7894" opacity="0.28"/>' +
    `<g class="waddle" style="${since(at, 2.4)}">${figure(wear, at)}</g></g></g></g></svg>`
  )
}

const SCARVES = ['#d8483f', '#2f8f7a', '#e0a02c', '#7a5bb5']

const FLAKE_ARM = 'M0 0V-20M0 -8L-5 -13M0 -8L5 -13M0 -14L-4 -18M0 -14L4 -18'
export const snowflake = (size: number, color: string, width = 2) =>
  `<g transform="scale(${size})" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round">${each(6, i => `<path d="${FLAKE_ARM}" transform="rotate(${i * 60})"/>`)}</g>`

// A slab of ice 39 in radius, its cut edge showing below.
const SLAB = 'M-38 -6L-25 -27L-2 -35L22 -30L38 -10L35 12L16 27L-10 29L-32 18Z'
const slab = (cx: number, cy: number, r: number) =>
  `<g transform="translate(${cx} ${cy}) scale(${(r / 39).toFixed(3)})" stroke-linejoin="round"><path d="${SLAB}" transform="translate(0 7)" fill="#7fabc6" stroke="#7fabc6" stroke-width="3"/><path d="${SLAB}" fill="#f6fbfe" stroke="#f6fbfe" stroke-width="3"/><path d="M-20 -14L-6 -22M-24 -4L-16 -9" stroke="#cfe2ee" stroke-width="2.500" stroke-linecap="round"/></g>`

const pine = (x: number, y: number, size: number) =>
  `<g transform="translate(${x} ${y}) scale(${size})"><path d="M-2 0H2V7H-2Z" fill="#6b4a3a"/><path d="M0 -34L10 -18H-10ZM0 -25L13 -9H-13ZM0 -15L16 2H-16Z" fill="#3d7a68"/><path d="M0 -34L5 -26Q0 -23 -5 -26ZM-8 -13L0 -25L8 -13Q0 -9 -8 -13Z" fill="#ffffff"/></g>`
const SNOWMAN =
  '<ellipse cy="16" rx="15" ry="4" fill="#b7d0df"/><circle cy="5" r="12" fill="#ffffff" stroke="#b7d0df"/><circle cy="-12" r="8.500" fill="#ffffff" stroke="#b7d0df"/><path d="M-8 -6Q0 -2 8 -6L8.500 -3Q0 1.500 -8.500 -3Z" fill="#d8483f"/><circle cx="-3" cy="-14" r="1.300" fill="#26384f"/><circle cx="3" cy="-14" r="1.300" fill="#26384f"/><path d="M0 -12L8 -10.500L0 -9.500Z" fill="#f0953a"/><circle cy="3" r="1.200" fill="#26384f"/><circle cy="8" r="1.200" fill="#26384f"/><path d="M-7 -19H7M-4.500 -19V-26H4.500V-19Z" fill="#26384f" stroke="#26384f" stroke-width="2"/>'

const ROWS = [4, 3, 2, 1]
/** An igloo of ten blocks, laid from the bottom up as context fills. */
const igloo = (percent: number) => {
  const [cx, base, w, h] = [-84, 136, 78, 92]
  const laid = outOfTen(percent)
  const height = [0, 0.3, 0.58, 0.83, 1]
  const half = (t: number) => w * Math.sqrt(Math.max(0, 1 - t * t))
  let n = 0
  const blocks = ROWS.map((count, row) => {
    const [low, high] = [height[row]!, height[row + 1]!]
    const y = (t: number) => (base - h * t).toFixed(1)
    const middle = (low + high) / 2
    return each(count, i => {
      const at = (t: number, k: number) => (cx + half(t) * ((2 * k) / count - 1)).toFixed(1)
      // Sides bow with the dome.
      const side = (k: number) => (cx + (half(middle) * 2 - (half(low) + half(high)) / 2) * ((2 * k) / count - 1)).toFixed(1)
      const isLaid = n++ < laid
      const look = isLaid
        ? `fill="${percent >= 90 ? '#f6b8a4' : (row + i) % 2 ? '#ffffff' : '#edf6fb'}" stroke="#7fabc6" stroke-width="2"`
        : 'fill="none" stroke="#86aec6" stroke-width="1.200" stroke-dasharray="4 4"'
      return `<path d="M${at(low, i)} ${y(low)}Q${side(i)} ${y(middle)} ${at(high, i)} ${y(high)}L${at(high, i + 1)} ${y(high)}Q${side(i + 1)} ${y(middle)} ${at(low, i + 1)} ${y(low)}Z" stroke-linejoin="round" ${look}/>`
    })
  }).join('')
  return (
    `<ellipse cx="${cx - 8}" cy="${base + 2}" rx="104" ry="10" fill="#ffffff" opacity="0.75"/>${blocks}` +
    `<path d="M${cx - 98} ${base + 3}V${base - 14}A20 22 0 0 1 ${cx - 58} ${base - 14}V${base + 3}Z" fill="#f6fbfe" stroke="#7fabc6" stroke-width="2"/><path d="M${cx - 91} ${base + 3}V${base - 12}A13 15 0 0 1 ${cx - 65} ${base - 12}V${base + 3}Z" fill="#33566f"/>`
  )
}

const CRACKS: [string, string, string][] = [
  ['22%', '24%', 'M0 0L34 18L52 8L96 30M34 18L28 52L44 74M52 8L60 -20'],
  ['86%', '64%', 'M0 0L-30 22L-26 48L-58 70M-30 22L-66 14M0 0L26 -18L60 -12'],
  ['50%', '44%', 'M0 0L46 -22L92 -10L130 -34M46 -22L40 -58M92 -10L108 24L96 50'],
  ['27%', '82%', 'M0 0L38 -12L60 6L104 0M38 -12L48 -40M60 6L54 30'],
  ['70%', '16%', 'M0 0L-38 14L-60 2L-98 22M-38 14L-34 40'],
]
const FLAKES: [number, string][] = [
  [276, '20%'], [450, '16%'], [410, '37%'], [488, '52%'], [300, '68%'], [470, '74%'], [420, '95%'], [640, '4%'], [900, '3%'],
  [-226, '20%'], [-36, '25%'], [-190, '57%'], [-30, '66%'], [-232, '74%'], [-50, '86%'], [-160, '4%'],
]

export const WINTER: Pond = {
  strong: INK,
  words: '#264860',
  ground:
    water('#e3f0f7', '#b4d0e0') +
    '<g fill="#ffffff" opacity="0.28"><svg x="18%" overflow="visible"><path d="M160 0H260L-60 1600H-160Z"/></svg><svg x="76%" overflow="visible"><path d="M180 0H230L-90 1600H-140ZM260 0H275L-45 1600H-60Z"/></svg></g>' +
    `<g fill="none" stroke-linejoin="round" stroke-linecap="round">${CRACKS.map(([x, y, d]) => `<svg x="${x}" y="${y}" overflow="visible"><path d="${d}" transform="translate(0 1.500)" stroke="#8fb4ca" stroke-width="1.200"/><path d="${d}" stroke="#ffffff" stroke-width="1.500"/></svg>`).join('')}</g>` +
    '<svg y="100%" width="100%" height="44" overflow="visible"><svg y="-44" width="100%" height="44" viewBox="0 0 1000 44" preserveAspectRatio="none"><path d="M0 14C120 -6 220 34 380 24S640 4 760 22S930 26 1000 6V44H0Z" fill="#ffffff" opacity="0.8"/></svg></svg>',
  extraStyle: `.roam{offset-rotate:0deg;animation:swim 50s linear infinite}
.waddle{animation:waddle 1.2s ease-in-out infinite alternate}
.step{animation:step 1.2s ease-in-out infinite alternate}
.flap{transform-origin:16px -34px;animation:flap 2.4s ease-in-out infinite alternate}
.print{animation:print 50s linear infinite}
.blink{transform-origin:0 -37px;animation:blink 7s linear infinite}
.snow{animation:snow 14s linear infinite}
@keyframes waddle{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
@keyframes step{from{transform:translateY(0)}to{transform:translateY(-2px)}}
@keyframes flap{from{transform:rotate(3deg)}to{transform:rotate(-12deg)}}
@keyframes print{0%{opacity:0}1.2%{opacity:0.85}10%{opacity:0.7}32%,100%{opacity:0}}
@keyframes blink{0%,96%,100%{transform:scaleY(1)}98%{transform:scaleY(0.1)}}
@keyframes snow{0%{transform:translate(-6px,-60px);opacity:0}15%{opacity:1}50%{transform:translate(8px,0)}85%{opacity:1}100%{transform:translate(-4px,60px);opacity:0}}
`,
  // Ice doesn't ripple.
  rippleLine: 'none',
  ping: 'none',
  ring: '#2f7fae',
  track: '#a3c4d7',
  heart: `<g transform="translate(36 0)">${snowflake(0.9, '#ffffff', 2.4)}</g>`,
  leaf: '',
  vein: '',
  fish: [],
  swimmer: (patch, i, seconds) => penguin({ ...patch, h: 14 }, i, seconds, { scarf: SCARVES[i % SCARVES.length]! }, 1),
  pad: slab,
  underPad: none,
  overPad: (cx, cy, r, i) =>
    i === 0
      ? pine(cx - 9, cy + 2, (r / 36) * 0.95) + pine(cx + 12, cy + 9, (r / 36) * 0.7)
      : `<g transform="translate(${cx} ${(cy - r * 0.15).toFixed(1)}) scale(${(r / 38).toFixed(2)})">${i === 1 ? SNOWMAN : pine(0, 4, 1)}</g>`,
  gauge: igloo,
  lead: seconds => penguin({ x: '100%', dx: -100, y: '24%', w: 44, h: 6, lap: 44, isClockwise: true }, 5, seconds, 'emperor', 1.2),
  adrift: seconds =>
    scatter(i => `<circle class="snow" style="animation-duration:${12 + (i % 5) * 2}s;${since(seconds + i * 3.7, 12 + (i % 5) * 2)}" r="${1.8 + (i % 3) * 0.7}" fill="#ffffff"/>`, FLAKES),
}
