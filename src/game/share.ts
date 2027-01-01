// Sends finished games to the API, to find out how strong the bots are against people. Privacy.tsx says what is sent.
import type { HouseBot } from '@chesslab/shared/bots'
import { useSyncExternalStore } from 'react'
import { GAME_FORMAT, MOST_MOVES, type SharedGame } from '@chesslab/shared/game-format'
import { version } from '@chesslab/shared/package.json'
import { GAMES_API } from '../data/sharing'
import { createStore, fieldsOf } from '../store'
import { FEWEST_MOVES } from './ending'
import { outcomeOf, replay, resultOf, type Game } from './game'

export type SiteRating = NonNullable<SharedGame['site']>
export const SITES: Array<[SiteRating['name'], string]> = [['lichess', 'Lichess'], ['chesscom', 'Chess.com']]
export const PACES: Array<SiteRating['pace']> = ['Bullet', 'Blitz', 'Rapid', 'Classical', 'Daily']
/** What someone typed about their rating. `rating` is null until they fill it in. */
export interface MyRating { name: SiteRating['name']; pace: SiteRating['pace']; rating: number | null }

export const NO_RATING: MyRating = { name: 'lichess', pace: 'Rapid', rating: null }
const LOWEST = 100, HIGHEST = 3500
export function checkRating(saved: unknown): MyRating {
  const { name, pace, rating } = fieldsOf(saved)
  if (!SITES.some(([s]) => s === name) || !PACES.some((p) => p === pace)) return NO_RATING
  return { name, pace, rating: typeof rating === 'number' && rating >= LOWEST && rating <= HIGHEST ? Math.round(rating) : null } as MyRating
}
export const myRating = createStore<MyRating>('rating', NO_RATING, checkRating)

/** What the player chose under the board, or null when they left it alone. */
const sending = createStore<'on' | 'off' | null>('sending', null, (saved) => (saved === 'on' || saved === 'off' ? saved : null))
/** Global Privacy Control, a setting of some browsers that asks sites not to pass data on. Then nothing is sent unless the player turns it on. */
const asksForPrivacy = () => (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl === true
const isOn = (choice: 'on' | 'off' | null, privacy: boolean) => (choice ? choice === 'on' : !privacy)
export const setSending = (on: boolean) => sending.set(() => (on ? 'on' : 'off'))
export const getSending = () => isOn(sending.get(), asksForPrivacy())
/** The pages are built without a browser, so they start with the usual state. */
export const useSending = () => isOn(sending.use(), useSyncExternalStore(() => () => {}, asksForPrivacy, () => false))

/** What is sent about a game, or null when it isn't sent: unfinished, very short or very long games, and games with a move taken back. */
export function sharedGame(game: Game, bot: Pick<HouseBot, 'id' | 'rating'>, mine: MyRating): SharedGame | null {
  const { color, moves, tookBack } = game
  if (tookBack || moves.length < FEWEST_MOVES || moves.length > MOST_MOVES) return null
  const outcome = outcomeOf(game, replay(moves))
  return outcome && {
    v: GAME_FORMAT, source: 'site', app: version, bot: bot.id, botRating: bot.rating, color, moves, result: resultOf(game, outcome), ending: outcome.ending, clock: null, rating: null,
    // To the nearest 100, because an exact rating could point to someone.
    site: mine.rating === null ? null : { name: mine.name, pace: mine.pace, rating: Math.round(mine.rating / 100) * 100 }
  }
}

/** Seconds to wait before each new try. The API sleeps when nobody uses it, and can need up to a minute to start. */
const TRY_AGAIN = [20, 120]
const PATIENCE = 90
/** A server that asks for a longer wait than this gets no new try, because few people keep the page open for that long. */
const LONGEST_WAIT = 600

/** The seconds a server asks to wait, which it gives as a number or as a date. 0 if it doesn't say. */
export function askedWait(header: string | null, now = Date.now()): number {
  const seconds = /^\d+$/.test(header ?? '') ? Number(header) : (Date.parse(header ?? '') - now) / 1000
  return seconds > 0 ? Math.ceil(seconds) : 0
}

/**
 * Sends a game that just ended, if the player lets it. When the API doesn't answer, is too busy or has a problem, it tries again while
 * the page is open, and waits longer if the API asks for that. A game that gets there twice is only stored once. Nothing is kept for the next visit.
 */
export async function shareGame(game: Game, bot: HouseBot) {
  const shared = GAMES_API && getSending() && sharedGame(game, bot, myRating.get())
  if (!shared) return
  const body = JSON.stringify([shared])
  for (const wait of [...TRY_AGAIN, null]) {
    // keepalive: the browser finishes the request when the page is closed.
    const [status, asked] = await fetch(GAMES_API!, { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, credentials: 'omit', cache: 'no-store', keepalive: true, signal: AbortSignal.timeout(PATIENCE * 1000) })
      .then((r) => [r.status, askedWait(r.headers.get('retry-after'))], () => [0, 0])
    if (wait === null || asked > LONGEST_WAIT || (status > 0 && status < 500 && status !== 429)) return
    await new Promise((done) => setTimeout(done, Math.max(wait, asked) * 1000))
    if (!getSending()) return
  }
}
