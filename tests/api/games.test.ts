import { GAME_FORMAT, MOST_GAMES, MOST_MOVES, type SharedGame } from '@chesslab/shared/game-format'
import { describe, expect, it } from 'vitest'
import { AddressLimit, GAMES_FROM_ONE, REQUESTS_A_DAY, senderOf } from '../../api/src/addresses'
import { checkGame } from '../../api/src/check'
import { MOST_BYTES, takeGames, type Parts } from '../../api/src/games'
import { StorageError } from '../../api/src/azure'
import { nameOf } from '../../api/src/storage'

const line = (moves: string) => moves.split(' ')
/** From the app's own example. */
const ITALIAN = line('e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3 f8c5 e1g1 d7d6 c2c3 c8g4 h2h3 g4h5 g2g4 h5g6 b2b4 c5b6 a2a4 a7a5')
const SHUFFLE = line('g1f3 g8f6 f3g1 f6g8')
/** White mates on move 11. */
const MATE = line('a2a3 a7a6 a3a4 a6a5 h2h3 h7h6 h3h4 h6h5 b1c3 b8c6 c3b1 c6b8 e2e4 e7e5 d1f3 b8c6 f1c4 c6d4 c2c3 d4b3 f3f7')
const game = (over: Partial<Record<keyof SharedGame, unknown>> = {}) => ({
  v: GAME_FORMAT, source: 'app', app: '0.11.0', bot: 'milo', botRating: 800, color: 'w', moves: ITALIAN, result: '1-0', ending: 'Resignation', clock: { minutes: 10, increment: 0 }, rating: 900, site: null, ...over
})

describe('a game', () => {
  const ok = (over: Parameters<typeof game>[0] = {}) => checkGame(game(over), 'app') !== null

  it('is kept as it was sent', () => expect(checkGame(game(), 'app')).toEqual(game()))
  it('keeps only the known fields', () => expect(checkGame({ ...game(), name: 'someone', clock: { minutes: 10, increment: 0, left: 5 } }, 'app')).toEqual(game()))
  it('has to come from where it says', () => {
    expect(checkGame(game(), 'site')).toBeNull()
    expect(checkGame(game({ source: 'site' }), 'site')).not.toBeNull()
  })
  it('can be with any bot that the app shares', () => {
    for (const bot of ['pip', 'soren', 'maia', 'stockfish', 'stockfish-full']) expect(ok({ bot }), bot).toBe(true)
    for (const bot of ['coach', 'double', 'custom-1', 'toString', '', 5, null]) expect(ok({ bot }), String(bot)).toBe(false)
  })
  it('has legal moves', () => {
    expect(ok({ moves: [...ITALIAN.slice(0, 19), 'a7a2'] })).toBe(false)
    expect(ok({ moves: [...ITALIAN.slice(0, 19), 'a7a5q'] })).toBe(false)
    expect(ok({ moves: [...ITALIAN.slice(0, 19), 'a5'] })).toBe(false)
    expect(ok({ moves: [...ITALIAN.slice(0, 19), null] })).toBe(false)
  })
  it('has at least ten moves each, and not too many', () => {
    expect(ok({ moves: ITALIAN.slice(0, 19) })).toBe(false)
    expect(ok({ moves: Array(MOST_MOVES + 1).fill('e2e4') })).toBe(false)
  })
  it('ends as the board says', () => {
    expect(ok({ moves: MATE, result: '1-0', ending: 'Checkmate' })).toBe(true)
    for (const over of [{ result: '0-1', ending: 'Checkmate' }, { result: '1/2-1/2', ending: 'Agreement' }, { result: '1-0', ending: 'Resignation' }]) expect(ok({ moves: MATE, ...over }), JSON.stringify(over)).toBe(false)
    for (const ending of ['Checkmate', 'Stalemate', 'Repetition', '50-move rule', 'Insufficient material', 'Abandoned', 'Unfinished', 'Other', null]) for (const result of ['1-0', '0-1', '1/2-1/2']) expect(ok({ result, ending }), `${ending} ${result}`).toBe(false)
  })
  it('stops when it is over', () => {
    const drawn = [...ITALIAN, ...line('f3h2 f6d7 h2f3 d7f6 f3h2 f6d7 h2f3 d7f6')]
    expect(ok({ moves: drawn, result: '1/2-1/2', ending: 'Repetition' })).toBe(true)
    expect(ok({ moves: [...drawn, 'f3h2'] })).toBe(false)
    expect(ok({ moves: [...SHUFFLE, ...SHUFFLE, ...ITALIAN], result: '1-0' })).toBe(false)
  })
  it('has a winner when someone resigned, and none after a draw offer', () => {
    expect(ok({ result: '0-1' })).toBe(true)
    expect(ok({ result: '1/2-1/2' })).toBe(false)
    expect(ok({ result: '1/2-1/2', ending: 'Agreement' })).toBe(true)
    expect(ok({ ending: 'Agreement' })).toBe(false)
  })
  it('is lost on time by the side to move, if there was a clock', () => {
    expect(ok({ result: '0-1', ending: 'Time' })).toBe(true)
    expect(ok({ result: '1-0', ending: 'Time' })).toBe(false)
    expect(ok({ result: '1/2-1/2', ending: 'Time' })).toBe(false)
    expect(ok({ result: '0-1', ending: 'Time', clock: null })).toBe(false)
  })
  it('has ratings that are rounded', () => {
    const site = { name: 'lichess', pace: 'Rapid', rating: 1600 }
    expect(ok({ site, rating: null, botRating: null })).toBe(true)
    for (const over of [{ rating: 912 }, { rating: '900' }, { rating: -100 }, { rating: 5000 }, { rating: NaN }, { site: { ...site, rating: 1612 } }, { site: { ...site, name: 'fide' } }, { site: { ...site, pace: 'Fast' } }, { site: 'lichess' }, { site: undefined }, { botRating: 1e9 }, { botRating: 800.5 }, { botRating: '800' }])
      expect(ok(over), JSON.stringify(over)).toBe(false)
  })
  it('names a version and a clock that can be real', () => {
    expect(ok({ app: '0.11.0-dev' })).toBe(true)
    for (const over of [{ app: 'my name' }, { app: `1.0.0-${'a'.repeat(40)}` }, { clock: { minutes: 0, increment: 0 } }, { clock: { minutes: 10 } }, { clock: { minutes: 10, increment: 1 } }, { clock: { minutes: 10.5, increment: 0 } }, { clock: { minutes: '10', increment: 0 } }, { clock: [] }, { clock: undefined }]) expect(ok(over), JSON.stringify(over)).toBe(false)
  })
  it('has a name that depends only on what is in it', () => {
    const sorted = Object.fromEntries(Object.entries(game()).reverse())
    expect(nameOf(checkGame(sorted, 'app')!)).toBe(nameOf(checkGame(game(), 'app')!))
    expect(nameOf(checkGame(game({ color: 'b' }), 'app')!)).not.toBe(nameOf(checkGame(game(), 'app')!))
  })
})

