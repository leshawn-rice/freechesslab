// Decides whether something that was sent is a game that ChessLab could have played, by playing it again.
import { HOUSE_BOTS } from '@chesslab/shared/bots'
import { GAME_FORMAT, MOST_MOVES, type SharedGame } from '@chesslab/shared/game-format'
import { Chess } from 'chess.js'
import { drawOnBoard, endingOnBoard, FEWEST_MOVES } from '../../src/game/ending'

export type Source = SharedGame['source']

/** The app has these too. The package from the app only lists the bots that play on the website. */
const BOTS = new Set([...HOUSE_BOTS.map((b) => b.id), 'maia', 'stockfish', 'stockfish-full'])
/** Minutes and seconds per move of the clocks in the app. Any other value could be used to mark a player. */
const CLOCKS = ['1+0', '3+2', '5+0', '10+0', '15+10', '30+0']
const SITES = ['chesscom', 'lichess'], PACES = ['Bullet', 'Blitz', 'Rapid', 'Classical', 'Daily']

type Fields = Record<string, unknown>
const isObject = (x: unknown): x is Fields => typeof x === 'object' && x !== null && !Array.isArray(x)
const isRating = (x: unknown): x is number => Number.isInteger(x) && (x as number) >= 0 && (x as number) <= 4000
/** The app and the website round these, because an exact rating could point to someone. */
const isRounded = (x: unknown): x is number => isRating(x) && x % 100 === 0

/** False for a format this version can't read, such as one from a newer app. */
export const isKnownFormat = (x: unknown): boolean => !isObject(x) || x.v === GAME_FORMAT

function clockOf(x: unknown): SharedGame['clock'] | undefined {
  if (x === null) return null
  if (!isObject(x) || typeof x.minutes !== 'number' || typeof x.increment !== 'number') return undefined
  const { minutes, increment } = x
  return CLOCKS.includes(`${minutes}+${increment}`) ? { minutes, increment } : undefined
}
function siteOf(x: unknown): SharedGame['site'] | undefined {
  if (x === null) return null
  return isObject(x) && SITES.includes(x.name as string) && PACES.includes(x.pace as string) && isRounded(x.rating) ? { name: x.name, pace: x.pace, rating: x.rating } as SharedGame['site'] : undefined
}

/** The board after these moves, or null when one of them is illegal or comes after the end of the game. */
function played(moves: unknown): Chess | null {
  if (!Array.isArray(moves) || moves.length < FEWEST_MOVES || moves.length > MOST_MOVES) return null
  const chess = new Chess()
  for (const uci of moves) {
    // After mate or stalemate there is no legal move, so only the draws need a look.
    if (typeof uci !== 'string' || !/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci) || drawOnBoard(chess)) return null
    try {
      // chess.js accepts a promotion on any move and ignores it, so compare what it played.
      if (chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).lan !== uci) return null
    } catch { return null }
  }
  return chess
}

/** Whether the game can have ended this way on this board. */
function fits(chess: Chess, ending: unknown, result: string, timed: boolean): boolean {
  const turn = chess.turn(), lost = turn === 'w' ? '0-1' : '1-0'
  const onBoard = endingOnBoard(chess)
  if (onBoard) return ending === onBoard && result === (onBoard === 'Checkmate' ? lost : '1/2-1/2')
  switch (ending) {
    case 'Resignation': return result !== '1/2-1/2'
    case 'Agreement': return result === '1/2-1/2'
    case 'Time': {
      // The clock of the side to move ran out. A lone king can't win, so that is a draw.
      const alone = chess.board().flat().filter((p) => p && p.color !== turn).length === 1
      return timed && result === (alone ? '1/2-1/2' : lost)
    }
    default: return false
  }
}

/**
 * The game with only the known fields, in a fixed order, or null when something about it is wrong.
 * `source` is where the request came from. A game has to say the same.
 */
export function checkGame(x: unknown, source: Source): SharedGame | null {
  if (!isObject(x) || x.v !== GAME_FORMAT || x.source !== source) return null
  const { app, bot, botRating, color, result, ending, rating } = x
  if (typeof app !== 'string' || app.length > 20 || !/^\d+\.\d+\.\d+(-[a-z0-9.]+)?$/.test(app)) return null
  if (typeof bot !== 'string' || !BOTS.has(bot) || !(botRating === null || isRating(botRating))) return null
  if ((color !== 'w' && color !== 'b') || (result !== '1-0' && result !== '0-1' && result !== '1/2-1/2')) return null
  if (!(rating === null || isRounded(rating))) return null
  const clock = clockOf(x.clock), site = siteOf(x.site)
  if (clock === undefined || site === undefined) return null
  const chess = played(x.moves)
  if (!chess || !fits(chess, ending, result, clock !== null)) return null
  return { v: GAME_FORMAT, source, app, bot, botRating, color, moves: x.moves as string[], result, ending: ending as SharedGame['ending'], clock, rating, site }
}
