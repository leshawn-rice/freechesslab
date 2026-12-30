import { useId } from 'react'
import { GAMES_API } from '../data/sharing'
import { checkRating, myRating, PACES, SITES, type MyRating } from '../game/share'
import settings from '../styles/components/BoardSettings.module.scss'
import styles from '../styles/components/YourRating.module.scss'
import { Segmented } from './Segmented'

/** Optional. A game says more about a bot when the strength of its opponent is known. */
export function YourRating() {
  const mine = myRating.use(), id = useId()
  if (!GAMES_API) return null
  const change = (next: Partial<MyRating>) => myRating.set((now) => ({ ...now, ...next }))
  return (
    <details className={settings.settings}>
      <summary>Your rating (optional)</summary>
      <p className={styles.why}>If you play on Lichess or Chess.com, your rating there helps us rate the bots. It’s sent with your finished games, rounded to the nearest 100.</p>
      <Segmented label="Site" value={mine.name} options={SITES} onChange={(name) => change({ name })} />
      <Segmented label="Time control" value={mine.pace} options={PACES.map((p) => [p, p])} onChange={(pace) => change({ pace })} />
      <div className={styles.field}>
        <label htmlFor={id}>Rating</label>
        <input key={mine.rating} id={id} type="text" inputMode="numeric" maxLength={4} autoComplete="off" defaultValue={mine.rating ?? ''} placeholder="Not set"
          onBlur={(e) => { const next = checkRating({ ...mine, rating: Number(e.target.value) }); e.target.value = String(next.rating ?? ''); change(next) }}
          onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} />
      </div>
    </details>
  )
}
