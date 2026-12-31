import { HOUSE_BOTS, type HouseBot } from '@chesslab/shared/bots'
import { ArrowDownUp, ChevronFirst, ChevronLast, ChevronLeft, ChevronRight, Flag, Undo2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Ending } from '../game/ending'
import { sideName, toPgn, type Side } from '../game/game'
import type { GameState } from '../game/useGame'
import { AppNote } from './AppNote'
import { BoardSettings } from './BoardSettings'
import { Button } from './Button'
import styles from '../styles/components/GamePanel.module.scss'
import { MoveList } from './MoveList'
import { Segmented } from './Segmented'
import { YourRating } from './YourRating'

interface Props { bot: HouseBot; state: GameState; ply: number; onPly: (ply: number) => void; onFlip: () => void }

const ENDINGS: Partial<Record<Ending, string>> = { Resignation: 'You resigned', Repetition: 'Threefold repetition', '50-move rule': 'Fifty-move rule' }
const RESULTS = { won: 'You won', lost: 'You lost', draw: 'Draw' }
const SIDES: Array<[Side, string]> = [['w', 'White'], ['b', 'Black']]

function Result({ bot, state: { game, outcome, start } }: Pick<Props, 'bot' | 'state'>) {
  const [copied, setCopied] = useState(false)
  if (!outcome) return null
  const next = HOUSE_BOTS[HOUSE_BOTS.indexOf(bot) + 1]
  const copy = () => navigator.clipboard.writeText(toPgn(game, bot.name, bot.rating)).then(() => setCopied(true))
  return (
    <div className={`${styles.result} ${styles[outcome.result]}`} role="status">
      <h2>{RESULTS[outcome.result]}</h2>
      <p>{ENDINGS[outcome.ending] ?? outcome.ending}.</p>
      <div className={styles.row}>
        <Button variant="primary" onClick={() => start(game.color)}>Play again</Button>
        <Button onClick={() => void copy()}>{copied ? 'Copied' : 'Copy PGN'}</Button>
      </div>
      {outcome.result === 'won' && next && <p>The next one up is <Link to={`/play/${next.id}`}>{next.name} ({next.rating})</Link>.</p>}
      <p>This site can’t review your games, but the <Link to="/download">full app</Link> can. Copy the PGN and import it there to see your mistakes.</p>
    </div>
  )
}

export function GamePanel({ bot, state, ply, onPly, onFlip }: Props) {
  const { game, chess, outcome, error, start, resign, takeBack, retry } = state
  const [confirming, setConfirming] = useState(false)
  const total = game.moves.length
  useEffect(() => setConfirming(false), [total])

  const steps = [
    { label: 'Start of the game', Icon: ChevronFirst, to: 0, off: ply === 0 },
    { label: 'Move back', Icon: ChevronLeft, to: ply - 1, off: ply === 0 },
    { label: 'Move forward', Icon: ChevronRight, to: ply + 1, off: ply === total },
    { label: 'Last move', Icon: ChevronLast, to: total, off: ply === total }
  ]
  return (
    <aside className={styles.panel} aria-label="Game">
      <div className={`${styles.head} ${total ? styles.started : ''}`}>
        <Link to="/play">All bots</Link>
        <h1>{bot.name}</h1>
        <p>{bot.blurb}</p>
      </div>
      <Result bot={bot} state={state} />
      {error && <div className={styles.error} role="alert"><p>{bot.name} couldn’t make a move. {error}</p><Button onClick={retry}>Try again</Button></div>}
      {total > 0 ? <MoveList moves={chess.history()} ply={ply} onPly={onPly} /> : (
        <div className={styles.setup}>
          <Segmented label="You play" value={game.color} options={SIDES} onChange={start} />
          <p>{game.color === 'w' ? 'You move first. Drag a piece, or click it and then the square you want. You can also type moves, like Nf3.' : `${bot.name} moves first.`}</p>
          <AppNote />
        </div>
      )}
      <div className={styles.foot}>
        <div className={styles.row}>
          {steps.map(({ label, Icon, to, off }) => <Button key={label} aria-label={label} disabled={off} onClick={() => onPly(to)}><Icon size={20} aria-hidden /></Button>)}
          <Button aria-label="Flip the board" onClick={onFlip}><ArrowDownUp size={18} aria-hidden /></Button>
        </div>
        {!outcome && total > 0 && (confirming
          ? <div className={styles.row}><Button onClick={() => setConfirming(false)}>Keep playing</Button><Button onClick={() => { setConfirming(false); resign() }}>Yes, resign</Button></div>
          : <div className={styles.row}>
              <Button disabled={!takeBack} onClick={() => takeBack?.()}><Undo2 size={18} aria-hidden /> Take back</Button>
              <Button onClick={() => setConfirming(true)}><Flag size={18} aria-hidden /> Resign</Button>
            </div>)}
        <div className={styles.drawers}><BoardSettings /><YourRating /></div>
        <p className="sr">You play {sideName(game.color)}.</p>
      </div>
    </aside>
  )
}
