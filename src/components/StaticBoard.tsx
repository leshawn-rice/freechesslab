import { boardColors } from '@chesslab/shared/board'
import { Chess } from 'chess.js'
import { useSettings } from '../settings'
import { Piece } from './Piece'
import styles from '../styles/components/Board.module.scss'

/** A board to look at, on the home page. On the other pages it stands in for the real one until that has loaded, so nothing moves. */
export function StaticBoard({ fen, flipped = false }: { fen: string; flipped?: boolean }) {
  const { board, pieces } = useSettings()
  const colors = boardColors(board)
  const squares = new Chess(fen).board().flat()
  if (flipped) squares.reverse()
  return (
    <div className={`${styles.board} ${styles.static}`} aria-hidden>
      {squares.map((p, i) => (
        <span key={i} style={{ background: (i + (i >> 3)) % 2 ? colors.dark : colors.light }}>{p && <Piece name={p.color + p.type.toUpperCase()} set={pieces} />}</span>
      ))}
    </div>
  )
}
