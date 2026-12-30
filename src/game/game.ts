import { Chess } from 'chess.js'

export type Side = 'w' | 'b'
export interface Game { color: Side; moves: string[]; resigned?: boolean }
export interface Outcome { result: 'won' | 'lost' | 'draw'; how: string }

export const NEW_GAME: Game = { color: 'w', moves: [] }
export const other = (side: Side): Side => (side === 'w' ? 'b' : 'w')
export const sideName = (side: Side) => (side === 'w' ? 'White' : 'Black')

export function replay(moves: string[]): Chess {
  const chess = new Chess()
  for (const m of moves) chess.move(m)
  return chess
}

/** How a game ended, or null while it goes on. */
export function outcomeOf({ color, resigned }: Game, chess: Chess): Outcome | null {
  if (chess.isCheckmate()) return { result: chess.turn() === color ? 'lost' : 'won', how: 'Checkmate' }
  if (chess.isStalemate()) return { result: 'draw', how: 'Stalemate' }
  if (chess.isInsufficientMaterial()) return { result: 'draw', how: 'Not enough pieces to mate' }
  if (chess.isThreefoldRepetition()) return { result: 'draw', how: 'Threefold repetition' }
  if (chess.isDraw()) return { result: 'draw', how: 'Fifty moves without progress' }
  return resigned ? { result: 'lost', how: 'You resigned' } : null
}

/** How many moves are left after taking one back, or null when there is none of yours to take back. */
export function afterTakeBack({ color, moves }: Game): number | null {
  const yours = color === 'w' ? 0 : 1
  const last = moves.length - 1 - (moves.length % 2 === yours ? 1 : 0)
  return last >= yours ? last : null
}

export function toPgn(game: Game, botName: string, botRating: number): string {
  const chess = replay(game.moves)
  const outcome = outcomeOf(game, chess)
  const winner = outcome?.result === 'draw' ? null : outcome?.result === 'won' ? game.color : other(game.color)
  const names = game.color === 'w' ? ['You', botName] : [botName, 'You']
  chess.setHeader('Event', 'ChessLab game')
  chess.setHeader('Site', 'freechesslab.com')
  chess.setHeader('White', names[0])
  chess.setHeader('Black', names[1])
  chess.setHeader(game.color === 'w' ? 'BlackElo' : 'WhiteElo', String(botRating))
  chess.setHeader('Result', !outcome ? '*' : winner === null ? '1/2-1/2' : winner === 'w' ? '1-0' : '0-1')
  return chess.pgn()
}
