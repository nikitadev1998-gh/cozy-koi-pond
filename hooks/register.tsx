import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs, ThemeStyle } from 'claude-code'

import type { Board, SceneName, WeeklyLimit } from '../types'
import { DAY, drawKoi } from './koi'
import type { Pond } from './koi'
import { makeColors } from './make-colors.js'
import { pondAutumn, pondNight, pondRain, pondSpring, pondWinter } from './pond-themes'
import { AUTUMN, NIGHT, RAIN, SPRING } from './ponds'
import { contextLine, modelName, short, statusLine, topModels, total } from './scene'
import { pondFor, switcher } from './switcher'
import { WINTER } from './winter'

const PANE = 'koi-pond'
const EMPTY: Board = { contextTokens: null, contextWindow: 200_000, contextPercent: null, weekly: [], agents: [] }
const ACTIVE = ['pending', 'running', 'waiting']

const board = atom({ plugin: 'koi-pond', key: 'board' } as const, EMPTY, { shape: 'board-1' })
const tokens = atom({ plugin: 'koi-pond', key: 'tokens' } as const, {}, { shape: 'tokens-1' })
const isWorking = atom({ plugin: 'koi-pond', key: 'isWorking' } as const, false, { shape: 'working-1' })
const turnedAt = atom({ plugin: 'koi-pond', key: 'turnedAt' } as const, 0, { shape: 'turned-1' })
const scene = atom({ plugin: 'koi-pond', key: 'scene' } as const, 'koi-pond', { shape: 'scene-1' })

// The app's frost fades out over the stats, so it is off and each message
// carries its own paper instead, which stays under the words at any width.
const CLEAR = { blur: 0, opacity: 0 }

type Hex = `#${string}`
const paper = (reply: Hex, mine: Hex, border: Hex, words: Hex): ThemeStyle => ({
  AssistantMessage: { color: words, backgroundColor: reply, radius: 12, paddingX: 16, paddingY: 10 },
  UserMessage: { color: words, backgroundColor: mine, borderColor: border, borderWidth: 1, radius: 12 },
  ToolUse: { color: words, backgroundColor: reply, radius: 8, paddingX: 10 },
})

const pond = makeColors({
  label: 'Koi pond',
  only: 'light',
  // The app paints side panels in the code theme's color, so name one that has none.
  codeTheme: { light: 'claude-light' },
  roles: { accent: '#1f6f62', danger: '#b3261e', success: '#2f7a4a', warning: '#a86f14', pro: '#5b4b9a' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#cfe3dc',
        'surface-1': '#e2eee9',
        'surface-2': '#e2eee9',
        'text-primary': '#102b27',
        'text-secondary': '#173a35',
        'text-muted': '#2b524b',
      },
    },
    git: {
      added: '#1b5a30',
      removed: '#8f1f16',
      modified: '#6b4506',
      merged: '#50357c',
      closed: '#8f1f16',
      conflicting: '#7a350a',
      draft: '#2b524b',
    },
  },
})

const LABELS: Record<SceneName, string> = {
  'koi-pond': 'Koi pond',
  'koi-pond-night': 'Koi pond night',
  'koi-pond-spring': 'Koi pond spring',
  'koi-pond-autumn': 'Koi pond autumn',
  'koi-pond-rain': 'Koi pond rain',
  'koi-pond-winter': 'Koi pond winter',
}

type Draw = (board: Board, tokens: Record<string, number>, isWorking: boolean, now: number, turnedAt: number) => string
const pondIn =
  (name: SceneName, look: Pond): Draw =>
  (now, used, working, at, turned) =>
    drawKoi(now, used, working, at, look, switcher(name, look.strong), turned)
const DRAW: Record<SceneName, Draw> = {
  'koi-pond': pondIn('koi-pond', DAY),
  'koi-pond-night': pondIn('koi-pond-night', NIGHT),
  'koi-pond-spring': pondIn('koi-pond-spring', SPRING),
  'koi-pond-autumn': pondIn('koi-pond-autumn', AUTUMN),
  'koi-pond-rain': pondIn('koi-pond-rain', RAIN),
  'koi-pond-winter': pondIn('koi-pond-winter', WINTER),
}
const SCENES = Object.keys(LABELS) as SceneName[]
const sceneOf = (name: unknown) => SCENES.find(one => one === name)

