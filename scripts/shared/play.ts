// Picks a house bot's move: from its openings first, then from its search. The app does the same in bot-manager.ts, together
// with its other kinds of bots. This file goes away once the app's package has this function.
import { Chess } from 'chess.js'
import { BOOK_FROM } from '../shared/bots'
import { chooseMove, positionKey } from '../shared/engine'
import { bookMove } from '../shared/openings'
import type { HouseBot } from './bots'

export function houseMove(bot: HouseBot, moves: string[], random: () => number = Math.random): string {
  const rating = bot.rating
  const book = rating >= BOOK_FROM ? bookMove(moves, bot.openings, random, rating) : null
  if (book) return book
  const game = new Chess()
  const seen = moves.map((m) => {
    const key = positionKey(game.fen())
    game.move(m)
    return key
  })
  const uci = chooseMove(game.fen(), bot.level, random, seen)
  if (!uci) throw new Error(`${bot.name} has no legal move.`)
  return uci
}
