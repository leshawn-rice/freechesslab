import { BOARD_COLORS, type BoardColor } from '@chesslab/shared/board'
import { PIECE_SETS, type PieceSet } from '@chesslab/shared/pieces'
import { createStore, fieldsOf } from './store'

export interface Settings { pieces: PieceSet; board: BoardColor; sound: 'on' | 'off' }

const CHOICES: Record<keyof Settings, string[]> = { pieces: Object.keys(PIECE_SETS), board: Object.keys(BOARD_COLORS), sound: ['on', 'off'] }
/** The saved settings that still exist. */
export const checkSettings = (saved: unknown): Partial<Settings> =>
  Object.fromEntries(Object.entries(fieldsOf(saved)).filter(([name, value]) => Object.hasOwn(CHOICES, name) && CHOICES[name as keyof Settings].includes(value as string)))

const store = createStore<Partial<Settings>>('settings', {}, checkSettings)
const DEFAULTS: Settings = { pieces: 'rounded', board: 'green', sound: 'on' }

export const getSettings = (): Settings => ({ ...DEFAULTS, ...store.get() })
export const useSettings = (): Settings => ({ ...DEFAULTS, ...store.use() })
export const changeSettings = (change: Partial<Settings>) => store.set((now) => ({ ...now, ...change }))
