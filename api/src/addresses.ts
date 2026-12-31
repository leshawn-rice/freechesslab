// Limits how much one address can send. This is the only place that sees an address. It stays in memory, scrambled, for a day at most.
import { createHmac, randomBytes } from 'node:crypto'
import { isIP } from 'node:net'
import { MOST_GAMES_A_DAY } from '@chesslab/shared/game-format'

/**
 * What one address can send in a day. The website sends each game by itself, so there are as many requests as games. The app sends at
 * most 20 games at a time, so it never has more than fit into an empty day.
 */
export const GAMES_FROM_ONE = MOST_GAMES_A_DAY, REQUESTS_A_DAY = GAMES_FROM_ONE

/**
 * The address of the sender. The caller can fill in this header too, and Azure adds the real address at the end, so only the
 * last one counts.
 */
export function senderOf(forwarded: string | null): string {
  const last = forwarded?.split(',').at(-1)?.trim() ?? ''
  // Azure adds the port: 192.0.2.1:50000 or [2001:db8::1]:50000.
  const address = isIP(last) ? last : last.replace(/^\[(.+)\](:\d+)?$/, '$1').replace(/^([\d.]+):\d+$/, '$1')
  switch (isIP(address)) {
    case 4: return address
    case 6: return network(address)
    default: return 'unknown'
  }
}
/** The first 56 bits of an IPv6 address. One home often gets all addresses that begin with them. */
function network(address: string): string {
  const ipv4 = /^::ffff:([\d.]+)$/i.exec(address)
  if (ipv4) return ipv4[1]
  // URL writes every IPv6 address in the same way, with at most one "::".
  const [start, end] = new URL(`http://[${address.split('%')[0]}]`).hostname.slice(1, -1).split('::').map((half) => half.split(':').filter(Boolean))
  const groups = end ? [...start, ...Array<string>(8 - start.length - end.length).fill('0'), ...end] : start
  return [...groups.slice(0, 3), (parseInt(groups[3], 16) & 0xff00).toString(16)].join(':')
}

export class AddressLimit {
  private day = ''
  private key = randomBytes(32)
  private counts = new Map<string, { requests: number; games: number }>()

  /** Counts a request, and says whether it may go on. */
  request(forwarded: string | null, now: Date): boolean {
    return ++this.of(forwarded, now).requests <= REQUESTS_A_DAY
  }
  /** Counts games if there is room for all of them. */
  games(forwarded: string | null, games: number, now: Date): boolean {
    const sender = this.of(forwarded, now)
    if (sender.games + games > GAMES_FROM_ONE) return false
    sender.games += games
    return true
  }
  /** Takes back a count, for games that could not be stored and will be sent again. */
  giveBack(forwarded: string | null, games: number, now: Date): void {
    const sender = this.of(forwarded, now)
    sender.games = Math.max(0, sender.games - games)
  }

  private of(forwarded: string | null, now: Date) {
    const day = now.toISOString().slice(0, 10)
    if (day !== this.day) {
      this.day = day
      this.key = randomBytes(32)
      this.counts.clear()
    }
    const who = createHmac('sha256', this.key).update(senderOf(forwarded)).digest('base64')
    const sender = this.counts.get(who) ?? { requests: 0, games: 0 }
    this.counts.set(who, sender)
    return sender
  }
}
