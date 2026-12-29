import { goldenKoi, outOfTen, since } from './koi'
import type { Pond } from './koi'
import { boat, turtle } from './leads'

// Koi pond at night, in spring, in autumn and in the rain.

const none = () => ''
const glow = (id: string, color: string, strength: number) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${strength}"/><stop offset="0.45" stop-color="${color}" stop-opacity="${(strength * 0.32).toFixed(2)}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`
export const water = (top: string, bottom: string, defs = '') =>
  `<defs><linearGradient id="water" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>${defs}</defs><rect width="100%" height="100%" fill="url(#water)"/>`

/** Places in the two gutters: points in from the left or (negative) right edge, and a height. */
const SPOTS: [number, string][] = [
  [284, '27%'], [470, '36%'], [300, '71%'], [-222, '53%'], [-48, '51%'], [-170, '72%'], [-34, '90%'], [490, '66%'], [410, '80%'], [-236, '93%'],
]
export const scatter = (draw: (i: number) => string, spots = SPOTS) =>
  spots
    .map(([x, y], i) => `<svg x="${x < 0 ? '100%' : '0'}" y="${y}" overflow="visible"><g transform="translate(${x} 0)">${draw(i)}</g></svg>`)
    .join('')

// ---- Night

const flicker = (seconds: number, i: number) => since(seconds + i * 1.7, 8.4)

const lantern = (x: number, y: number, size: number, isLit: boolean, seconds: number, i: number, light = 'lantern') => {
  const at = `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${size.toFixed(2)})`
  return isLit
    ? `<g transform="${at}"><circle r="30" fill="url(#${light})" class="flick" style="${flicker(seconds, i)}"/><path d="M0 -13V-9" stroke="#a07a4c"/><rect x="-6" y="-9" width="12" height="16" rx="4" fill="${light === 'alarm' ? '#ff7d5c' : '#ffc46b'}"/><rect x="-3" y="-6" width="6" height="10" rx="3" fill="#fff0c4"/><path d="M-5 -9H5M-5 7H5" stroke="#8a5a2c" stroke-width="2"/></g>`
    : `<g transform="${at}"><path d="M0 -13V-9" stroke="#6d5a48"/><rect x="-6" y="-9" width="12" height="16" rx="4" fill="#33413f" stroke="#55655f"/></g>`
}

/** Ten lanterns along the rail, lit from the left as context fills. */
const bridge = (percent: number, seconds: number) => {
  const [from, to, foot, rise] = [-222, 12, 112, 40]
  const step = (to - from) / 10
  const deck = (x: number) => foot - rise * (1 - ((x - (from + to) / 2) / ((to - from) / 2)) ** 2)
  const arc = (dy: number) =>
    `M${Array.from({ length: 27 }, (_, i) => `${from + i * 9} ${(deck(from + i * 9) + dy).toFixed(1)}`).join('L')}`
  const each = (count: number, draw: (i: number) => string) => Array.from({ length: count }, (_, i) => draw(i)).join('')
  const lit = outOfTen(percent)
  const light = percent >= 90 ? 'alarm' : 'lantern'
  const middle = (i: number) => from + step * (i + 0.5)
  return (
    `<ellipse cx="${(from + to) / 2}" cy="148" rx="120" ry="13" fill="#04121a" opacity="0.55"/>` +
    each(lit, i => `<ellipse cx="${middle(i).toFixed(1)}" cy="${148 + (i % 2) * 5}" rx="9" ry="3" fill="${light === 'alarm' ? '#ff7d5c' : '#ffb860'}" opacity="0.5"/>`) +
    [from + 26, (from + to) / 2, to - 26].map(x => `<path d="M${x} ${(deck(x) + 6).toFixed(1)}V144" stroke="#4a3322" stroke-width="6"/>`).join('') +
    `<path d="${arc(4)}" fill="none" stroke="#5f4029" stroke-width="11"/><path d="${arc(0)}" fill="none" stroke="#9a6b42" stroke-width="3"/>` +
    each(11, i => `<path d="M${(from + step * i).toFixed(1)} ${deck(from + step * i).toFixed(1)}v-27" stroke="#7a5233" stroke-width="3"/>`) +
    `<path d="${arc(-27)}" fill="none" stroke="#8a5e3a" stroke-width="4"/>` +
    each(10, i => lantern(middle(i), deck(middle(i)) - 13, 0.85, i < lit, seconds, i, light))
  )
}

const WARM = { body: '#fff3dc', fin: '#ffe6c0', spot: '#f07a3a', glow: 'warm' }
export const NIGHT: Pond = {
  strong: '#f6e6c4',
  words: '#c3d4d3',
  ground: water('#0d2b38', '#071a24', glow('lantern', '#ffae4a', 0.75) + glow('alarm', '#ff6a4a', 0.75) + glow('moon', '#f3ead0', 0.35) + glow('warm', '#ffd08a', 0.55) + glow('cool', '#9fe3ee', 0.5)),
  extraStyle: `.flick{animation:flick 4.2s ease-in-out infinite alternate}
