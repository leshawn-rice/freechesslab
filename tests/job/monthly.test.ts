import { randomUUID } from 'node:crypto'
import { gunzipSync, gzipSync } from 'node:zlib'
import { BlobServiceClient, RestError, type ContainerClient } from '@azure/storage-blob'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { EMPTY, nameOfText } from '../../api/src/azure'
import { FEWEST_GAMES, makeMonthlyFile, monthBefore, shuffle } from '../../job/src/monthly'

describe('the month', () => {
  it('is the one before this one', () => {
    expect(monthBefore(new Date('2027-01-01T03:20:00Z'))).toEqual({ month: '2026-12', end: new Date('2027-01-01T00:00:00Z') })
    expect(monthBefore(new Date('2028-03-31T23:59:59Z'))).toEqual({ month: '2028-02', end: new Date('2028-03-01T00:00:00Z') })
  })
})

describe('shuffling', () => {
  it('keeps everything and puts each item anywhere', () => {
    expect(shuffle([])).toEqual([])
    const places = [0, 0, 0, 0]
    for (let i = 0; i < 4000; i++) {
      const list = shuffle([0, 1, 2, 3])
      expect([...list].sort()).toEqual([0, 1, 2, 3])
      places[list.indexOf(0)]++
    }
    // 1000 each. Being off by 200 happens about once in 10 billion runs.
    for (const n of places) expect(Math.abs(n - 1000)).toBeLessThan(200)
  })
})

