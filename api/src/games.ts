// Answers a request that brings finished games. The app goes by the status alone:
//   202            it forgets these games. Some may have been skipped because they break a rule.
//   400, 413, 422  it drops these games, because they will never be taken.
//   anything else  it keeps them and tries again later.
import { setImmediate } from 'node:timers/promises'
import { MOST_GAMES, type SharedGame } from '@chesslab/shared/game-format'
import type { AddressLimit } from './addresses'
import { checkGame, isKnownFormat, type Source } from './check'
import { StorageError } from './azure'
import { nameOf } from './storage'

/** The most that is read of one request. 20 of the longest games take about 90 KB. */
export const MOST_BYTES = 100 * 1024

export interface Incoming { headers: { get(name: string): string | null }; body: ReadableStream<Uint8Array> | AsyncIterable<Uint8Array> | null }
export interface Parts {
  /** The website's addresses. A browser says which page a request comes from. The app has no page. */
  origins: string[]
  addresses: Pick<AddressLimit, 'request' | 'games' | 'giveBack'>
  /** Makes room for this many games today, or says no. */
  room: (games: number, now: Date) => Promise<boolean>
  add: (games: SharedGame[]) => Promise<void>
  /** Gets nothing about the request or the games. */
  log: (problem: string) => void
  now?: () => Date
}

/** The text of the request, or null when it is too long. Stops reading there. */
async function textOf({ headers, body }: Incoming): Promise<string | null> {
  if (Number(headers.get('content-length')) > MOST_BYTES) return null
  const parts: Uint8Array[] = []
  let size = 0
  for await (const part of (body ?? []) as AsyncIterable<Uint8Array>) {
    size += part.length
    if (size > MOST_BYTES) return null
    parts.push(part)
  }
  return Buffer.concat(parts).toString('utf8')
}

const listIn = (text: string): unknown[] | null => {
  try {
    const list: unknown = JSON.parse(text)
    return Array.isArray(list) ? list : null
  } catch { return null }
}

/** Handles a request and returns the status to answer with. */
export async function takeGames(request: Incoming, { origins, addresses, room, add, log, now = () => new Date() }: Parts): Promise<number> {
  let undo = () => {}
  try {
    const { headers } = request, origin = headers.get('origin'), from = headers.get('x-forwarded-for')
    if (origin !== null && !origins.includes(origin)) return 403
    if (!addresses.request(from, now())) return 429
    // Browsers ask before they send JSON from another site, and Azure says no to that. Without this line they could send it as plain text.
    if (!/^application\/json\s*(;|$)/i.test(headers.get('content-type') ?? '')) return 400

    const text = await textOf(request)
    if (text === null) return 413
    // The host leaves out the body when a request doesn't state its length. The games in it may be fine, so the app should keep them.
    if (!text && !headers.get('content-length')) return 411
    const list = listIn(text)
    if (!list) return 400
    if (list.length > MOST_GAMES) return 413
    if (!list.every(isKnownFormat)) return 422
    // Before the games are played again, because that is most of the work. So games that break a rule count too.
    const counted = now()
    if (!addresses.games(from, list.length, counted)) return 429
    undo = () => addresses.giveBack(from, list.length, counted)

    const source: Source = origin === null ? 'app' : 'site'
    const games = new Map<string, SharedGame>()
    for (const item of list) {
      const game = checkGame(item, source)
      if (game) games.set(nameOf(game), game)
      // A long game takes a moment, so let other requests in between.
      await setImmediate()
    }
    if (!games.size) return 202
    if (!(await room(games.size, now()))) { undo(); return 429 }
    // If one of them fails, the app sends all of them again, and those that are already there stay as they are.
    await add([...games.values()])
    return 202
  } catch (e) {
    undo()
    log(e instanceof StorageError ? e.message : `Unexpected ${e instanceof Error ? e.name : 'error'}`)
    return 503
  }
}
