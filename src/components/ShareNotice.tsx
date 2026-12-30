import { Link } from 'react-router-dom'
import { GAMES_API } from '../data/sharing'
import styles from '../styles/components/ShareNotice.module.scss'

/** Next to every board that sends games. */
export const ShareNotice = () => GAMES_API
  ? <p className={styles.notice}>Finished games are sent to ChessLab without your name, to rate the bots. <Link to="/privacy#games">What’s sent</Link></p>
  : null
