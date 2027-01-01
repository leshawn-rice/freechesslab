import { HOUSE_BOTS } from '@chesslab/shared/bots'
import { describe, expect, it } from 'vitest'
import { checkGame } from '../api/src/check'
import type { Game } from '../src/game/game'
import { askedWait, checkRating, NO_RATING, sharedGame } from '../src/game/share'

const MOVES = 'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3 f8c5 e1g1 d7d6 c2c3 c8g4 h2h3 g4h5 g2g4 h5g6 b2b4 c5b6 a2a4 a7a5'.split(' ')
const MATE = 'a2a3 a7a6 a3a4 a6a5 h2h3 h7h6 h3h4 h6h5 b1c3 b8c6 c3b1 c6b8 e2e4 e7e5 d1f3 b8c6 f1c4 c6d4 c2c3 d4b3 f3f7'.split(' ')
const game = (over: Partial<Game> = {}): Game => ({ color: 'w', moves: MOVES, resigned: true, ...over })
const [bot] = HOUSE_BOTS
const share = (over?: Partial<Game>, rating = NO_RATING) => sharedGame(game(over), bot, rating)

describe('a finished game', () => {
  it('has these fields and no others', () => expect(share()).toEqual({
    v: 1, source: 'site', app: expect.stringMatching(/^\d+\.\d+\.\d+/), bot: bot.id, botRating: bot.rating, color: 'w', moves: MOVES, result: '0-1', ending: 'Resignation', clock: null, rating: null, site: null
  }))
  it('is taken by the API', () => {
    const draw = [...MOVES, ...'f3h2 f6d7 h2f3 d7f6 f3h2 f6d7 h2f3 d7f6'.split(' ')]
    for (const [over, result] of [[{}, '0-1'], [{ color: 'b' }, '1-0'], [{ moves: MATE, resigned: false }, '1-0'], [{ moves: draw, resigned: false }, '1/2-1/2']] as Array<[Partial<Game>, string]>) {
      const sent = share(over, { name: 'chesscom', pace: 'Blitz', rating: 1234 })
      expect(sent?.result).toBe(result)
      expect(checkGame(JSON.parse(JSON.stringify(sent)), 'site')).toEqual(sent)
    }
    for (const b of HOUSE_BOTS) expect(checkGame(sharedGame(game(), b, NO_RATING), 'site'), b.id).not.toBeNull()
  })
  it('is only sent when it is over, long enough and without a move taken back', () => {
    expect(share({ resigned: false })).toBeNull()
    expect(share({ tookBack: true })).toBeNull()
    expect(share({ moves: MOVES.slice(0, 19) })).toBeNull()
  })
  it('has a rounded rating', () => {
    expect(share({}, { name: 'lichess', pace: 'Rapid', rating: 1549 })?.site).toEqual({ name: 'lichess', pace: 'Rapid', rating: 1500 })
    expect(share({}, { name: 'lichess', pace: 'Rapid', rating: null })?.site).toBeNull()
  })
})

describe('a typed rating', () => {
  it('is kept when it is possible', () => expect(checkRating({ name: 'chesscom', pace: 'Blitz', rating: 1234 })).toEqual({ name: 'chesscom', pace: 'Blitz', rating: 1234 }))
  it('is left out when it is not', () => {
    for (const rating of [0, 99, 3501, NaN, '1500', null]) expect(checkRating({ name: 'chesscom', pace: 'Blitz', rating }).rating, String(rating)).toBeNull()
    for (const saved of [null, 5, [], {}, { name: 'fide', pace: 'Blitz', rating: 1500 }]) expect(checkRating(saved)).toEqual(NO_RATING)
  })
})

it('reads the wait that a server asks for as seconds or as a date', () => {
  const now = Date.parse('2027-01-01T00:00:00Z')
  expect(askedWait('30', now)).toBe(30)
  expect(askedWait('Fri, 01 Jan 2027 00:02:00 GMT', now)).toBe(120)
  for (const none of [null, '', 'soon', '0', 'Thu, 31 Dec 2026 23:00:00 GMT']) expect(askedWait(none, now)).toBe(0)
})
