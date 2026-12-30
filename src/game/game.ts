import { Chess } from 'chess.js'
import type { SharedGame } from '@chesslab/shared/game-format'
import { fieldsOf } from '../store'
import { endingOnBoard, type Ending } from './ending'

export type Side = 'w' | 'b'
export interface Game { color: Side; moves: string[]; resigned?: boolean; /** A move was taken back at some point. */ tookBack?: boolean }
export interface Outcome { result: 'won' | 'lost' | 'draw'; ending: Ending }

export const NEW_GAME: Game = { color: 'w', moves: [] }
export const other = (side: Side): Side => (side === 'w' ? 'b' : 'w')
export const sideName = (side: Side) => (side === 'w' ? 'White' : 'Black')

export function replay(moves: string[]): Chess {
  const chess = new Chess()
  for (const m of moves) chess.move(m)
  return chess
}

/** The saved games that can be played on. A damaged one is left out, so that bot starts a new game. */
export function checkGames(saved: unknown): Record<string, Game> {
  const good = Object.entries(fieldsOf(saved)).flatMap(([bot, game]): Array<[string, Game]> => {
    const { color, moves, resigned, tookBack } = fieldsOf(game)
    if ((color !== 'w' && color !== 'b') || !Array.isArray(moves) || !moves.every((m) => typeof m === 'string' && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(m))) return []
    try { replay(moves) } catch { return [] }
    return [[bot, { color, moves, ...(resigned === true && { resigned }), ...(tookBack === true && { tookBack }) }]]
  })
  return Object.fromEntries(good)
}

/** How a game ended, or null while it goes on. */
export function outcomeOf({ color, resigned }: Game, chess: Chess): Outcome | null {
  const ending = endingOnBoard(chess)
  if (ending) return { ending, result: ending !== 'Checkmate' ? 'draw' : chess.turn() === color ? 'lost' : 'won' }
  return resigned ? { ending: 'Resignation', result: 'lost' } : null
}

/** The result as it is written in a PGN file. */
export function resultOf({ color }: Game, outcome: Outcome | null): SharedGame['result'] {
  if (!outcome) return '*'
  if (outcome.result === 'draw') return '1/2-1/2'
  return (outcome.result === 'won') === (color === 'w') ? '1-0' : '0-1'
}

/** How many moves are left after taking one back, or null when there is none of yours to take back. */
export function afterTakeBack({ color, moves }: Game): number | null {
  const yours = color === 'w' ? 0 : 1
  const last = moves.length - 1 - (moves.length % 2 === yours ? 1 : 0)
  return last >= yours ? last : null
}

export function toPgn(game: Game, botName: string, botRating: number): string {
  const chess = replay(game.moves)
  const names = game.color === 'w' ? ['You', botName] : [botName, 'You']
  chess.setHeader('Event', 'ChessLab game')
  chess.setHeader('Site', 'freechesslab.com')
  chess.setHeader('White', names[0])
  chess.setHeader('Black', names[1])
  chess.setHeader(game.color === 'w' ? 'BlackElo' : 'WhiteElo', String(botRating))
  chess.setHeader('Result', resultOf(game, outcomeOf(game, chess)))
  return chess.pgn()
}
