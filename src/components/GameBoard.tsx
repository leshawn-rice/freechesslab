import type { HouseBot } from '@chesslab/shared/bots'
import { User } from 'lucide-react'
import { useEffect, useState, type ComponentType, type ReactNode } from 'react'
import { other, replay, sideName, type Side } from '../game/game'
import type { GameState } from '../game/useGame'
import type { BoardProps } from './Board'
import styles from '../styles/components/GameBoard.module.scss'
import { Portrait } from './Portrait'
import { ShareNotice } from './ShareNotice'
import { StaticBoard } from './StaticBoard'

interface Props { bot: HouseBot; state: GameState; /** How many moves are shown, when that is not all of them. */ ply?: number; flipped?: boolean }

const Player = ({ picture, name, children }: { picture: ReactNode; name: string; children: ReactNode }) => (
  <div className={styles.player}>{picture}<b>{name}</b><span>{children}</span></div>
)

/** The board with the bot on the far side and you on the near side. */
export function GameBoard({ bot, state: { game, chess, myTurn, thinking, error, play }, ply = game.moves.length, flipped = false }: Props) {
  // The real board needs a browser, so it is not part of the page that the server sends.
  const [Board, setBoard] = useState<ComponentType<BoardProps> | null>(null)
  useEffect(() => { void import('./Board').then((m) => setBoard(() => m.default)) }, [])

  const latest = ply === game.moves.length
  const fen = latest ? chess.fen() : replay(game.moves.slice(0, ply)).fen()
  const view: Side = flipped ? other(game.color) : game.color
  const players = [
    <Player key="bot" picture={<Portrait bot={bot.id} size="sm" />} name={bot.name}>{bot.rating}{thinking && !error && <i role="status">thinking</i>}</Player>,
    <Player key="you" picture={<span className={styles.you}><User size={22} aria-hidden /></span>} name="You">{sideName(game.color)}</Player>
  ]
  if (flipped) players.reverse()
  return (
    <div>
      {players[0]}
      {Board
        ? <Board fen={fen} view={view} movable={latest && myTurn ? game.color : null} lastMove={game.moves[ply - 1]} onMove={play} />
        : <StaticBoard fen={fen} flipped={view === 'b'} />}
      {players[1]}
      <ShareNotice />
    </div>
  )
}
