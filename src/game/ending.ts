// Rules that the website and the API both use.
import type { SharedGame } from '@chesslab/shared/game-format'
import type { Chess } from 'chess.js'

export type Ending = NonNullable<SharedGame['ending']>

/** Shorter games say little about a bot, so they aren't sent, and the API doesn't take them. In half-moves. */
export const FEWEST_MOVES = 20

/** How a game ended by what is on the board, or null when it can go on. */
export function endingOnBoard(chess: Chess): Ending | null {
  if (chess.isCheckmate()) return 'Checkmate'
  if (chess.isStalemate()) return 'Stalemate'
  if (chess.isInsufficientMaterial()) return 'Insufficient material'
  if (chess.isThreefoldRepetition()) return 'Repetition'
  return chess.isDraw() ? '50-move rule' : null
}
