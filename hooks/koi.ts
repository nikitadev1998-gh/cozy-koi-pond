import type { Board } from '../types'
import { clip, contextLine, line, modelName, pin, short, statusLine, topModels, total } from './scene'

const FISH = 4
const INK = '#173a35'
const PAD_MAX = 36

/** What sets one pond apart from another. The layout is the same in all. */
export type Pond = {
  strong: string
  words: string
  /** Behind everything: definitions and the water. */
  ground: string
  extraStyle: string
  rippleLine: string
  ping: string
  ring: string
  track: string
  /** Drawn inside the weekly limit's ring, around 36,0. */
  heart: string
  leaf: string
  vein: string
  /** A color for the whole koi, its fins and spots, and the light it gives off. */
  fish: { body: string; fin: string; spot: string; glow?: string }[]
  /** What goes about on each subagent's patch, when it isn't a koi. */
  swimmer?: (patch: Patch, i: number, seconds: number) => string
  /** What stands for a model, when it isn't a lily pad. */
  pad?: (cx: number, cy: number, r: number) => string
  underPad: (cx: number, cy: number, r: number, i: number, seconds: number) => string
  overPad: (cx: number, cy: number, r: number, i: number, seconds: number) => string
  /** Context as a picture, below its two lines of text; the right gutter's edge is 0. */
  gauge: (percent: number, seconds: number) => string
  /** Claude itself, at the top right, while it works. */
  lead: (seconds: number) => string
  /** Small things adrift on the water. */
  adrift: (seconds: number) => string
}

const styleOf = (c: Pond) => `<style>
text{font-family:system-ui,sans-serif;font-size:12px}
.b{font-size:15px;font-weight:600;fill:${c.strong}}
.m{fill:${c.words}}
.swim{offset-rotate:auto;animation:swim 50s linear infinite}
.head{animation:head 2.6s ease-in-out infinite alternate}
.rear{animation:rear 2.6s ease-in-out infinite alternate}
.tail{animation:tail 2.6s ease-in-out infinite alternate}
.ring{animation:ring 24s ease-out infinite}
.rock{animation:rock 3.5s ease-in-out infinite alternate}
.bob{animation:bob 4.5s ease-in-out infinite alternate}
.paddle{animation:paddle 3.2s ease-in-out infinite alternate}
.wander{transform:rotate(-18deg);animation:wander 13s ease-in-out infinite alternate}
.arrive{animation:arrive 1.2s ease-out backwards}
.leave{animation:arrive 1.6s ease-in reverse}
@keyframes arrive{from{opacity:0}to{opacity:1}}
@keyframes rock{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
@keyframes bob{from{transform:translateY(-1.5px)}to{transform:translateY(2px)}}
@keyframes paddle{from{transform:rotate(-12deg)}to{transform:rotate(16deg)}}
@keyframes wander{from{transform:translate(-7px,3px) rotate(-26deg)}to{transform:translate(7px,-4px) rotate(-10deg)}}
@keyframes swim{from{offset-distance:0%}to{offset-distance:100%}}
@keyframes head{from{transform:rotate(-2deg)}to{transform:rotate(2deg)}}
@keyframes rear{from{transform:rotate(7deg)}to{transform:rotate(-7deg)}}
@keyframes tail{from{transform:rotate(11deg)}to{transform:rotate(-11deg)}}
@keyframes ring{0%{transform:scale(0.2);opacity:0}4%{opacity:0.9}22%,100%{transform:scale(1);opacity:0}}
${c.extraStyle}@media (max-width:1160px){.stats{display:none}}
</style>`

const PETAL = 'M0 -11C12 -22 11 -38 0 -49C-11 -38 -12 -22 0 -11Z'

// Each koi's own patch of water in the gutters beside the chat: its middle, the
// loop's half width and height, seconds a lap and way round.
const KOI = [
  { x: '0', dx: 336, y: '30%', w: 52, h: 34, lap: 52, isClockwise: true },
  { x: '100%', dx: -106, y: '62%', w: 54, h: 42, lap: 60, isClockwise: false },
  { x: '100%', dx: -100, y: '81%', w: 50, h: 40, lap: 47, isClockwise: true },
  { x: '0', dx: 338, y: '87%', w: 50, h: 30, lap: 56, isClockwise: false },
]
export type Patch = (typeof KOI)[number]
const SWAY = 2.6
const RIPPLE = 24

/** A closed, lopsided loop: smooth, but no two sides alike. */
export const loop = (w: number, h: number, isClockwise: boolean) => {
  const v = isClockwise ? 1 : -1
  const [l, low, high] = [w * 0.86, h * 0.8 * v, h * v]
  const k = 0.55
  const f = (n: number) => n.toFixed(1)
  return (
    `M${f(w)} 0C${f(w)} ${f(low * k)} ${f(w * k)} ${f(low)} 0 ${f(low)}` +
    `C${f(-l * k)} ${f(low)} ${f(-l)} ${f(low * k)} ${f(-l)} 0` +
    `C${f(-l)} ${f(-high * k)} ${f(-l * k)} ${f(-high)} 0 ${f(-high)}` +
    `C${f(w * k)} ${f(-high)} ${f(w)} ${f(-high * k)} ${f(w)} 0Z`
  )
}

