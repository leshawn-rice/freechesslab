import type { BoardColor } from '@chesslab/shared/board'
import type { PieceSet } from '@chesslab/shared/pieces'
import { createStore } from './store'

export interface Settings { pieces: PieceSet; board: BoardColor; sound: 'on' | 'off' }

const store = createStore<Partial<Settings>>('settings', {})
const DEFAULTS: Settings = { pieces: 'rounded', board: 'green', sound: 'on' }

export const getSettings = (): Settings => ({ ...DEFAULTS, ...store.get() })
export const useSettings = (): Settings => ({ ...DEFAULTS, ...store.use() })
export const changeSettings = (change: Partial<Settings>) => store.set((now) => ({ ...now, ...change }))
