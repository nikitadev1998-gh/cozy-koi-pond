import { expect, mock, test } from 'claude-code/testing'

import { modelName, short } from '../hooks/scene'
import { DAY, drawKoi } from '../hooks/koi'
import * as themes from '../hooks/pond-themes'
import { AUTUMN, NIGHT, RAIN, SPRING } from '../hooks/ponds'
import { pondAt, pondFor, switcher } from '../hooks/switcher'
import { WINTER } from '../hooks/winter'

const NOW = Date.parse('2026-01-01T00:00:00Z')
const agent = (id: string, status: string) => ({
  id, status, type: 'Explore', description: 'look', label: 'look', kind: 'local_agent', taskStatus: 'running',
  startTime: 0, cwd: '/', model: 'claude-haiku-5-5', tokenCount: 0, tokenSamples: [],
})
const PANE = {
  plugin: 'koi-pond', component: 'Pane', requestId: 'koi-pond', surface: 'desktop',
  props: { title: 'Session stats', isFocused: false, bodyColumns: 40, placement: 'dock', scroll: { offset: 0, bodyRows: 30 }, view: {} },
} as const

const looks: string[] = []
const papers: unknown[] = []

function engine(on: any, rateLimits: unknown[], agents: () => unknown[], saved: Record<string, unknown> = {}) {
  mock.store(on, saved)
  const clock = mock.clock(on, { now: NOW })
  on('command.register', () => ({ value: { command: 'pond' } }))
  on('theme.set', (_: unknown, e: any) => (looks.push(e.backdrop.scene), papers.push(e.style?.AssistantMessage?.backgroundColor), { value: { isDrawn: true } }))
  on('session.start', (_: unknown, e: any) => ({ cwd: e.cwd }))
  on('session.usage', () => ({
    value: { startedAt: 0, context: { tokens: 124_000, window: 200_000, percent: 62 }, rateLimits },
  }))
  on('agent.list', () => ({ value: agents() }))
  return clock
}

test('shows context, the weekly limit and only the agents still working', async ($, on) => {
  let agents = [agent('a', 'running'), agent('b', 'completed')]
  const clock = engine(on, [
    { kind: 'five_hour', percentUsed: 12 },
    { kind: 'seven_day', percentUsed: 41.4, resetsAt: '2026-01-04T04:00:00Z' },
  ], () => agents)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const ui = await $.ui.mount(PANE)
  expect(await ui.find({ type: 'Text', text: /^1 subagent working/ })).toBeDefined()
  const drawn = JSON.stringify(await ui.findAll({ type: 'Text' }))
  expect(drawn).toContain('124k of 200k')
  expect(drawn).toContain('Resets in 3d 4h')
  expect(drawn).toContain('Weekly limit 41%')
  expect(drawn.includes('12%')).toBe(false)

  agents = []
  await clock.advance(5000)
  expect(await ui.find({ type: 'Text', text: /No subagents running/ })).toBeDefined()
  await ui.unmount()
})

test('says so when there is no weekly reading, and draws the backdrop', async ($, on) => {
  engine(on, [], () => [])
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({
    plugin: 'koi-pond', component: 'Backdrop', surface: 'desktop',
    props: { scene: 'koi-pond', plugin: 'koi-pond', glass: false },
  } as any)
  expect(JSON.stringify(await ui.find({ type: 'Svg' }))).toContain('No reading yet')
  await ui.unmount()
})

test('names and markup are safe', () => {
  expect(modelName('claude-opus-5-6')).toBe('Opus 5.6')
  expect(modelName('claude-sonnet-5-20260101')).toBe('Sonnet 5')
  expect(short(999_600)).toBe('1.0M')
  const svg = drawKoi({ contextTokens: null, contextWindow: 200_000, contextPercent: null, weekly: [],
    agents: [{ id: 'a', type: '<image>&', model: 'x' }] }, {}, false)
  expect(svg.includes('<image>')).toBe(false)
})