// The scene is drawn afresh whenever a figure moves, which starts its animation
// over. Starting it as far in as the clock says keeps every koi where it was.
export const since = (seconds: number, period: number) => `animation-delay:-${(seconds % period).toFixed(2)}s`

const koi = ({ x, dx, y, w, h, lap, isClockwise }: Patch, i: number, seconds: number, { body, fin, spot, glow }: Pond['fish'][number], size = 1.2) => {
  const at = seconds + i * 17
  const sway = (lag: number) => since(at + SWAY * 2 - lag, SWAY * 2)
  // With motion off the koi rests where its lap has got to.
  const rest = (((at % lap) / lap) * 100).toFixed(1)
  return `<svg x="${x}" y="${y}" overflow="visible"><g transform="translate(${dx} 0)"><g class="swim" style="offset-path:path('${loop(w, h, isClockwise)}');offset-distance:${rest}%;animation-duration:${lap}s;${since(at, lap)}">${glow ? `<g class="breathe" style="${since(at, 12)}"><ellipse cx="-34" rx="58" ry="26" fill="url(#${glow})"/><circle r="66" fill="url(#${glow})"/></g>` : ''}<g transform="scale(${size})"><g transform="translate(-5 0)"><g class="rear" style="${sway(0.5)}"><g transform="translate(-15 0)"><path class="tail" style="${sway(1.1)}" d="M2 0L-15 -8L-11 0L-15 8Z" fill="${body}"/></g><path d="M1 -8.800Q-9 -7 -17 -1.600V1.600Q-9 7 1 8.800Q5 0 1 -8.800Z" fill="${body}"/><path d="M-13 -2Q-7 -5 -5 -1Q-7 4 -13 2Z" fill="${spot}"/></g></g><g class="head" style="${sway(0)}"><path d="M2 -7L-5 -14L9 -8ZM2 7L-5 14L9 8Z" fill="${fin}"/><path d="M-6 -8.700Q2 -9.200 12 -6Q20 -3 22 0Q20 3 12 6Q2 9.200 -6 8.700Q-10 0 -6 -8.700Z" fill="${body}"/><path d="M-5 -7.500Q4 -9 8 -6Q6 0 -1 1Q-7 -2 -5 -7.500Z" fill="${spot}"/><circle cx="16" cy="-2.500" r="1.200" fill="#2c2c2a"/><circle cx="16" cy="2.500" r="1.200" fill="#2c2c2a"/></g></g></g></g></svg>`
}

/** Claude as a golden koi, larger than the subagents'. */
export const goldenKoi = (colors: Pond['fish'][number]) => (seconds: number) =>
  koi({ x: '100%', dx: -100, y: '24%', w: 44, h: 14, lap: 44, isClockwise: true }, 5, seconds, colors, 1.4)

const ripples = [
  ['24%', '30%', [38, 60]],
  ['92%', '70%', [50, 86]],
  ['58%', '52%', [90, 150]],
  ['30%', '88%', [40, 68]],
] as const

// A lily pad 39 in radius: a leaf with a narrow curved slit, and its veins.
const LEAF = 'M2 -2C10 -14 16 -26 17 -35A39 39 0 1 1 6 -38.5C6 -26 4 -12 2 -2Z'
const VEINS =
  'M0 2Q14 0 31 -8M0 2Q16 8 30 14M0 2Q10 16 17 29M0 2Q-1 18 -4 33M0 2Q-12 14 -23 24M0 2Q-16 4 -33 3M0 2Q-14 -8 -28 -18M0 2Q-6 -14 -12 -31'
// Each pad is turned its own way, so the slits don't line up.
const TURNS = [-70, 120, 15]

const pad = (cx: number, cy: number, r: number, i: number, c: Pond) =>
  `<g transform="translate(${cx} ${cy}) rotate(${TURNS[i % TURNS.length]}) scale(${(r / 39).toFixed(3)})"><path d="${LEAF}" fill="${c.leaf}"/><path d="${VEINS}" fill="none" stroke="${c.vein}" stroke-width="1.3" stroke-linecap="round"/></g>`

/** How many of ten petals, lanterns or leaves stand for a context percentage. */
export const outOfTen = (percent: number) => (percent <= 0 ? 0 : Math.max(1, Math.min(10, Math.round(percent / 10))))

const lotus = (context: number) => {
  const open = outOfTen(context)
  const petals = Array.from({ length: 10 }, (_, i) =>
    i < open
      ? `<path d="${PETAL}" transform="rotate(${i * 36})" fill="${context >= 90 ? '#d4537e' : '#eab3c4'}" stroke="#cfe3dc"/>`
      : `<path d="${PETAL}" transform="rotate(${i * 36})" fill="none" stroke="#7da698"/>`,
  ).join('')
  return `<g transform="translate(-52 84)">${petals}<circle r="11" fill="#f0c25a"/></g>`
}