// Needs Azurite. The README of the API says how to start it.
describe.runIf(process.env.AZURITE)('the monthly file', () => {
  const storage = BlobServiceClient.fromConnectionString('UseDevelopmentStorage=true')
  // Files get today's date, so "next month" is when they are due.
  const today = new Date(), at = (months: number, day = 1) => new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + months, day, 3, 20))
  const month = (months: number) => `${monthBefore(at(months)).month}.jsonl.gz`
  let waiting: ContainerClient, monthly: ContainerClient
  beforeEach(async () => {
    const id = randomUUID()
    waiting = storage.getContainerClient(`waiting-${id}`)
    monthly = storage.getContainerClient(`monthly-${id}`)
    await Promise.all([waiting.create(), monthly.create()])
  })
  afterEach(async () => { await Promise.all([waiting.delete(), monthly.delete()]) })

  const game = (i: number) => JSON.stringify({ v: 1, bot: 'milo', moves: ['e2e4', 'e7e5'], i })
  const games = (count: number, from = 0) => Array.from({ length: count }, (_, i) => game(from + i))
  const add = (name: string, text: string) => waiting.getBlockBlobClient(name).upload(text, text.length)
  const send = (texts: string[]) => Promise.all(texts.map((t) => add(nameOfText(t), t)))
  const names = async (c: ContainerClient) => { const all: string[] = []; for await (const b of c.listBlobsFlat()) all.push(b.name); return all.sort() }
  const lines = async (file: string) => gunzipSync(await monthly.getBlobClient(file).downloadToBuffer()).toString().split('\n').slice(0, -1)
  const run = (now = at(1), from = waiting, to = monthly) => makeMonthlyFile(from, to, now)

  it('has all games in another order, and only the month in its name', async () => {
    const all = games(100)
    await send(all)
    await add(`${EMPTY}${randomUUID()}`, '')
    expect(await run()).toEqual({ month: month(1).slice(0, 7), added: 100, waiting: 0, deleted: 101 })
    expect(await names(monthly)).toEqual([month(1)])
    expect(await names(waiting)).toEqual([])
    const text = await lines(month(1))
    expect([...text].sort()).toEqual([...all].sort())
    expect(text).not.toEqual(all)
    expect(text).not.toEqual([...all].sort((a, b) => nameOfText(a).localeCompare(nameOfText(b))))
  })
  it('waits when there are too few games', async () => {
    await send(games(FEWEST_GAMES - 1))
    expect(await run()).toMatchObject({ added: 0, waiting: FEWEST_GAMES - 1, deleted: 0 })
    expect(await names(monthly)).toEqual([])
    await send(games(1, 100))
    expect(await run(at(2))).toMatchObject({ added: FEWEST_GAMES, waiting: 0 })
    expect(await names(monthly)).toEqual([month(2)])
  })
  it('leaves games of this month alone', async () => {
    await send(games(30))
    expect(await run(at(0, 2))).toMatchObject({ added: 0, waiting: 0, deleted: 0 })
    expect(await names(waiting)).toHaveLength(30)
  })
  it('does nothing on the second day when the first one worked', async () => {
    await send(games(30))
    await run()
    await send(games(30, 100))
    expect(await run(at(1, 2))).toMatchObject({ added: 0, waiting: 30, deleted: 0 })
    expect(await lines(month(1))).toHaveLength(30)
  })
  it('skips and deletes games that are in the last file', async () => {
    await send(games(30))
    await run()
    await send([...games(5), ...games(25, 100)])
    expect(await run(at(2))).toMatchObject({ added: 25, waiting: 0, deleted: 30 })
    expect((await lines(month(2))).sort()).toEqual(games(25, 100).sort())
  })
  it('leaves out what is not a game, and does not delete it', async () => {
    await send(games(20))
    const wrong = nameOfText('something else')
    await add(wrong, game(500))
    await add('notes.txt', 'x')
    expect(await run()).toMatchObject({ added: 20, waiting: 1, deleted: 20 })
    expect(await names(waiting)).toEqual([wrong, 'notes.txt'].sort())
  })

  /** A container that fails at one kind of request, or as soon as `when` says so. */
  const failing = (real: ContainerClient, method: string, when: (name: string) => boolean = () => true) => new Proxy(real, {
    get(target, key) {
      const value = Reflect.get(target, key) as unknown
      if (key !== 'getBlobClient' && key !== 'getBlockBlobClient') return typeof value === 'function' ? value.bind(target) : value
      return (name: string) => new Proxy((value as (n: string) => object).call(target, name), {
        get(blob, k) {
          if (k === method && when(name)) return async () => { throw new RestError('secret', { code: 'ServerBusy', statusCode: 503 }) }
          const v = Reflect.get(blob, k) as unknown
          return typeof v === 'function' ? v.bind(blob) : v
        }
      })
    }
  })
  it('loses nothing when it stops while it writes, and works the next day', async () => {
    const all = games(60), bad = nameOfText(all[30])
    await send(all)
    await expect(run(at(1), failing(waiting, 'downloadToBuffer', (n) => n === bad))).rejects.toThrow(/^Could not write the file: ServerBusy$/)
    expect(await names(monthly)).toEqual([])
    expect(await names(waiting)).toHaveLength(60)
    expect(await run(at(1, 2))).toMatchObject({ added: 60, deleted: 60 })
  })
  it('deletes nothing when it cannot read the new file', async () => {
    await send(games(30))
    await expect(run(at(1), waiting, failing(monthly, 'download'))).rejects.toThrow('Could not read the new file: ServerBusy')
    expect(await names(waiting)).toHaveLength(30)
    expect(await run(at(1, 2))).toMatchObject({ added: 0, waiting: 0, deleted: 30 })
    expect(await lines(month(1))).toHaveLength(30)
  })
  it('finishes the next day when it stops while it deletes', async () => {
    const all = games(60), bad = nameOfText(all[59])
    await send(all)
    await expect(run(at(1), failing(waiting, 'deleteIfExists', (n) => n === bad))).rejects.toThrow('Could not delete the single games: ServerBusy')
    expect((await names(waiting)).length).toBeGreaterThan(0)
    expect(await run(at(1, 2))).toMatchObject({ added: 0, waiting: 0 })
    expect(await names(waiting)).toEqual([])
    expect((await lines(month(1))).sort()).toEqual(all.sort())
  })
  it('stops when the last file is damaged', async () => {
    const half = gzipSync(games(200).join('\n')).subarray(0, 200)
    await monthly.getBlockBlobClient(month(0)).upload(half, half.length)
    await send(games(30))
    await expect(run()).rejects.toThrow('Could not read the last files')
    expect(await names(waiting)).toHaveLength(30)
  })
})