test('starts on Koi pond, switches scenes and refuses an unknown one', async ($, on) => {
  engine(on, [], () => [])
  looks.length = 0
  papers.length = 0
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.command.run({ command: 'scene', args: 'winter' } as any)
  await $.command.run({ command: 'scene', args: '' } as any)
  await $.command.run({ command: 'scene', args: 'Koi pond autumn' } as any)
  const bad = await $.command.run({ command: 'scene', args: 'moon' } as any)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(looks.join()).toBe('koi-pond,koi-pond-winter,koi-pond,koi-pond-autumn,koi-pond-autumn')
  expect(papers.every(paper => typeof paper === 'string')).toBe(true)
  expect(JSON.stringify(bad)).toContain('/scene koi-pond-night')
})

test('a chat saved on a scene that is gone opens on Koi pond', async ($, on) => {
  engine(on, [], () => [], { scene: 'tide' })
  looks.length = 0
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.command.run({ command: 'scene', args: 'courts' } as any)
  expect(looks.join()).toBe('koi-pond')
})

test('a new chat opens with the scene picked last', async ($, on) => {
  engine(on, [], () => [], { scene: 'koi-pond-night' })
  looks.length = 0
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(looks.join()).toBe('koi-pond-night')
})

test('Koi pond draws a fish per agent, up to four, and opens petals with context', () => {
  const agents = Array.from({ length: 5 }, (_, i) => ({ id: `${i}`, type: '<image>&', model: 'x' }))
  const draw = (contextPercent: number | null, n: number) =>
    drawKoi({ contextTokens: null, contextWindow: 200_000, contextPercent, weekly: [], agents: agents.slice(0, n) }, {}, false)
  expect(draw(62, 5).split('class="swim"').length - 1).toBe(4)
  expect(draw(62, 0).includes('class="swim"')).toBe(false)
  expect(draw(62, 0).split('fill="#eab3c4"').length - 1).toBe(6)
  expect(draw(null, 1).includes('fill="#eab3c4"')).toBe(false)
  expect(draw(null, 5)).toContain('+1 more working')
  expect(draw(null, 1).includes('<image>')).toBe(false)
  expect(draw(null, 1).includes('NaN')).toBe(false)
})

test('a redraw leaves each koi where the clock says it has swum to', async ($, on) => {
  const clock = engine(on, [], () => [agent('a', 'running')], { scene: 'koi-pond' })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const lapDelay = async () => {
    const ui = await $.ui.mount({
      plugin: 'koi-pond', component: 'Backdrop', surface: 'desktop',
      props: { scene: 'koi-pond', plugin: 'koi-pond', glass: false },
    } as any)
    const drawn = JSON.stringify(await ui.find({ type: 'Svg' }))
    await ui.unmount()
    return Number(/animation-duration:52s;animation-delay:-([\d.]+)s/.exec(drawn)?.[1])
  }
  const before = await lapDelay()
  await clock.advance(10_000)
  expect(Math.round((((await lapDelay()) - before + 52) % 52) * 10) / 10).toBe(10)
})

test('every pond shows the figures, and its context picture follows the percentage', () => {
  const at = (look: any, contextPercent: number | null) =>
    drawKoi({ contextTokens: 1, contextWindow: 200_000, contextPercent, weekly: [{ label: 'weekly limit', percent: 41, resets: 'soon' }],
      agents: [{ id: 'a', type: '<image>', model: 'x' }] }, { 'claude-opus-5-6': 10 }, false, 5000, look)
  const count = (svg: string, piece: string) => svg.split(piece).length - 1
  for (const look of [NIGHT, SPRING, AUTUMN, RAIN, WINTER]) {
    const svg = at(look, 60)
    for (const words of ['41% weekly limit', '60% context', '1 subagent working', 'Opus 5.6']) expect(svg).toContain(words)
    expect(svg.includes('<image>')).toBe(false)
    expect(/NaN|undefined/.test(svg + at(look, null) + at(look, 100))).toBe(false)
  }
  const unlit = 'fill="#33413f"'
  expect([null, 60, 100].map(p => count(at(NIGHT, p), unlit))).toEqual([10, 4, 0])
  expect([null, 60, 100].map(p => count(at(AUTUMN, p), 'fill="#7d8f4a"'))).toEqual([10, 4, 0])
  expect(count(at(SPRING, 60), 'fill="#d98aa3"')).toBe(4)
})