.breathe{animation:flick 6s ease-in-out infinite alternate}
.fly{animation:fly 9s ease-in-out infinite alternate}
@keyframes flick{from{opacity:0.75}to{opacity:1}}
@keyframes fly{0%{transform:translate(0,0);opacity:0.15}50%{opacity:1}100%{transform:translate(16px,-14px);opacity:0.25}}
`,
  rippleLine: '#1a3d4a',
  ping: '#4f8795',
  ring: '#f3d9a0',
  track: '#24505f',
  heart:
    '<circle cx="36" r="62" fill="url(#moon)"/><circle cx="36" r="22" fill="#f3ead0"/><g fill="#dccfae"><circle cx="29" cy="-6" r="4.5"/><circle cx="43" cy="6" r="3"/><circle cx="42" cy="-9" r="2"/></g>',
  leaf: '#2f6554',
  vein: '#4f8a72',
  fish: [WARM, WARM, { body: '#dff6f8', fin: '#bfe6ec', spot: '#4fa9ba', glow: 'cool' }, { ...WARM, spot: '#e9b23c' }],
  // One lantern, on the most used model's pad.
  underPad: (cx, cy, r, i, seconds) => i > 0 ? '' : `<circle cx="${cx}" cy="${cy}" r="${(r * 2.5).toFixed(1)}" fill="url(#lantern)" class="flick" style="${flicker(seconds, i + 3)}"/>`,
  overPad: (cx, cy, r, i, seconds) => i > 0 ? '' : lantern(cx, cy - 2, Math.max(0.7, r / 21), true, seconds, i + 3),
  gauge: bridge,
  lead: boat({ light: '#f3e3c6', fold: '#d9c39c', hull: '#fbeed4', keel: '#dcc7a0', shine: '#ffcf8a' }, 'lantern'),
  adrift: seconds => scatter(i => `<circle r="1.8" fill="#ffe9a8" class="fly" style="${since(seconds + i * 3.1, 18)}"/>`),
}

// ---- Spring and autumn share a branch that reaches in from the right edge.

const BRANCH =
  'M24 26Q-42 56 -92 74T-182 118M-42 54Q-38 76 -26 90M-78 69Q-78 86 -70 96M-102 79Q-106 100 -98 114M-138 97Q-138 112 -130 126'
const TWIGS = [
  [-18, 46], [-52, 64], [-30, 88], [-82, 56], [-74, 90], [-108, 76], [-102, 112], [-136, 88], [-132, 124], [-166, 112],
] as const
const branch = (wood: string, hang: (x: number, y: number, i: number) => string) =>
  `<path d="${BRANCH}" fill="none" stroke="${wood}" stroke-width="5" stroke-linecap="round"/>${TWIGS.map(([x, y], i) => hang(x, y, i)).join('')}`
const DRIFT = `.drift{animation:drift 16s ease-in-out infinite alternate}
@keyframes drift{from{transform:translate(-8px,-4px) rotate(-14deg)}to{transform:translate(12px,9px) rotate(20deg)}}
`
const drifting = (seconds: number, i: number) => since(seconds + i * 4.3, 32)

export const blossom = (x: number, y: number, size: number, fill = '#f2a9bf') =>
  `<g transform="translate(${x} ${y}) scale(${size.toFixed(2)})">${[0, 72, 144, 216, 288].map(turn => `<path d="M0 0C6 -4 7 -12 2 -14L0 -12L-2 -14C-7 -12 -6 -4 0 0Z" fill="${fill}" stroke="#ffffff" stroke-width="0.6" transform="rotate(${turn})"/>`).join('')}<circle r="2.6" fill="#d4587c"/></g>`
const bud = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})"><path d="M0 -7C6 -3 5 5 0 6C-5 5 -6 -3 0 -7Z" fill="#d98aa3"/><path d="M-4 3Q0 9 4 3" fill="#7a5a4a"/></g>`
const petal = (i: number, style = '') =>
  `<g transform="rotate(${i * 47})"><path${style ? ` class="drift" style="${style}"` : ''} d="M0 -5C5 -2 4 4 0 5C-4 4 -5 -2 0 -5Z" fill="#f2a9bf"/></g>`

