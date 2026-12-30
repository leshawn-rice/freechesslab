import { useId } from 'react'
import { Link } from 'react-router-dom'
import { GAMES_API } from '../data/sharing'
import { setSending, useSending } from '../game/share'
import styles from '../styles/components/ShareNotice.module.scss'

/** Next to every board that sends games. It says so, and turns it off. */
export function ShareNotice() {
  const on = useSending(), id = useId()
  if (!GAMES_API) return null
  return (
    <p className={styles.notice}>
      <input id={id} type="checkbox" checked={on} onChange={(e) => setSending(e.target.checked)} />
      <span><label htmlFor={id}>Send my finished games to ChessLab, without my name, to help rate the bots.</label> <Link to="/privacy#games">What’s sent</Link></span>
    </p>
  )
}