test('only the most used pad has a lantern at night, and each splash in the rain has its drop', () => {
  const draw = (look: any, tokens: Record<string, number>) =>
    drawKoi({ contextTokens: 1, contextWindow: 200_000, contextPercent: 60, weekly: [], agents: [] }, tokens, false, 5000, look)
  const count = (svg: string, piece: string) => svg.split(piece).length - 1
  const lights = (tokens: Record<string, number>) => count(draw(NIGHT, tokens), 'fill="#fff0c4"')
  const three = { 'claude-opus-5-6': 30, 'claude-sonnet-5-6': 20, 'claude-haiku-5-5': 10 }
  expect([lights({}), lights({ 'claude-opus-5-6': 30 }), lights(three)]).toEqual([6, 7, 7])
  const rain = draw(RAIN, three)
  expect(count(rain, 'class="fall"')).toBe(count(rain, 'class="drop"'))
  expect(count(rain, 'class="fall"') > 0).toBe(true)
})

test('the app will paint every pond theme', () => {
  for (const theme of Object.values(themes)) {
    expect(theme.problems.filter(line => line.startsWith("Desktop won't paint"))).toEqual([])
  }
})

test('light scenes name a code theme, so side panels take the scene color', () => {
  expect([themes.pondSpring, themes.pondAutumn, themes.pondWinter].map(one => one.theme.codeTheme)).toEqual(Array(3).fill({ light: 'claude-light' }))
})

test('a short name picks a pond', async ($, on) => {
  engine(on, [], () => [])
  looks.length = 0
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.command.run({ command: 'scene', args: 'night' } as any)
  expect(looks.at(-1)).toBe('koi-pond-night')
})

test('a click anywhere on a pond button finds that pond, at any window width', () => {
  const names = ['koi-pond', 'koi-pond-night', 'koi-pond-spring', 'koi-pond-autumn', 'koi-pond-rain', 'koi-pond-winter']
  const centers = [...switcher('koi-pond', '#000').matchAll(/<svg x="([\d.]+)%" y="([\d.]+)%" overflow/g)].map(m => [Number(m[1]) / 100, Number(m[2]) / 100])
  // The app rounds a click to 1/64 of the window.
  const click = (x: number, y: number) => pondAt(Math.round(x * 64) / 64, Math.round(y * 64) / 64)
  for (const [width, height] of [[1300, 800], [1509, 946], [2560, 1440]]) {
    for (const [dx, dy] of [[0, 0], [-9, 0], [9, 0], [0, -14], [0, 14]]) {
      expect(centers.map(([x, y]) => click(x! + dx! / width!, y! + dy! / height!) as string)).toEqual(names)
    }
  }
  expect([click(0.5, 0.938), click(0.94, 0.5), click(0.999, 0.938)]).toEqual([undefined, undefined, undefined])
})

test('a click asks for a pond only from another pond', () => {
  const click = (scene: string) => pondFor({ scene, x: 58 / 64, y: 60 / 64 })
  expect([click('koi-pond'), click('koi-pond-night'), click('tide')]).toEqual(['koi-pond-night', undefined, undefined])
})

