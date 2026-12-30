// Puts the games of past months into one file in random order, and deletes the single ones. After that, nothing shows on which day a
// game arrived or which games came together.
//
// It can stop at any point and be started again. A game is only deleted once it was read back from a finished file, and a game that
// is in a file already isn't put into the next one.
import { randomInt } from 'node:crypto'
import { Readable } from 'node:stream'
import { createGunzip, createGzip } from 'node:zlib'
import type { ContainerClient } from '@azure/storage-blob'
import { codeOf, EMPTY, nameOfText, StorageError } from '../../api/src/azure'

/** With fewer games than this, it would be too easy to tell which ones belong together. They wait for the next month. */
export const FEWEST_GAMES = 20
/** Requests to storage at the same time. */
const AT_ONCE = 32

export interface Report { /** The month of the file, such as 2027-01. */ month: string; /** Games that went into a new file. */ added: number; /** Games from past months that still wait. */ waiting: number; /** Single files that were deleted. */ deleted: number }

/** The start of this month, and the name of the month before it. In UTC. */
export function monthBefore(now: Date): { month: string; end: Date } {
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
  return { month: new Date(end.getTime() - 1).toISOString().slice(0, 7), end }
}

export function shuffle<T>(list: T[]): T[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

/** Does something with every item, a few at a time, and gives the results in the order of the list. */
async function* each<T, R>(list: Iterable<T>, work: (item: T) => Promise<R>): AsyncGenerator<R> {
  const running: Array<Promise<R>> = []
  for (const item of list) {
    const job = work(item)
    // The error is thrown when its turn comes. Until then it must not count as unhandled.
    job.catch(() => undefined)
    running.push(job)
    if (running.length >= AT_ONCE) yield await running.shift()!
  }
  while (running.length) yield await running.shift()!
}

/** What waits: games that came before `end`, and the empty files. Anything else stays where it is. */
async function listWaiting(waiting: ContainerClient, end: Date) {
  const games = new Set<string>(), empty: string[] = []
  for await (const { name, properties } of waiting.listBlobsFlat()) {
    if (name.startsWith(EMPTY)) empty.push(name)
    else if (/^[0-9a-f]{64}\.json$/.test(name) && properties.createdOn! < end) games.add(name)
  }
  return { games, empty }
}

/** A game's text, or null when it isn't there any more or isn't what its name says. */
async function textOf(waiting: ContainerClient, name: string): Promise<string | null> {
  try {
    const text = (await waiting.getBlobClient(name).downloadToBuffer()).toString()
    return nameOfText(text) === name ? text : null
  } catch (e) {
    if (codeOf(e) === 'BlobNotFound') return null
    throw e
  }
}

/** Those of the games that are in a monthly file. Reads the whole file. */
async function inFile(monthly: ContainerClient, file: string, games: Set<string>): Promise<string[]> {
  const { readableStreamBody } = await monthly.getBlobClient(file).download()
  const source = readableStreamBody as Readable, plain = createGunzip()
  source.on('error', (e) => plain.destroy(e)).pipe(plain)
  const found: string[] = []
  let rest = ''
  for await (const part of plain.setEncoding('utf8')) {
    const lines = (rest + (part as string)).split('\n')
    rest = lines.pop()!
    for (const name of lines.map(nameOfText)) if (games.has(name)) found.push(name)
  }
  return found
}

/** Writes the games into a new file, one on each line. The file only appears when all of it has arrived. */
async function write(waiting: ContainerClient, monthly: ContainerClient, file: string, games: Set<string>): Promise<void> {
  async function* lines() {
    for await (const text of each(shuffle([...games]), (name) => textOf(waiting, name))) if (text !== null) yield `${text}\n`
  }
  const source = Readable.from(lines()), zip = createGzip()
  source.on('error', (e) => zip.destroy(e)).pipe(zip)
  await monthly.getBlockBlobClient(file).uploadStream(zip, 4 * 1024 * 1024, 2, { conditions: { ifNoneMatch: '*' }, blobHTTPHeaders: { blobContentType: 'application/gzip' } })
}

async function remove(waiting: ContainerClient, names: Iterable<string>): Promise<number> {
  let count = 0
  for await (const { succeeded } of each(names, (name) => waiting.getBlobClient(name).deleteIfExists())) if (succeeded) count++
  return count
}

export async function makeMonthlyFile(waiting: ContainerClient, monthly: ContainerClient, now: Date): Promise<Report> {
  const { month, end } = monthBefore(now), file = `${month}.jsonl.gz`
  let doing = 'Could not list the games'
  try {
    const { games, empty } = await listWaiting(waiting, end)
    const files: string[] = []
    for await (const { name } of monthly.listBlobsFlat()) files.push(name)

    doing = 'Could not read the last files'
    const finished = new Set<string>()
    // The last one can be from a run that stopped before it deleted the games. The app may also have sent a game again since then.
    for (const last of files.sort().slice(-2)) for (const name of await inFile(monthly, last, games)) finished.add(name)
    const fresh = new Set([...games].filter((name) => !finished.has(name)))

    let added = 0
    if (fresh.size >= FEWEST_GAMES && !files.includes(file)) {
      doing = 'Could not write the file'
      await write(waiting, monthly, file, fresh)
      doing = 'Could not read the new file'
      for (const name of await inFile(monthly, file, fresh)) { finished.add(name); fresh.delete(name); added++ }
    }

    doing = 'Could not delete the single games'
    const deleted = await remove(waiting, [...finished, ...empty])
    return { month, added, waiting: fresh.size, deleted }
  } catch (e) { throw new StorageError(doing, e) }
}
