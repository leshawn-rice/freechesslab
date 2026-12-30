import { HOUSE_BOTS } from '@chesslab/shared/bots'
import { Link } from 'react-router-dom'
import coach from '../assets/coach.webp'
import lesson from '../assets/lesson.webp'
import practice from '../assets/practice.webp'
import review from '../assets/review.webp'
import { BotLadder } from '../components/BotLadder'
import { Button } from '../components/Button'
import { Faq } from '../components/Faq'
import { GameBoard } from '../components/GameBoard'
import { Screenshot } from '../components/Screenshot'
import { Section } from '../components/Section'
import { FAQ } from '../data/faq'
import release from '../data/release.json'
import { useGame } from '../game/useGame'
import styles from '../styles/pages/Home.module.scss'

const OPPONENT = HOUSE_BOTS.find((b) => b.id === 'milo')!

function Hero() {
  const state = useGame(OPPONENT)
  return (
    <section className={styles.hero} data-theme="dark">
      <div className={styles.inner}>
        <div className={styles.words}>
          <h1>Learn chess with lessons, bots and a coach</h1>
          <p>ChessLab is a free, open-source app for Windows and Linux. It takes you from the first move to a rating of about 2000. You need no account, and your games stay on your computer.</p>
          <div className={styles.actions}>
            <Button variant="primary" size="lg" to="/download">Download ChessLab</Button>
            <Button size="lg" to="/play">Choose a bot to play</Button>
          </div>
          <p className={styles.version}>Version {release.version} for Windows 10 and 11, Ubuntu and other Linux systems</p>
        </div>
        <div className={styles.board}>
          <GameBoard bot={OPPONENT} state={state} />
          <p>{state.game.moves.length ? <Link to={`/play/${OPPONENT.id}`}>Go on with this game on the big board</Link> : 'This board works. Make a move and Milo answers.'}</p>
        </div>
      </div>
    </section>
  )
}

export const Home = () => (
  <>
    <Hero />
    <div className={styles.ladder}>
      <Section title="Thirteen characters to beat" intro="Each has favorite openings, a style and habits you can learn to use. They run in your browser, so you can play right away.">
        <BotLadder />
      </Section>
    </div>
    <Section title="What the app adds" tone="raised">
      <div className={styles.shots}>
        <Screenshot src={lesson} alt="A lesson in ChessLab. The board shows a position, and beside it is the task: force the king away from the pawn it protects." title="Lessons you play">
          You move the pieces yourself, find out why a wrong try is wrong, and play endings out against a bot. Courses go from how the pieces move to strategy and endgames.
        </Screenshot>
        <Screenshot src={coach} alt="A game with the coach in ChessLab. The coach comments on the last move beside the board." title="A coach that checks its facts">
          The coach plays at the level you pick and talks about your moves. What it says rests on Stockfish, one of the strongest chess engines. It works without a language model, and you can add one for fuller answers.
        </Screenshot>
        <Screenshot src={review} alt="The review of a finished game in ChessLab. A rook move is marked as a blunder, and a chart shows how the chances changed." title="See where a game turned">
          Stockfish looks through your finished games and marks the moves that cost you something. Try those moves again, or play on from there. Games from Chess.com and Lichess work too.
        </Screenshot>
        <Screenshot src={practice} alt="The practice page in ChessLab, with ten positions for today at the top and other exercises below." title="Practice from your own mistakes">
          ChessLab finds what goes wrong most often in your games and picks what to work on. There are about 24,500 puzzles, an opening trainer, and drills for calculation and seeing the board.
        </Screenshot>
      </div>
    </Section>
    <Section title="Common questions">
      <Faq questions={FAQ.filter((q) => q.first)} />
      <div className={styles.more}><Button to="/faq">All questions</Button></div>
    </Section>
    <Section title="Get ChessLab" tone="field" intro="Free, with no account and no ads. The download is about 470 MB, because Stockfish, Maia, the puzzles and the coach’s voices are included.">
      <Button variant="primary" size="lg" to="/download">Download ChessLab</Button>
    </Section>
  </>
)
