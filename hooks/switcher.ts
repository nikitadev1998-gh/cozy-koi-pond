import type { SceneName } from '../types'
import { blossom, maple } from './ponds'
import { snowflake } from './winter'

// A small tray of six buttons that switch between the ponds. The app reports a
// click on the backdrop as fractions of its size, rounded to 1/64, and never its
// size in pixels, so the buttons sit on that grid, one step apart.
const STEPS = 64
const FIRST = 57
// Level with the message box. The app drops every backdrop click while a question
// or permission prompt is open.
const ROW = 60

const BUTTONS: { name: SceneName; water: string; icon: string }[] = [
  {
    name: 'koi-pond',
    water: '#cfe3dc',
    icon: [-58, 58, 0].map(turn => `<path d="M0 6C6 1 5 -5 0 -9C-5 -5 -6 1 0 6Z" fill="#e59ab2" stroke="#fff" stroke-width="0.8" transform="rotate(${turn} 0 6)"/>`).join(''),
  },
  { name: 'koi-pond-night', water: '#0d2b38', icon: '<path d="M3 -8A8.500 8.500 0 1 0 8 4A7 7 0 0 1 3 -8Z" fill="#f6dfa4"/>' },
  { name: 'koi-pond-spring', water: '#fbeef0', icon: blossom(0, 0, 0.68) },
  { name: 'koi-pond-autumn', water: '#f6dcb0', icon: maple(0, 0, 0.66, 0, '#c8401f') },
  { name: 'koi-pond-rain', water: '#2f4e59', icon: '<path d="M0 -9C4 -3 6 0 6 3A6 6 0 0 1 -6 3C-6 0 -4 -3 0 -9Z" fill="#a9dbe6"/>' },
  { name: 'koi-pond-winter', water: '#dcecf5', icon: snowflake(0.42, '#2f7fae', 3.6) },
]

const at = (step: number) => `${((step / STEPS) * 100).toFixed(3)}%`

/** Only the pond showing has its full color; the rest are faded. */
export const switcher = (current: SceneName, strong: string) =>
  `<svg x="${at(FIRST - 0.5)}" y="${at(ROW)}" width="${at(BUTTONS.length)}" overflow="visible"><rect x="-4" y="-15" height="30" style="width:calc(100% + 8px)" rx="15" fill="${strong}" fill-opacity="0.13" stroke="${strong}" stroke-opacity="0.28"/></svg>` +
  BUTTONS.map(({ name, water, icon }, i) => {
    const look = name === current ? '' : ' transform="scale(0.8)" style="filter:saturate(0.35)" opacity="0.5"'
    return `<svg x="${at(FIRST + i)}" y="${at(ROW)}" overflow="visible"><g${look}><circle r="12" fill="${water}"/>${icon}</g></svg>`
  }).join('')

/** The pond a click asks for, if it is on another pond's button. */
export const pondFor = (e: { scene: string; x: number; y: number }): SceneName | undefined => {
  const picked = e.scene.startsWith('koi-pond') ? pondAt(e.x, e.y) : undefined
  return picked === e.scene ? undefined : picked
}

/** The pond whose button is at a click, if any. */
export const pondAt = (x: number, y: number): SceneName | undefined =>
  Math.abs(Math.round(y * STEPS) - ROW) > 1.5 ? undefined : BUTTONS[Math.round(x * STEPS) - FIRST]?.name