describe('the sender', () => {
  it('is the last address, without its port', () => {
    expect(senderOf('10.0.0.1, 192.0.2.7:50123')).toBe('192.0.2.7')
    expect(senderOf('192.0.2.7')).toBe('192.0.2.7')
    expect(senderOf('::ffff:192.0.2.7')).toBe('192.0.2.7')
  })
  it('is a whole network for IPv6', () => {
    for (const a of ['[2001:db8:1:2:3:4:5:6]:443', '2001:DB8:1:2::9', '2001:0db8:0001:0002::']) expect(senderOf(a), a).toBe('2001:db8:1:0')
    expect(senderOf('2001:db8:1:12ff::1')).toBe(senderOf('2001:db8:1:1200::1'))
    expect(senderOf('2001:db8:1:12ff::1')).not.toBe(senderOf('2001:db8:1:1300::1'))
    expect(senderOf('2001:db8::1')).toBe('2001:db8:0:0')
    expect(senderOf('::1')).toBe('0:0:0:0')
  })
  it('is unknown when the header makes no sense', () => { for (const a of [null, '', 'x', '1.2.3.4, evil', '[::1', '999.1.1.1:80']) expect(senderOf(a), String(a)).toBe('unknown') })
  it('may send as many requests as games in a day, because the website sends each game by itself', () => {
    expect(REQUESTS_A_DAY).toBe(GAMES_FROM_ONE)
    const limit = new AddressLimit(), day = new Date('2027-01-10T10:00:00Z')
    for (let i = 0; i < REQUESTS_A_DAY; i++) expect(limit.request(`10.0.0.${i}, 192.0.2.7:${1000 + i}`, day)).toBe(true)
    expect(limit.request('192.0.2.7:9', day)).toBe(false)
    expect(limit.request('192.0.2.8:9', day)).toBe(true)
    expect(limit.request('192.0.2.7:9', new Date('2027-01-11T00:00:00Z'))).toBe(true)
  })
  it('may send sixty games a day, and the rest the next day', () => {
    const limit = new AddressLimit(), day = new Date('2027-01-10T10:00:00Z'), next = new Date('2027-01-11T10:00:00Z')
    for (let i = 0; i < GAMES_FROM_ONE / MOST_GAMES; i++) expect(limit.games('192.0.2.7', MOST_GAMES, day)).toBe(true)
    expect(limit.games('192.0.2.7', 1, day)).toBe(false)
    expect(limit.games('192.0.2.8', MOST_GAMES, day)).toBe(true)
    expect(limit.games('192.0.2.7', MOST_GAMES, next)).toBe(true)
  })
  it('is not kept in a way that shows the address', () => {
    const limit = new AddressLimit()
    limit.request('192.0.2.7:9', new Date())
    expect([...(limit as unknown as { counts: Map<string, unknown> }).counts.keys()].join()).not.toContain('192.0.2')
  })
})

