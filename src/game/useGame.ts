import type { HouseBot } from '@chesslab/shared/bots'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createStore } from '../store'
import { askBot } from './bot-player'
import { afterTakeBack, checkGames, NEW_GAME, outcomeOf, replay, type Game, type Side } from './game'
import { shareGame } from './share'
import { playSound } from './sound'

/** The current game against each bot, so that you can leave one and come back to it. */
const games = createStore<Record<string, Game>>('games', {}, checkGames)
/** Instant answers are hard to follow, so a bot waits at least this long. */
const PAUSE = 450

export function useGame(bot: HouseBot) {
  const game = games.use()[bot.id] ?? NEW_GAME
  const chess = useMemo(() => replay(game.moves), [game.moves])
  const outcome = useMemo(() => outcomeOf(game, chess), [game, chess])
  const myTurn = !outcome && chess.turn() === game.color
  const thinking = !outcome && !myTurn

  const change = (next: (now: Game) => Game): Game => {
    games.set((all) => ({ ...all, [bot.id]: next(all[bot.id] ?? NEW_GAME) }))
    return games.get()[bot.id]
  }
  // Only what happens here can end a game, so a finished one that was loaded isn't sent again.
  const play = (uci: string) => void shareGame(change((now) => ({ ...now, moves: [...now.moves, uci] })), bot)

  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    setError('')
    if (!thinking) return
    let current = true
    const pause = new Promise((done) => setTimeout(done, PAUSE))
    Promise.all([askBot(bot.id, game.moves), pause])
      .then(([uci]) => { if (current) play(uci) })
      .catch((e: Error) => { if (current) setError(e.message) })
    return () => { current = false }
  }, [bot.id, game.moves, thinking, attempt])

  // Only a new move makes a sound, not a game that was loaded or taken back.
  const heard = useRef({ bot: bot.id, count: game.moves.length })
  useEffect(() => {
    const before = heard.current
    heard.current = { bot: bot.id, count: game.moves.length }
    if (before.bot !== bot.id || game.moves.length !== before.count + 1) return
    const san = chess.history().at(-1)!
    void playSound((soundOf) => soundOf(san))
    if (outcome) void playSound(({ won: 'win', lost: 'loss', draw: 'draw' } as const)[outcome.result], 0.3)
  }, [bot.id, game.moves])

  const back = outcome ? null : afterTakeBack(game)
  return {
    game, chess, outcome, myTurn, thinking, error, play,
    start: (color: Side) => change(() => ({ color, moves: [] })),
    resign: () => { void shareGame(change((now) => ({ ...now, resigned: true })), bot); void playSound('loss') },
    takeBack: back === null ? null : () => change((now) => ({ ...now, moves: now.moves.slice(0, back), tookBack: true })),
    retry: () => setAttempt((n) => n + 1)
  }
}
export type GameState = ReturnType<typeof useGame>