const none = () => ''
export const DAY: Pond = {
  strong: INK,
  words: INK,
  ground: '<rect width="100%" height="100%" fill="#cfe3dc"/>',
  extraStyle: '',
  rippleLine: '#b4d1c7',
  ping: '#8fbcae',
  ring: INK,
  track: '#b4d1c7',
  heart: '',
  leaf: '#6fa37f',
  vein: '#a3c7a8',
  fish: ['#d85a30', '#d85a30', '#2c3a38', '#e59a2f'].map(spot => ({ body: '#fffaf2', fin: '#fff1e2', spot })),
  underPad: none,
  overPad: none,
  gauge: lotus,
  lead: goldenKoi({ body: '#f0a52c', fin: '#f8cf7e', spot: '#fff4d8' }),
  adrift: none,
}

const LEAVING = 1600

/** `turnedAt` is when Claude last started or stopped working. */
export function drawKoi(board: Board, tokens: Record<string, number>, isWorking: boolean, now = 0, c: Pond = DAY, buttons = '', turnedAt = -LEAVING): string {
  const seconds = now / 1000
  const models = topModels(tokens)
  const most = models[0]?.[1] || 1

  // Pads stack down the gutter, each as big in area as its share of the tokens.
  let y = 0
  const pads = models.map(([model, used], i) => {
    const r = Math.round(Math.max(10, PAD_MAX * Math.sqrt(used / most)))
    const cx = i % 2 ? 118 : 58
    const cy = y + r
    y = cy + r + 34
    return `${c.underPad(cx, cy, r, i, seconds)}${c.pad?.(cx, cy, r) ?? pad(cx, cy, r, i, c)}${c.overPad(cx, cy, r, i, seconds)}<g transform="translate(${cx} 0)" text-anchor="middle">${line(cy + r + 16, `${modelName(model)}, ${short(used)}`)}</g>`
  })

  const [weekly, scoped] = board.weekly
  const used = Math.min(100, Math.max(0, weekly?.percent ?? 0))
  const ring =
    `${c.heart}<circle cx="36" cy="0" r="30" fill="none" stroke="${c.track}" stroke-width="6"/>` +
    (used > 0
      ? `<circle cx="36" cy="0" r="30" fill="none" stroke="${c.ring}" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="${used} 100" transform="rotate(-90 36 0)"/>`
      : '')
  const limit = weekly
    ? line(58, clip(`${weekly.percent}% ${weekly.label}`, 24), 'b') +
      line(76, weekly.resets) +
      (scoped ? `<g transform="translate(80 4)">${line(0, clip(`${scoped.percent}% ${scoped.label}`, 17))}</g>` : '')
    : line(58, 'Weekly limit', 'b') + line(76, 'No reading yet')

  const crew = board.agents
    .slice(0, FISH)
    .map((agent, i) => line(19 + i * 17, clip(`${agent.type}, ${agent.model}`, 28)))
    .join('')
  const extra = board.agents.length - FISH

  const stats = [
    pin('left', '96', ring + limit),
    pin('left', '43%', pads.join('')),
    pin('left', '100%', line(-34, `${short(total(tokens))} tokens`, 'b') + line(-17, 'this session')),
    pin('right', '72', line(0, statusLine(board, isWorking), 'b') + crew + (extra > 0 ? line(19 + FISH * 17, `+${extra} more working`) : '')),
    pin(
      'right',
      '32%',
      line(0, board.contextPercent === null ? 'Context' : `${board.contextPercent}% context`, 'b') +
        line(18, contextLine(board)) +
        c.gauge(board.contextPercent ?? 0, seconds),
    ),
  ]
  const water = ripples
    .map(([cx, cy, sizes]) => sizes.map(r => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`).join(''))
    .join('')
  const swimming = KOI.slice(0, board.agents.length)
  const fish = swimming.map((one, i) => c.swimmer?.(one, i, seconds) ?? koi(one, i, seconds, c.fish[i % c.fish.length]!)).join('')
  // One slow ring, moving to the next koi's water each time it comes round.
  const host = swimming[Math.floor(seconds / RIPPLE) % swimming.length]
  const ripple = host
    ? `<svg x="${host.x}" y="${host.y}" overflow="visible"><g transform="translate(${host.dx} 0)"><circle class="ring" style="${since(seconds, RIPPLE)}" r="62" fill="none" stroke="${c.ping}" stroke-width="1.5" opacity="0"/></g></svg>`
    : ''

  // It fades by the clock too, so a redraw midway doesn't start the fade over. A
  // leaving one is see-through at rest, so nothing lingers with motion off.
  const passed = Math.min(LEAVING, Math.max(0, now - turnedAt))
  const lead = isWorking
    ? `<g class="arrive" style="animation-delay:-${(passed / 1000).toFixed(2)}s">${c.lead(seconds)}</g>`
    : passed < LEAVING
      ? `<g class="leave" opacity="0" style="animation-delay:-${(passed / 1000).toFixed(2)}s">${c.lead(seconds)}</g>`
      : ''

  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">${styleOf(c)}${c.ground}<g fill="none" stroke="${c.rippleLine}" stroke-width="1.5">${water}</g>${c.adrift(seconds)}${ripple}${fish}${lead}<g class="stats">${stats.join('')}</g>${buttons}</svg>`
}
