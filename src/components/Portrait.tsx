import { PORTRAITS } from '@chesslab/shared/bots'
import { Piece } from './Piece'
import styles from '../styles/components/Portrait.module.scss'

/** A bot's piece on its colored tile. */
export function Portrait({ bot, size = 'md' }: { bot: string; size?: 'sm' | 'md' | 'lg' }) {
  const { piece, hue } = PORTRAITS[bot]
  return <span className={[styles.portrait, styles[size], styles[hue], piece[0] === 'b' ? styles.bright : ''].join(' ')}><Piece name={piece} /></span>
}
