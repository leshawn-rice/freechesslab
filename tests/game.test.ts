import { HOUSE_BOTS, PORTRAITS } from '@chesslab/shared/bots'
import { PIECE_ART } from '@chesslab/shared/pieces'
import { houseMove } from '@chesslab/shared/play'
import { describe, expect, it } from 'vitest'
import { afterTakeBack, checkGames, outcomeOf, replay, toPgn, type Game } from '../src/game/game'
import { checkSettings } from '../src/settings'

const game = (color: Game['color'], line: string, resigned?: boolean): Game => ({ color, moves: line ? line.split(' ') : [], resigned })
const outcome = (g: Game) => outcomeOf(g, replay(g.moves))
const FOOLS_MATE = 'f2f3 e7e5 g2g4 d8h4'

describe('the bots', () => {
  it('are thirteen, from weak to strong, and each has a portrait', () => {
    expect(HOUSE_BOTS).toHaveLength(13)
    expect(HOUSE_BOTS.map((b) => b.rating)).toEqual(HOUSE_BOTS.map((b) => b.rating).sort((a, b) => a - b))
    for (const { id } of HOUSE_BOTS) expect(PIECE_ART.rounded).toHaveProperty(PORTRAITS[id].piece)
  })
  it.each(HOUSE_BOTS.map((b) => [b.name, b] as const))('%s plays legal moves', (_, bot) => {
    const moves: string[] = []
    // replay() throws at an illegal move.
    for (let i = 0; i < 6; i++) moves.push(houseMove(bot, moves))
    expect(replay(moves).history()).toHaveLength(6)
  })
})

describe('the end of a game', () => {
  it('goes to the side that gave mate', () => {
    expect(outcome(game('w', FOOLS_MATE))).toEqual({ result: 'lost', how: 'Checkmate' })
    expect(outcome(game('b', FOOLS_MATE))?.result).toBe('won')
  })
  it('sees a repetition', () => expect(outcome(game('w', 'g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8'))?.how).toBe('Threefold repetition'))
  it('counts a resignation as a loss', () => expect(outcome(game('b', 'e2e4', true))?.result).toBe('lost'))
  it('is not there while the game goes on', () => expect(outcome(game('w', 'e2e4'))).toBeNull())
})

describe('taking back', () => {
  it.each([
    ['nothing before your first move', game('w', ''), null],
    ['your move while the bot thinks', game('w', 'e2e4'), 0],
    ['your move and the answer', game('w', 'e2e4 e7e5'), 0],
    ['nothing when only the bot has moved', game('b', 'e2e4'), null],
    ['your move as Black', game('b', 'e2e4 e7e5'), 1],
    ['your move and the answer as Black', game('b', 'e2e4 e7e5 g1f3'), 1]
  ])('takes back %s', (_, g, left) => expect(afterTakeBack(g)).toBe(left))
})

describe('saved data', () => {
  const good = { color: 'w', moves: ['e2e4', 'e7e5'] }
  it('is kept when it is fine', () => {
    const games = { milo: good, pip: { color: 'b', moves: [], resigned: true } }
    expect(checkGames(games)).toEqual(games)
    expect(checkSettings({ pieces: 'wood', board: 'blue', sound: 'off' })).toEqual({ pieces: 'wood', board: 'blue', sound: 'off' })
  })
  it.each([
    ['no game', null], ['a color that does not exist', { ...good, color: 'red' }], ['no moves', { color: 'w' }], ['moves that are not a list', { ...good, moves: 'e2e4' }],
    ['a move that is not text', { ...good, moves: [4] }], ['an illegal move', { ...good, moves: ['e2e5'] }], ['a move written another way', { ...good, moves: ['e4'] }]
  ])('leaves out a game with %s and keeps the others', (_, bad) => expect(checkGames({ milo: good, pip: bad })).toEqual({ milo: good }))
  it.each([[null], [[]], ['text'], [7]])('starts fresh from %j', (saved) => {
    expect(checkGames(saved)).toEqual({})
    expect(checkSettings(saved)).toEqual({})
  })
  it('leaves out settings that do not exist', () => expect(checkSettings({ pieces: 'toString', board: 'pink', sound: 'off', other: 1 })).toEqual({ sound: 'off' }))
})

it('writes the game as PGN', () => {
  const pgn = toPgn(game('b', FOOLS_MATE), 'Milo', 800)
  for (const part of ['[White "Milo"]', '[Black "You"]', '[WhiteElo "800"]', '[Result "0-1"]', '1. f3 e5 2. g4 Qh4#']) expect(pgn).toContain(part)
})
