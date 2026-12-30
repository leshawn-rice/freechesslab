import type { HouseBot } from '@chesslab/shared/bots'
import { useEffect, useState } from 'react'
import { GameBoard } from '../components/GameBoard'
import { GamePanel } from '../components/GamePanel'
import { useGame } from '../game/useGame'
import styles from '../styles/pages/GamePage.module.scss'

export function GamePage({ bot }: { bot: HouseBot }) {
  const state = useGame(bot)
  const total = state.game.moves.length
  /** The move being looked at, or null for the latest one. */
  const [looking, setLooking] = useState<number | null>(null)
  const [flipped, setFlipped] = useState(false)
  useEffect(() => setLooking(null), [state.game.moves])
  const ply = Math.min(looking ?? total, total)
  const go = (to: number) => setLooking(to >= total ? null : Math.max(0, to))

  useEffect(() => {
    const step = (e: KeyboardEvent) => {
      const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
      if (!by || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest('input, [role=group]')) return
      e.preventDefault()
      go(ply + by)
    }
    addEventListener('keydown', step)
    return () => removeEventListener('keydown', step)
  }, [ply, total])

  return (
    <div className={styles.page}>
      <div className={styles.table}>
        <GameBoard bot={bot} state={state} ply={ply} flipped={flipped} />
        <GamePanel bot={bot} state={state} ply={ply} onPly={go} onFlip={() => setFlipped(!flipped)} />
      </div>
    </div>
  )
}