const LOOKS: Record<SceneName, ThemeSetArgs> = {
  'koi-pond': {
    colors: pond.theme,
    overrideColorScheme: 'light',
    backdrop: { scene: 'koi-pond', glass: CLEAR },
    style: paper('#eaf3ef', '#fbfdfc', '#8fb5a8', '#102b27'),
  },
  'koi-pond-night': {
    colors: pondNight.theme,
    overrideColorScheme: 'dark',
    backdrop: { scene: 'koi-pond-night', glass: CLEAR },
    style: paper('#12303c', '#1b3f4c', '#33606e', '#f3f0e4'),
  },
  'koi-pond-spring': {
    colors: pondSpring.theme,
    overrideColorScheme: 'light',
    backdrop: { scene: 'koi-pond-spring', glass: CLEAR },
    style: paper('#fdf5f4', '#ffffff', '#e3bcc7', '#3a1b29'),
  },
  'koi-pond-autumn': {
    colors: pondAutumn.theme,
    overrideColorScheme: 'light',
    backdrop: { scene: 'koi-pond-autumn', glass: CLEAR },
    style: paper('#fbeed6', '#fff8ea', '#cfa671', '#2f170a'),
  },
  'koi-pond-rain': {
    colors: pondRain.theme,
    overrideColorScheme: 'dark',
    backdrop: { scene: 'koi-pond-rain', glass: CLEAR },
    style: paper('#1a323a', '#24424c', '#4b6f79', '#f5faf8'),
  },
  'koi-pond-winter': {
    colors: pondWinter.theme,
    overrideColorScheme: 'light',
    backdrop: { scene: 'koi-pond-winter', glass: CLEAR },
    style: paper('#f2f8fc', '#ffffff', '#93b9cf', '#122a3f'),
  },
}

function resetsIn(at: string | undefined, now: number): string {
  const ms = at === undefined ? NaN : Date.parse(at) - now
  if (!Number.isFinite(ms)) return 'Reset time unknown'
  if (ms <= 0) return 'Resetting now'
  const hours = Math.ceil(ms / 3_600_000)
  const days = Math.floor(hours / 24)
  return days > 0 ? `Resets in ${days}d ${hours % 24}h` : `Resets in ${hours}h`
}

async function wear($: EngineInterface, name: SceneName): Promise<void> {
  try {
    await $.theme.set(LOOKS[name])
  } catch (error) {
    // A build that takes no `style` refuses the whole look.
    $.ui.log(String(error))
    await $.theme.set({ ...LOOKS[name], style: undefined })
  }
}

async function setWorking($: EngineInterface, working: boolean): Promise<void> {
  if ((await read($, isWorking)) === working) return
  const now = await $.clock.now()
  await update($, turnedAt, () => now)
  await update($, isWorking, () => working)
}

async function choose($: EngineInterface, name: SceneName): Promise<void> {
  await update($, scene, () => name)
  // New chats open with the last pick.
  await $.store.set('scene', name)
  await wear($, name)
}

// The context size the person picked, which can be smaller than the model's own.
// Reading it means counting the whole context, so it is read at each turn's ends
// and now and then between, not at every look.
const RECOUNT = 20_000
let picked: { window: number; at: number } | undefined

async function windowOf($: EngineInterface, model: number, now: number, isFresh: boolean): Promise<number> {
  if (isFresh || picked === undefined || now - picked.at >= RECOUNT) {
    let window = model
    try {
      const { context } = await $.session.usage({ breakdown: 'summary' })
      window = context.breakdown?.rawMaxTokens || model
    } catch (error) {
      $.ui.log(String(error))
    }
    picked = { window, at: now }
  }
  return Math.min(model, picked.window)
}