const CREAM = { body: '#fffaf6', fin: '#ffeee6', spot: '#e0533d' }
export const SPRING: Pond = {
  strong: '#4a2636',
  words: '#5e3d4c',
  ground: water('#f6e4e6', '#cfe2e4'),
  extraStyle: DRIFT,
  rippleLine: '#c3d3d8',
  ping: '#a9c0c8',
  ring: '#c4577a',
  track: '#efc9d3',
  heart: '<circle cx="36" r="20" fill="#f7b9a6"/>',
  leaf: '#7fb08d',
  vein: '#b4d3b4',
  fish: [CREAM, CREAM, { ...CREAM, spot: '#eb9a4a' }, { ...CREAM, spot: '#4a4048' }],
  underPad: none,
  overPad: (cx, cy, r, i) =>
    i === 0 ? blossom(cx + 8, cy + 8, 1.15) : `<g transform="translate(${cx + 4} ${cy + 5}) scale(${Math.max(0.7, r / 26).toFixed(2)})">${petal(i + 2)}</g>`,
  lead: turtle({ skin: '#8a9a4e', shell: '#a8683f', lines: '#ecc99a', rim: '#7a4528' }),
  // Buds open from the trunk outward as context fills.
  gauge: percent => branch('#6b4a3e', (x, y, i) => (i < outOfTen(percent) ? blossom(x, y, 1.05, percent >= 90 ? '#dd6f93' : undefined) : bud(x, y))),
  adrift: seconds => scatter(i => petal(i, drifting(seconds, i))),
}

const POINTS = [1, 0.42, 0.86, 0.38, 0.66, 0.3, 0.42, 0.12, 0.42, 0.3, 0.66, 0.38, 0.86, 0.42]
const MAPLE = POINTS.map((r, i) => {
  const turn = (i * 2 * Math.PI) / POINTS.length
  return `${(14 * r * Math.sin(turn)).toFixed(1)},${(-14 * r * Math.cos(turn)).toFixed(1)}`
}).join(' ')
const REDS = ['#c8401f', '#d9601f', '#b8321c', '#e0872a']
export const maple = (x: number, y: number, size: number, turn: number, color: string, style = '') =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size.toFixed(2)})"><g${style ? ` class="drift" style="${style}"` : ''}><polygon points="${MAPLE}" fill="${color}" stroke="${color}" stroke-width="1.5" stroke-linejoin="round"/><path d="M0 0V13" stroke="${color}" stroke-width="1.4"/></g></g>`
const red = (i: number) => REDS[i % REDS.length]!

const IVORY = { body: '#fff6e8', fin: '#ffe9cc', spot: '#d1481f' }
export const AUTUMN: Pond = {
  strong: '#3d2010',
  words: '#52321c',
  ground: water('#f6dcb0', '#e2c499'),
  extraStyle: DRIFT,
  rippleLine: '#c9a678',
  ping: '#b48a58',
  ring: '#a8361a',
  track: '#dcae73',
  heart: '<circle cx="36" r="20" fill="#e8743a"/>',
  leaf: '#8d8a45',
  vein: '#bdb56f',
  fish: [IVORY, { ...IVORY, spot: '#2f2622' }, { ...IVORY, spot: '#8f3a5a' }, IVORY],
  underPad: none,
  overPad: (cx, cy, r, i) => maple(cx + 5, cy + 4, Math.max(0.5, r / 31), 30 + i * 70, red(i)),
  lead: goldenKoi({ body: '#e8862a', fin: '#f4b566', spot: '#fff0d8' }),
  // Leaves turn from the trunk outward as context fills.
  gauge: percent => branch('#5a3a26', (x, y, i) => maple(x, y, 1.05, 150 + i * 31, i < outOfTen(percent) ? red(i) : '#7d8f4a')),
  adrift: seconds => scatter(i => maple(0, 0, 0.75, i * 53, red(i), drifting(seconds, i))),
}

// ---- Rain

const DROPS: [number, string][] = [
  [276, '20%'], [450, '19%'], [330, '38%'], [486, '45%'], [272, '64%'], [400, '70%'], [480, '78%'], [290, '84%'], [440, '94%'],
  [-226, '24%'], [-190, '55%'], [-40, '58%'], [-232, '71%'], [-60, '73%'], [-150, '92%'], [-30, '95%'], [-240, '40%'], [640, '4%'], [900, '97%'], [1100, '3%'],
]
const FROG =
  '<ellipse rx="13" ry="10" fill="#b9d86a"/><path d="M-9 5Q-18 8 -15 13M9 5Q18 8 15 13" stroke="#93b84c" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="-6" cy="-9" r="4.5" fill="#b9d86a"/><circle cx="6" cy="-9" r="4.5" fill="#b9d86a"/><circle cx="-6" cy="-9.5" r="2" fill="#1d2d2c"/><circle cx="6" cy="-9.5" r="2" fill="#1d2d2c"/><path d="M-5 -1Q0 3 5 -1" stroke="#4d6a24" stroke-width="1.5" fill="none"/>'