test('each pond has its own sign that Claude is working, which fades once it stops', () => {
  const board = { contextTokens: 1, contextWindow: 200_000, contextPercent: 60, weekly: [], agents: [] }
  const draw = (look: any, isWorking: boolean, sinceTurn: number) => drawKoi(board, {}, isWorking, 1e9 + sinceTurn, look, '', 1e9)
  const signs: [any, string][] = [[DAY, 'fill="#f0a52c"'], [NIGHT, 'class="rock"'], [SPRING, 'class="paddle"'], [AUTUMN, 'fill="#e8862a"'], [RAIN, 'class="paddle"'], [WINTER, 'fill="#f4b63f"']]
  for (const [look, sign] of signs) {
    expect(draw(look, true, 60_000)).toContain(sign)
    expect(draw(look, false, 500)).toContain(sign)
    expect(draw(look, false, 5000).includes(sign)).toBe(false)
    expect(drawKoi(board, {}, false, 0, look).includes(sign)).toBe(false)
    expect(/NaN|undefined|Infinity/.test(draw(look, true, 0))).toBe(false)
  }
})

test('winter has a penguin per agent, up to four, no koi, and an igloo that fills with context', () => {
  const agents = Array.from({ length: 5 }, (_, i) => ({ id: `${i}`, type: 'Explore', model: 'x' }))
  const draw = (contextPercent: number | null, n: number) =>
    drawKoi({ contextTokens: 1, contextWindow: 200_000, contextPercent, weekly: [], agents: agents.slice(0, n) }, {}, false, 5000, WINTER)
  const count = (svg: string, piece: string) => svg.split(piece).length - 1
  expect([0, 2, 5].map(n => count(draw(60, n), 'class="waddle"'))).toEqual([0, 2, 4])
  expect(draw(60, 5).includes('class="swim"')).toBe(false)
  expect([null, 60, 100].map(p => count(draw(p, 0), 'stroke-dasharray="4 4"'))).toEqual([10, 4, 0])
})

test('context is measured against the size the person picked, and follows a change', async ($, on) => {
  mock.store(on, {})
  const clock = mock.clock(on, { now: NOW })
  let size: number | undefined = 400_000
  on('command.register', () => ({ value: { command: 'pond' } }))
  on('theme.set', () => ({ value: { isDrawn: true } }) as any)
  on('session.start', (_: unknown, e: any) => ({ cwd: e.cwd }))
  on('agent.list', () => ({ value: [] }))
  on('session.usage', (_: unknown, e: any) => ({
    value: {
      startedAt: 0,
      rateLimits: [],
      context: { tokens: 200_000, window: 1_000_000, percent: 20, ...(e.breakdown && size ? { breakdown: { rawMaxTokens: size } } : {}) },
    },
  }) as any)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount(PANE)
  const shown = async () => JSON.stringify(await ui.findAll({ type: 'Text' }))
  expect(await shown()).toContain('200k of 400k')
  expect(await shown()).toContain('Context 50%')
  size = 500_000
  await clock.advance(25_000)
  expect(await shown()).toContain('200k of 500k')
  expect(await shown()).toContain('Context 40%')
  size = undefined
  await clock.advance(25_000)
  expect(await shown()).toContain('200k of 1.0M')
  await ui.unmount()
})

test('a footprint shows only once the penguin has stepped off it', () => {
  const agents = [{ id: 'a', type: 'Explore', model: 'x' }]
  const lap = 52
  const draw = (now: number) => drawKoi({ contextTokens: 1, contextWindow: 200_000, contextPercent: 1, weekly: [], agents }, {}, false, now, WINTER)
  const ages = (svg: string) =>
    [...svg.matchAll(/class="print"[^>]*?animation-delay:-([\d.]+)s" transform="translate\((-?[\d.]+)/g)].map(m => ({ age: Number(m[1]), x: Number(m[2]) }))
  // The first print is where the lap starts, at the loop's right end.
  const start = Number(/offset-distance:([\d.]+)%/.exec(draw(0))![1])
  expect(start).toBe(0)
  expect(ages(draw(0)).length).toBe(20)
  // Passing the start, that print's cycle is nearly over: it is hidden, then shows seconds later.
  expect(ages(draw(1000))[0]!.age / lap > 0.5).toBe(true)
  const shownAfter = lap - ages(draw(0))[0]!.age
  expect(shownAfter > 2 && shownAfter < 11).toBe(true)
  expect(/NaN|undefined/.test(draw(37_000))).toBe(false)
})
