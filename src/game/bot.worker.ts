import { HOUSE_BOTS } from '@chesslab/shared/bots'
import { houseMove } from '@chesslab/shared/play'

export interface Question { id: number; bot: string; moves: string[] }
export type Answer = { id: number; uci: string } | { id: number; error: string }

addEventListener('message', ({ data: { id, bot, moves } }: MessageEvent<Question>) => {
  let answer: Answer
  try { answer = { id, uci: houseMove(HOUSE_BOTS.find((b) => b.id === bot)!, moves) } } catch (e) { answer = { id, error: (e as Error).message } }
  postMessage(answer)
})
