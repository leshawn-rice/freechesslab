import type { Answer, Question } from './bot.worker'

interface Waiting { resolve: (uci: string) => void; reject: (e: Error) => void }

let worker: Worker | null = null
let lastId = 0
const waiting = new Map<number, Waiting>()

function start(): Worker {
  const w = new Worker(new URL('./bot.worker.ts', import.meta.url), { type: 'module' })
  w.onmessage = ({ data }: MessageEvent<Answer>) => {
    const asked = waiting.get(data.id)
    waiting.delete(data.id)
    if ('uci' in data) asked?.resolve(data.uci)
    else asked?.reject(new Error(data.error))
  }
  // A worker that fails is dropped, and the next question starts a new one.
  w.onerror = () => {
    worker = null
    w.terminate()
    for (const { reject } of waiting.values()) reject(new Error('The bot could not be started.'))
    waiting.clear()
  }
  return w
}

/** The bot's move after these moves. It thinks in the background, so the page stays usable. */
export const askBot = (bot: string, moves: string[]): Promise<string> =>
  new Promise((resolve, reject) => {
    const id = ++lastId
    waiting.set(id, { resolve, reject })
    worker ??= start()
    worker.postMessage({ id, bot, moves } satisfies Question)
  })
