import { since } from './koi'

// What stands for Claude itself, at the top right, while it works: the boat and
// the turtle. The golden koi is drawn with the other koi.

const place = (body: string) => `<svg x="100%" y="24%" overflow="visible"><g transform="translate(-92 0)">${body}</g></svg>`

type Paper = { light: string; fold: string; hull: string; keel: string; shine: string }

/** A folded paper boat, rocking where it floats, lit by its lantern; `glow` is the id of the light's gradient. */
export const boat =
  (c: Paper, glow: string) =>
  (seconds: number) =>
    place(
      `<circle cy="-6" r="62" fill="url(#${glow})" class="flick" style="${since(seconds, 8.4)}"/>` +
        `<path d="M-23 23H21L29 31H-31Z" fill="${c.shine}" opacity="0.25"/>` +
        `<g class="bob" style="${since(seconds, 9)}"><g class="rock" style="${since(seconds, 7)}">` +
        `<path d="M-6 -30L-24 4H12Z" fill="${c.light}"/><path d="M-6 -30L12 4H-4Z" fill="${c.fold}"/>` +
        `<path d="M-40 0L-24 20H22L38 0L-1 8Z" fill="${c.hull}"/><path d="M-1 8L-24 20H22Z" fill="${c.keel}"/>` +
        '<rect x="16" y="-13" width="9" height="13" rx="3" fill="#ffc46b"/><rect x="18.500" y="-10.500" width="4" height="8" rx="2" fill="#fff0c4"/>' +
        '</g></g>',
    )

const FLIPPER = 'M0 0C6 -3 12 -13 7 -19C0 -19 -7 -9 -7 -2Z'

/** A turtle seen from above, paddling slowly and hardly getting anywhere. */
export const turtle =
  (c: { skin: string; shell: string; lines: string; rim: string }) =>
  (seconds: number) => {
    const flipper = (at: string, lag: number) =>
      `<g transform="${at}"><path class="paddle" style="${since(seconds + lag, 6.4)}" d="${FLIPPER}"/></g>`
    return place(
      `<g class="wander" style="${since(seconds, 26)}"><path d="M-24 0L-33 -3L-33 3Z" fill="${c.skin}"/><g fill="${c.skin}">` +
        flipper('translate(12 -13) rotate(28) scale(1.15)', 0) +
        flipper('translate(12 13) scale(1.15 -1.15) rotate(28)', 0) +
        flipper('translate(-15 -12) rotate(-32) scale(0.8)', 3.2) +
        flipper('translate(-15 12) scale(0.8 -0.8) rotate(-32)', 3.2) +
        '<ellipse cx="31" rx="9" ry="7.5"/></g><circle cx="34" cy="-3.5" r="1.4" fill="#1d2a22"/><circle cx="34" cy="3.5" r="1.4" fill="#1d2a22"/>' +
        `<ellipse rx="26" ry="20" fill="${c.rim}"/><ellipse rx="23" ry="17" fill="${c.shell}"/>` +
        `<path d="M-9 -8L4 -8L11 0L4 8L-9 8L-15 0ZM-9 -8L-13 -14M4 -8L9 -14M11 0H23M4 8L9 14M-9 8L-13 14M-15 0H-23" fill="none" stroke="${c.lines}" stroke-width="1.6" stroke-linejoin="round"/></g>`,
    )
  }
