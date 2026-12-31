import { Link } from 'react-router-dom'
import styles from '../styles/components/AppNote.module.scss'

/** Next to the bots, so that nobody takes this site for the whole app. */
export const AppNote = () => (
  <p className={styles.note}>
    <b>This site only has the bots.</b> The full app also has lessons, puzzles, a coach and game reviews. <Link to="/download">Get the app</Link>
  </p>
)
