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
          <h1>Free software for learning chess</h1>
          <p>ChessLab is a desktop app with chess lessons, puzzles and bots to play against. It starts with how the pieces move and goes up to a rating of about 2000. There’s no account to make, and your games are saved on your own computer.</p>
          <div className={styles.actions}>
            <Button variant="primary" size="lg" to="/download">Download ChessLab</Button>
            <Button size="lg" to="/play">See all the bots</Button>
          </div>
          <p className={styles.version}>Version {release.version}, for Windows 10 and 11 and Linux</p>
        </div>
        <div className={styles.board}>
          <GameBoard bot={OPPONENT} state={state} />
          <p>{state.game.moves.length ? <Link to={`/play/${OPPONENT.id}`}>Continue this game on a bigger board</Link> : 'You can play Milo right here. You have White.'}</p>
        </div>
      </div>
    </section>
  )
}

export const Home = () => (
  <>
    <Hero />
    <div className={styles.ladder}>
      <Section title="Play the bots in your browser" intro="These 13 bots come from the app. Most of them have favorite openings and something they tend to overlook. The numbers are estimated ratings.">
        <BotLadder />
      </Section>
    </div>
    <Section title="What’s in the app" tone="raised">
      <div className={styles.shots}>
        <Screenshot src={lesson} alt="A lesson in ChessLab. The board shows a position, and beside it is the task: force the king away from the pawn it protects." title="Lessons">
          You make the moves on the board. If you try a wrong one, the lesson tells you why it doesn’t work. Some endings you have to play out against a bot. The first lessons cover how the pieces move, and later ones get into strategy and endgames.
        </Screenshot>
        <Screenshot src={coach} alt="A game with the coach in ChessLab. The coach comments on the last move beside the board." title="Coach">
          You play a game against the coach at a level you choose, and it comments on your moves. It uses Stockfish, a very strong chess engine, to work out what was good or bad. You can connect a language model so that it understands more of your questions, but you don’t have to.
        </Screenshot>
        <Screenshot src={review} alt="The review of a finished game in ChessLab. A rook move is marked as a blunder, and a chart shows how the chances changed." title="Game review">
          After a game, Stockfish goes through it and marks your mistakes. You can try those moves again or play on from that position. It also works with games you import from Chess.com or Lichess.
        </Screenshot>
        <Screenshot src={practice} alt="The practice page in ChessLab, with ten positions for today at the top and other exercises below." title="Practice">
          ChessLab keeps track of the mistakes you make most and picks exercises for them. You can also just do puzzles. There are about 24,500, taken from Lichess. The opening trainer is here too.
        </Screenshot>
      </div>
    </Section>
    <Section title="Common questions">
      <Faq questions={FAQ.filter((q) => q.first)} />
      <div className={styles.more}><Button to="/faq">See all questions</Button></div>
    </Section>
    <Section title="Get the app" tone="field" intro="The download is about 470 MB because Stockfish, Maia, the puzzles and the coach’s voices are included.">
      <Button variant="primary" size="lg" to="/download">Download ChessLab</Button>
    </Section>
  </>
)
