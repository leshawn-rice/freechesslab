import { Link } from 'react-router-dom'
import styles from '../styles/components/Logo.module.scss'
import { Piece } from './Piece'

/** In the page header, small phones show only the picture. */
export const Logo = ({ short = false }: { short?: boolean }) => (
  <Link className={`${styles.logo} ${short ? styles.short : ''}`} to="/">
    <span className={styles.mark}><Piece name="wN" /></span>
    <span className={styles.name}>ChessLab</span>
  </Link>
)
