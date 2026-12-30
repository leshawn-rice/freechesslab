import { BOARD_COLORS, type BoardColor } from '@chesslab/shared/board'
import { PIECE_SETS, type PieceSet } from '@chesslab/shared/pieces'
import { changeSettings, useSettings } from '../settings'
import styles from '../styles/components/BoardSettings.module.scss'
import { Segmented } from './Segmented'

const PIECES = Object.entries(PIECE_SETS) as Array<[PieceSet, string]>
const BOARDS = Object.entries(BOARD_COLORS).map(([id, { name }]) => [id, name]) as Array<[BoardColor, string]>

export function BoardSettings() {
  const { pieces, board, sound } = useSettings()
  return (
    <details className={styles.settings}>
      <summary>Pieces, board and sound</summary>
      <Segmented label="Pieces" value={pieces} options={PIECES} onChange={(v) => changeSettings({ pieces: v })} />
      <Segmented label="Board" value={board} options={BOARDS} onChange={(v) => changeSettings({ board: v })} />
      <Segmented label="Sound" value={sound} options={[['on', 'On'], ['off', 'Off']]} onChange={(v) => changeSettings({ sound: v })} />
    </details>
  )
}
