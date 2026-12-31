import { randomInt } from 'node:crypto'
import { REQUESTS_A_DAY } from '../../api/src/addresses'
import { beforeAll, describe, expect, it } from 'vitest'

// The API as it runs on Azure, in Microsoft's Functions host. "node tests/host/start.mjs" starts it.
const API = process.env.API_URL
const MOVES = 'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3 f8c5 e1g1 d7d6 c2c3 c8g4 h2h3 g4h5 g2g4 h5g6 b2b4 c5b6 a2a4 a7a5'.split(' ')
const game = { v: 1, source: 'app', app: `1.0.${randomInt(1e6)}`, bot: 'milo', botRating: 800, color: 'w', moves: MOVES, result: '1-0', ending: 'Resignation', clock: null, rating: null, site: null }
/** Another address for each run, so that yesterday's limit is not in the way. */
const address = () => `10.${randomInt(256)}.${randomInt(256)}.${randomInt(256)}:1`

/** Sends a request that may take two seconds. */
const post = async (body: BodyInit, from = address(), more: object = {}) => {
  const answer = await fetch(API!, { method: 'POST', body, headers: { 'content-type': 'application/json', 'x-forwarded-for': from }, signal: AbortSignal.timeout(2000), ...more })
  await answer.arrayBuffer()
  return answer.status
}
/** A body without a stated length, sent piece by piece. */
const pieces = (kilobytes: number) => {
  let left = kilobytes
  return new ReadableStream<Uint8Array>({ pull(c) { if (left-- > 0) c.enqueue(new Uint8Array(1024).fill(32)); else c.close() } })
}

describe.runIf(API)('the running API', () => {
  beforeAll(async () => {
    for (let i = 0; i < 60; i++) {
      if ((await post('[]').catch(() => 0)) === 202) return
      await new Promise((done) => setTimeout(done, 1000))
    }
    throw new Error('The API did not start.')
  }, 70_000)

  it('takes a game, and takes it again', async () => {
    expect(await post(JSON.stringify([game]))).toBe(202)
    expect(await post(JSON.stringify([game]))).toBe(202)
  })
  it('goes on after requests that do not state their length, or are too long', { timeout: 20_000 }, async () => {
    const from = address()
    for (const kilobytes of [1, 101, 900]) {
      expect(await post(pieces(kilobytes), from, { duplex: 'half' }), `${kilobytes} KB`).toBe(411)
      expect(await post(JSON.stringify([game]), from), `after ${kilobytes} KB`).toBe(202)
    }
    expect(await post(' '.repeat(101 * 1024), from)).toBe(413)
    // Above the limit of the host. It may close the connection before everything is sent.
    await post(pieces(3000), from, { duplex: 'half' }).then((status) => expect(status).toBeGreaterThanOrEqual(400), () => undefined)
    expect(await post(JSON.stringify([game]), from)).toBe(202)
    // The code was not started again in between, or it would have forgotten the requests of this address.
    const rest = await Promise.all(Array.from({ length: REQUESTS_A_DAY - 1 }, () => post('[]', from)))
    expect(rest).toContain(429)
  })
  it('answers other addresses with 404', async () => {
    expect((await fetch(API!)).status).toBe(404)
    expect((await fetch(new URL('/', API!))).status).not.toBe(200)
  })
})