/** A bamboo pipe that fills, to scale, under a spout from the right edge. */
const bamboo = (percent: number, seconds: number) => {
  const [x, y, w, h] = [-62, 50, 32, 150]
  const top = y + h * (1 - Math.min(100, Math.max(0, percent)) / 100)
  const level = percent <= 0 ? '' : `<rect x="${x}" y="${(top + 3).toFixed(1)}" width="${w}" height="${h}" fill="${percent >= 90 ? '#e59a86' : '#8fd0da'}"/><path class="slosh" style="${since(seconds, 10)}" d="M${x - 20} ${top.toFixed(1)}q8 -5 17 0t17 0t17 0t17 0v8h-68z" fill="#c4ecf0"/>`
  const ticks = Array.from({ length: 9 }, (_, i) => `M${x - 5} ${y + (i + 1) * 15}h${i === 4 ? 12 : 7}`).join('')
  const leaves = [[x, 78], [x - 3, 164], [x + 1, 124]].map(([a, b]) => `<path d="M${a} ${b}q-20 -3 -30 10q18 5 30 -10Z" fill="#8fae5c"/>`).join('')
  return (
    `<clipPath id="pipe"><rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="6"/></clipPath>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#2f4d4d" stroke="#9db56a" stroke-width="4"/><g clip-path="url(#pipe)">${level}` +
    `<path class="pour" style="${since(seconds, 1.6)}" d="M-46 44V${Math.max(56, top + 3).toFixed(1)}" stroke="#d3f1f4" stroke-width="3" stroke-dasharray="9 5"/></g>` +
    `<path d="${ticks}" stroke="#d6e6a4" stroke-width="2"/><path d="M26 32L-46 38" stroke="#9db56a" stroke-width="11" stroke-linecap="round"/>${leaves}`
  )
}

const PEARL = { body: '#fffaf2', fin: '#e9f0ee', spot: '#ec6a35' }
export const RAIN: Pond = {
  strong: '#f4faf8',
  words: '#dfebec',
  ground: water('#2f4e59', '#1b343d'),
  extraStyle: `.drop{animation:drop 4s ease-out infinite}
.fall{animation:fall 4s ease-in infinite}
.slosh{animation:slosh 5s ease-in-out infinite alternate}
.pour{animation:pour 1.6s linear infinite}
@keyframes drop{0%{transform:scale(0.1);opacity:0}8%{opacity:0.7}70%,100%{transform:scale(1);opacity:0}}
@keyframes fall{0%,84%{transform:translate(16px,-130px);opacity:0}88%{opacity:0.75}99%{transform:translate(0,0);opacity:0.75}100%{transform:translate(0,0);opacity:0}}
@keyframes slosh{to{transform:translateX(16px)}}
@keyframes pour{to{stroke-dashoffset:-14}}
`,
  rippleLine: '#3b5b65',
  ping: '#a9c6cc',
  ring: '#e9f4f2',
  track: '#4b6f79',
  heart: '<path transform="translate(-18 -56)" d="M40 65a8 8 0 0 1 3 -15a11 11 0 0 1 21 1a7.5 7.5 0 0 1 2 14Z" fill="#dbe8ea"/>',
  leaf: '#5f9a72',
  vein: '#97c49a',
  fish: [PEARL, PEARL, { ...PEARL, spot: '#27393c' }, { ...PEARL, spot: '#e9b23c' }],
  underPad: none,
  overPad: (cx, cy, r, i) =>
    i === 0
      ? `<g transform="translate(${cx + 7} ${cy + 3})">${FROG}</g>`
      : `<g fill="#dff3f4"><circle cx="${cx + 5}" cy="${cy + 6}" r="${(r * 0.13).toFixed(1)}"/><circle cx="${cx - 7}" cy="${cy + 2}" r="${(r * 0.09).toFixed(1)}"/></g>`,
  gauge: bamboo,
  lead: turtle({ skin: '#9cc48a', shell: '#3f7a5c', lines: '#7fb58d', rim: '#2a5644' }),
  adrift: seconds =>
    scatter(i => {
      const lap = 3.6 + (i % 4) * 0.7
      const timing = `animation-duration:${lap.toFixed(1)}s;${since(seconds + i * 1.37, lap)}`
      // The drop lands as its lap ends, and the ring opens from that spot as the next begins.
      return `<path class="fall" style="${timing}" d="M2.2 -18L0 0" stroke="#e3f3f5" stroke-width="1.8" stroke-linecap="round" opacity="0"/><ellipse class="drop" style="${timing}" rx="17" ry="11" fill="none" stroke="#d5e6e8" stroke-width="1.3" opacity="0.3"/>`
    }, DROPS),
}
