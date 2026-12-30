import { HOUSE_BOTS, PORTRAITS } from '@chesslab/shared/bots'
import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import styles from '../styles/components/BotLadder.module.scss'
import { Piece } from './Piece'

const TOP = HOUSE_BOTS.at(-1)!.rating

/** The bots on a staircase. The higher the step, the higher the rating. */
export const BotLadder = () => (
  <ol className={styles.ladder}>
    {HOUSE_BOTS.map((bot) => (
      <li key={bot.id} style={{ '--share': bot.rating / TOP } as CSSProperties}>
        <Link to={`/play/${bot.id}`}>
          <span className={`${styles.piece} ${PORTRAITS[bot.id].piece[0] === 'b' ? styles.black : ''}`}><Piece name={PORTRAITS[bot.id].piece} /></span>
          <span className={styles.step}><b>{bot.name}</b><span>{bot.rating}</span></span>
        </Link>
      </li>
    ))}
  </ol>
)
