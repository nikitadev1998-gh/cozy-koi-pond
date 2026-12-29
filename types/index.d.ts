export type WorkingAgent = { id: string; type: string; model: string }
export type WeeklyLimit = { label: string; percent: number; resets: string }
export type SceneName = 'koi-pond' | 'koi-pond-night' | 'koi-pond-spring' | 'koi-pond-autumn' | 'koi-pond-rain' | 'koi-pond-winter'
export type Board = {
  contextTokens: number | null
  contextWindow: number
  contextPercent: number | null
  weekly: WeeklyLimit[]
  agents: WorkingAgent[]
}

declare module 'claude-code' {
  interface PluginState {
    'koi-pond': {
      board: Shaped<Board>
      tokens: Shaped<Record<string, number>>
      isWorking: Shaped<boolean>
      /** When `isWorking` last changed, in clock milliseconds. */
      turnedAt: Shaped<number>
      scene: Shaped<SceneName>
    }
  }
}
