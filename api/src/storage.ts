import { createHash, randomUUID } from 'node:crypto'
import { text } from 'node:stream/consumers'
import type { SharedGame } from '@chesslab/shared/game-format'
import { RestError, type BlockBlobClient, type ContainerClient } from '@azure/storage-blob'

const codeOf = (e: unknown) => (e instanceof RestError ? e.code ?? String(e.statusCode) : e instanceof Error ? e.name : 'unknown')

/** An error whose text can go into a log. The ones from Azure can hold more than that. */
export class StorageError extends Error {
  constructor(doing: string, cause: unknown) { super(`${doing}: ${typeof cause === 'string' ? cause : codeOf(cause)}`) }
}

/** The same game always gets the same name, so sending it twice stores it once. */
export const nameOf = (game: SharedGame) => `${createHash('sha256').update(JSON.stringify(game)).digest('hex')}.json`

/** Adds a blob. The API may do nothing else in this container, so it has to be a single Put Blob call. */
async function put(waiting: ContainerClient, name: string, body: string): Promise<'added' | 'taken' | 'refused'> {
  try {
    await waiting.getBlockBlobClient(name).upload(body, Buffer.byteLength(body), { conditions: { ifNoneMatch: '*' }, blobHTTPHeaders: { blobContentType: 'application/json' } })
    return 'added'
  } catch (e) {
    if (['BlobAlreadyExists', 'UnauthorizedBlobOverwrite'].includes(codeOf(e))) return 'taken'
    if (e instanceof RestError && e.statusCode === 403) return 'refused'
    throw new StorageError('Could not store a game', e)
  }
}

/**
 * Stores games. One that is there already counts as stored, or the app would send it forever.
 * Storage may answer a second copy with the same "not allowed" as when the API has lost its rights. Then adding something new shows
 * which of the two it is. That leaves an empty file, which is deleted together with the games.
 */
export async function addGames(waiting: ContainerClient, games: SharedGame[]): Promise<void> {
  const tries = await Promise.allSettled(games.map((game) => put(waiting, nameOf(game), JSON.stringify(game))))
  const answers = tries.map((t) => { if (t.status === 'rejected') throw t.reason; return t.value })
  if (!answers.includes('refused') || answers.includes('added')) return
  if ((await put(waiting, `empty-${randomUUID()}`, '')) !== 'added') throw new StorageError('Could not store a game', 'the API is not allowed to')
}

/** Games a day from everyone together. */
export const GAMES_A_DAY = 5000

/**
 * Counts the games of a day in a small file, because there can be two instances and each of them forgets everything when it stops.
 * The file has only the day and the number.
 */
export class DailyLimit {
  private last: Promise<unknown> = Promise.resolve()
  private readonly file: BlockBlobClient

  constructor(private readonly container: ContainerClient, private readonly most = GAMES_A_DAY) { this.file = container.getBlockBlobClient('games-today.json') }

  /** Makes room for some games, or says that the day is full. */
  take(games: number, now: Date): Promise<boolean> {
    // One at a time, so that only another instance can get in between.
    const mine = this.last.then(() => this.add(games, now.toISOString().slice(0, 10)))
    this.last = mine.catch(() => undefined)
    return mine
  }

  private async add(games: number, day: string): Promise<boolean> {
    try {
      for (let attempt = 0; attempt < 10; attempt++) {
        const { count, etag } = await this.read(day)
        if (count + games > this.most) return false
        const next = JSON.stringify({ day, count: count + games })
        try {
          await this.file.upload(next, next.length, { conditions: etag ? { ifMatch: etag } : { ifNoneMatch: '*' } })
          return true
        } catch (e) {
          // The other instance was faster. Read the number again.
          if (!['ConditionNotMet', 'BlobAlreadyExists'].includes(codeOf(e))) throw e
          await new Promise((done) => setTimeout(done, Math.random() * 50 * (attempt + 1)))
        }
      }
      throw new Error('too busy')
    } catch (e) { throw new StorageError('Could not count games', e) }
  }

  private async read(today: string): Promise<{ count: number; etag?: string }> {
    try {
      const { etag, readableStreamBody } = await this.file.download()
      return { count: countIn(await text(readableStreamBody!), today), etag }
    } catch (e) {
      if (codeOf(e) === 'ContainerNotFound') await this.container.createIfNotExists()
      else if (codeOf(e) !== 'BlobNotFound') throw e
      return { count: 0 }
    }
  }
}

function countIn(saved: string, today: string): number {
  try {
    const { day, count } = JSON.parse(saved) as { day: unknown; count: unknown }
    return day === today && typeof count === 'number' ? count : 0
  } catch { return 0 }
}