describe('a request', () => {
  const SITE = 'https://freechesslab.com'
  const send = async (body: string | unknown[], { headers = {}, ...over }: Partial<Parts> & { headers?: Record<string, string> } = {}) => {
    const kept: SharedGame[] = [], logs: string[] = []
    const status = await takeGames(
      { headers: new Headers({ 'content-type': 'application/json', 'x-forwarded-for': '192.0.2.7:1', ...headers }), body: new Response(typeof body === 'string' ? body : JSON.stringify(body)).body },
      { origins: [SITE], addresses: new AddressLimit(), room: async () => true, add: async (g) => { kept.push(...g) }, log: (l) => logs.push(l), ...over }
    )
    return { status, kept, logs }
  }

  it('stores good games and skips the others', async () => {
    const { status, kept } = await send([game(), game({ result: '1/2-1/2' }), 5, null, game({ color: 'b', result: '0-1' })])
    expect(status).toBe(202)
    expect(kept).toEqual([game(), game({ color: 'b', result: '0-1' })])
  })
  it('stores a game once when it is in there twice', async () => expect((await send([game(), game()])).kept).toHaveLength(1))
  it('answers "received" when there is nothing to keep', async () => {
    const full = async () => { throw new Error('not needed') }
    expect((await send([], { room: full })).status).toBe(202)
    expect((await send([game({ bot: 'x' })], { room: full })).status).toBe(202)
  })
  it('is refused for good when it can never be read', async () => {
    for (const body of ['{', '{}', '"x"', 'null']) expect((await send(body)).status, body).toBe(400)
    expect((await send([game()], { headers: { 'content-type': 'text/plain' } })).status).toBe(400)
    expect((await send(Array(MOST_GAMES + 1).fill(game()))).status).toBe(413)
    expect((await send(' '.repeat(MOST_BYTES + 1))).status).toBe(413)
    expect((await send([game()], { headers: { 'content-length': '999999' } })).status).toBe(413)
    expect((await send([game(), game({ v: 2 })]))).toMatchObject({ status: 422, kept: [] })
  })
  it('is kept by the app when its body did not get here', async () => {
    expect((await send('')).status).toBe(411)
    expect((await send('', { headers: { 'content-length': '0' } })).status).toBe(400)
  })
  it('stops reading when it is too long', async () => {
    let parts = 0
    const endless = { async *[Symbol.asyncIterator]() { for (;;) { parts++; yield new Uint8Array(10_000) } } }
    expect(await takeGames({ headers: new Headers({ 'content-type': 'application/json' }), body: endless }, { origins: [], addresses: new AddressLimit(), room: async () => true, add: async () => undefined, log: () => undefined })).toBe(413)
    expect(parts).toBe(11)
  })
  it('fits the largest one that the app can send', () => {
    const largest = game({ app: '10.10.10-dev', bot: 'stockfish-full', botRating: 3300, moves: Array(MOST_MOVES).fill('a7a8q'), ending: 'Insufficient material', site: { name: 'chesscom', pace: 'Classical', rating: 1600 } })
    expect(JSON.stringify(Array(MOST_GAMES).fill(largest)).length).toBeLessThan(MOST_BYTES)
  })
  it('counts as the website or the app by its origin', async () => {
    const mine = game({ source: 'site' })
    expect((await send([mine, game()], { headers: { origin: SITE } })).kept).toEqual([mine])
    expect((await send([mine, game()])).kept).toEqual([game()])
    for (const origin of ['https://example.com', 'null', `${SITE}.example.com`]) expect((await send([mine], { headers: { origin } }))).toMatchObject({ status: 403, kept: [] })
  })
  it('has to wait when an address or the day is full', async () => {
    const addresses = new AddressLimit()
    for (let i = 0; i < REQUESTS_A_DAY; i++) expect((await send([game()], { addresses })).kept).toHaveLength(1)
    expect((await send([game()], { addresses }))).toMatchObject({ status: 429, kept: [] })
    const other = new AddressLimit()
    other.games('192.0.2.7', GAMES_FROM_ONE, new Date())
    expect((await send([game()], { addresses: other }))).toMatchObject({ status: 429, kept: [] })
    expect((await send([game()], { room: async () => false }))).toMatchObject({ status: 429, kept: [] })
  })
  it('counts games that break a rule, but not games that have to come again', async () => {
    const addresses = new AddressLimit(), full = Array(MOST_GAMES).fill(game({ bot: 'x' }))
    const fails = async () => { throw new Error() }
    for (let i = 0; i < 5; i++) expect((await send(Array(MOST_GAMES).fill(game()), { addresses, add: fails })).status).toBe(503)
    for (let i = 0; i < 5; i++) expect((await send([game()], { addresses, room: async () => false })).status).toBe(429)
    for (let i = 0; i < GAMES_FROM_ONE / MOST_GAMES; i++) expect((await send(full, { addresses })).status).toBe(202)
    expect((await send([game()], { addresses })).status).toBe(429)
  })
  it('has to come again when storage fails, and the log says nothing about it', async () => {
    const secret = new Error('from 192.0.2.7 with e2e4')
    expect(await send([game()], { add: async () => { throw secret } })).toMatchObject({ status: 503, logs: ['Unexpected Error'] })
    expect(await send([game()], { room: async () => { throw new StorageError('Could not count games', secret) } })).toMatchObject({ status: 503, logs: ['Could not count games: Error'] })
  })
})