async function refresh($: EngineInterface, isFresh = false): Promise<void> {
  const [usage, agents, now] = await Promise.all([$.session.usage(), $.agent.list(), $.clock.now()])
  const weekly: WeeklyLimit[] = usage.rateLimits
    .filter(limit => limit.kind.startsWith('seven_day'))
    .map(limit => {
      const scope = limit.kind.slice('seven_day'.length).replace(/_/g, ' ').trim()
      return {
        label: scope ? `weekly ${scope}` : 'weekly limit',
        percent: Math.round(limit.percentUsed),
        resets: resetsIn(limit.resetsAt, now),
      }
    })
  const contextWindow = await windowOf($, usage.context.window, now, isFresh)
  const contextTokens = usage.context.tokens ?? null
  const next: Board = {
    contextTokens,
    contextWindow,
    contextPercent: contextTokens === null ? null : Math.min(100, Math.round((contextTokens / contextWindow) * 100)),
    weekly,
    agents: agents
      .filter(agent => ACTIVE.includes(agent.status))
      .map(agent => ({ id: agent.id, type: agent.type, model: modelName(agent.model ?? '') })),
  }
  // A write redraws the scene and restarts its animations, so skip equal ones.
  if (JSON.stringify(await read($, board)) !== JSON.stringify(next)) {
    await update($, board, () => next)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = [...pond.problems, ...pondNight.problems, ...pondSpring.problems, ...pondAutumn.problems, ...pondRain.problems, ...pondWinter.problems].find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) $.ui.log(unpainted)
    const saved = sceneOf(await $.store.get('scene')) ?? 'koi-pond'
    await update($, scene, () => saved)
    await wear($, saved)
    await $.command.register({ name: 'pond', description: 'Show context, tokens, limits and subagents in a pane' })
    await $.command.register({ name: 'scene', description: 'Switch the background', argumentHint: '[koi-pond|night|spring|autumn|rain|winter]' })
    // Nothing is raised when a held subagent settles, so look again as well.
    $.clock.every(5000, () => void refresh($))
    // A turn cut off by a restart never reported its end.
    await update($, isWorking, () => false)
    const started = await next(e)
    await refresh($, true)
    return started
  })

  on('command.run', { command: 'pond' }, async $ => {
    await refresh($, true)
    await $.ui.open({ id: PANE, title: 'Session stats' })
    return { text: 'Session stats pane opened.' }
  })

  on('command.run', { command: 'scene' }, async ($, e) => {
    const asked = e.args.trim().toLowerCase().replace(/\s+/g, '-')
    const following = SCENES[(SCENES.indexOf(await read($, scene)) + 1) % SCENES.length]
    const chosen = asked === '' ? following : (sceneOf(asked) ?? sceneOf(`koi-pond-${asked}`))
    if (chosen === undefined) {
      return { text: `Choose a background: ${SCENES.map(one => `/scene ${one}`).join(', ')}.` }
    }
    await choose($, chosen)
    return { text: `Background set to ${LABELS[chosen]}.` }
  })

  on('ui.pointer', async ($, e, next) => {
    const picked = pondFor(e)
    if (picked !== undefined) await choose($, picked)
    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      await setWorking($, true)
      await refresh($, true)
    }
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) await setWorking($, false)
    const done = await next(e)
    await refresh($, e.agentId === undefined)
    return done
  })

  on('turn.step', async function* ($, e, next) {
    const response = yield* next(e)
    const usage = response.usage
    if (usage) {
      // Cache reads resend the same words every step, so they are left out.
      const fresh = usage.input_tokens + usage.cache_creation_input_tokens + usage.output_tokens
      await update($, tokens, all => ({ ...all, [usage.model]: (all[usage.model] ?? 0) + fresh }))
    }
    return response
  })

  on('agent.spawn', async ($, e, next) => {
    const spawned = await next(e)
    await refresh($)
    return spawned
  })

  on('session.measure', async ($, e, next) => {
    const measured = await next(e)
    await refresh($)
    return measured
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.plugin !== 'koi-pond') return next(e)
    const { Svg } = $.ui.resolve(e)
    const now = await read($, board)
    const working = await read($, isWorking)
    const used = await read($, tokens)
    const name = sceneOf(e.props.scene) ?? 'koi-pond'
    return (
      <Svg
        source={DRAW[name](now, used, working, await $.clock.now(), await read($, turnedAt))}
        alt={`${LABELS[name]}. ${statusLine(now, working)}.`}
        isInteractive
      />
    )
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const isTerminal = e.surface === 'terminal'
    const level = (label: string, percent: number, detail: string) => (
      <Box flexDirection="column">
        <Text bold>{`${label} ${percent}%`}</Text>
        <Box width="100%" height={isTerminal ? 1 : 0.3} backgroundColor={isTerminal ? 'userMessageBackground' : 'promptBorder'}>
          <Box width={`${Math.min(100, Math.max(0, percent))}%`} height={isTerminal ? 1 : 0.3} backgroundColor={percent >= 90 ? 'error' : 'success'} />
        </Box>
        <Text dimColor>{detail}</Text>
      </Box>
    )
    const now = await read($, board)
    const used = await read($, tokens)
    return (
      <Box flexDirection="column" gap={1}>
        <Text bold>{statusLine(now, await read($, isWorking))}</Text>
        {now.agents.map(agent => (
          <Text>
            {agent.type}, {agent.model}
          </Text>
        ))}
        {level('Context', now.contextPercent ?? 0, contextLine(now))}
        {now.weekly.length === 0 && <Text dimColor>Weekly limit: no reading yet</Text>}
        {now.weekly.map(limit => level(limit.label === 'weekly limit' ? 'Weekly limit' : `Limit, ${limit.label}`, limit.percent, limit.resets))}
        <Text bold>{short(total(used))} tokens</Text>
        {topModels(used).map(([model, n]) => (
          <Text>
            {modelName(model)}, {short(n)}
          </Text>
        ))}
      </Box>
    )
  })
}
