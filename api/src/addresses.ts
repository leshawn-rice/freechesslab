// Limits how much one address can send. This is the only place that sees an address. It stays in memory, scrambled, for a day at most.
import { createHmac, randomBytes } from 'node:crypto'
import { isIP } from 'node:net'

/** Requests a day from one address. */
export const REQUESTS_A_DAY = 10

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
/** The first half of an IPv6 address. One connection usually has all addresses that begin with it. */
function network(address: string): string {
  const ipv4 = /^::ffff:([\d.]+)$/i.exec(address)
  if (ipv4) return ipv4[1]
  // URL writes every IPv6 address in the same way, with at most one "::".
  const [start, end] = new URL(`http://[${address.split('%')[0]}]`).hostname.slice(1, -1).split('::').map((half) => half.split(':').filter(Boolean))
  const groups = end ? [...start, ...Array<string>(8 - start.length - end.length).fill('0'), ...end] : start
  return groups.slice(0, 4).join(':')
}

export class AddressLimit {
  private day = ''
  private key = randomBytes(32)
  private counts = new Map<string, number>()

  constructor(private readonly most = REQUESTS_A_DAY) {}

  /** Counts a request, and says whether it may go on. */
  allows(forwarded: string | null, now: Date): boolean {
    const day = now.toISOString().slice(0, 10)
    if (day !== this.day) {
      this.day = day
      this.key = randomBytes(32)
      this.counts.clear()
    }
    const who = createHmac('sha256', this.key).update(senderOf(forwarded)).digest('base64')
    const count = (this.counts.get(who) ?? 0) + 1
    this.counts.set(who, count)
    return count <= this.most
  }
}
