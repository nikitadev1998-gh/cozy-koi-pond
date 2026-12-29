import type { Board } from '../types'

export function modelName(id: string): string {
  const found = /claude-([a-z]+)-(\d+)(?:-(\d{1,2})(?!\d))?/.exec(id)
  if (!found) return id || 'Unknown model'
  const [, family = '', major = '', minor] = found
  return `${family[0]?.toUpperCase()}${family.slice(1)} ${major}${minor ? `.${minor}` : ''}`
}

export function short(n: number): string {
  if (n >= 999_500) return `${(n / 1_000_000).toFixed(1)}M`
  return n >= 1000 ? `${Math.round(n / 1000)}k` : String(n)
}

export function topModels(tokens: Record<string, number>): [string, number][] {
  return Object.entries(tokens).sort((a, b) => b[1] - a[1]).slice(0, 3)
}

export function total(tokens: Record<string, number>): number {
  return Object.values(tokens).reduce((sum, n) => sum + n, 0)
}

export function statusLine(board: Board, isWorking: boolean): string {
  const n = board.agents.length
  if (n > 0) return `${n} subagent${n === 1 ? '' : 's'} working`
  return isWorking ? 'Claude is working' : 'No subagents running'
}

export function contextLine(board: Board): string {
  return board.contextTokens === null
    ? `${short(board.contextWindow)} window`
    : `${short(board.contextTokens)} of ${short(board.contextWindow)}`
}

export const clip = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1)}…` : s)

// Agent types and model ids are not ours, so they never reach the markup raw.
export const esc = (s: string) =>
  s
    .replace(/[\u0000-\u001f\u007f\\]/g, ' ')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

// The chat column is centered between the app's sidebar and the right edge, so
// words keep to the two gutters beside it, in plain pixels from each side.
const LEFT = 252

/** Puts `body` at a height in percent, measured from the left or right edge. */
export const pin = (side: 'left' | 'right', y: string, body: string) =>
  side === 'left'
    ? `<svg x="${LEFT}" y="${y}" overflow="visible">${body}</svg>`
    : `<svg x="100%" y="${y}" overflow="visible"><g transform="translate(-22 0)" text-anchor="end">${body}</g></svg>`

export const line = (y: number, words: string, cls = 'm') => `<text y="${y}" class="${cls}">${esc(words)}</text>`
