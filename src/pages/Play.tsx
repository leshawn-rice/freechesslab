import { HOUSE_BOTS, type HouseBot } from '@chesslab/shared/bots'
import { Link } from 'react-router-dom'
import { PageHead } from '../components/PageHead'
import { Portrait } from '../components/Portrait'
import styles from '../styles/pages/Play.module.scss'

const LEVELS = [
  { title: 'For your first games', from: 0, to: 700 },
  { title: 'When you know the basics', from: 700, to: 1450 },
  { title: 'For experienced players', from: 1450, to: Infinity }
].map(({ title, from, to }) => ({ title, bots: HOUSE_BOTS.filter((b) => b.rating >= from && b.rating < to) }))

const BotCard = ({ bot }: { bot: HouseBot }) => (
  <Link className={styles.card} to={`/play/${bot.id}`}>
    <Portrait bot={bot.id} />
    <div><h3>{bot.name}<span>{bot.rating}</span></h3><p>{bot.blurb}</p></div>
  </Link>
)

export const Play = () => (
  <>
    <PageHead title="Choose a bot to play">The number is an approximate rating. If you are not sure where to start, try Tilda.</PageHead>
    <div className={styles.levels}>
      {LEVELS.map(({ title, bots }) => (
        <section key={title}><h2>{title}</h2><div className={styles.cards}>{bots.map((b) => <BotCard key={b.id} bot={b} />)}</div></section>
      ))}
    </div>
  </>
)
