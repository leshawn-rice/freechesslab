import { HOUSE_BOTS } from '@chesslab/shared/bots'
import { Link } from 'react-router-dom'
import coach from '../assets/coach.webp'
import gauntlet from '../assets/gauntlet.webp'
import lesson from '../assets/lesson.webp'
import playbooks from '../assets/playbooks.webp'
import practice from '../assets/practice.webp'
import review from '../assets/review.webp'
import { BetaNote } from '../components/BetaNote'
import { BotLadder } from '../components/BotLadder'
import { Button } from '../components/Button'
import { Faq } from '../components/Faq'
import { Screenshot } from '../components/Screenshot'
import { Section } from '../components/Section'
import { StaticBoard } from '../components/StaticBoard'
import { FAQ } from '../data/faq'
import release from '../data/release.json'
import styles from '../styles/pages/Home.module.scss'

/** Morphy's Opera Game after White castled on move 12. */
const OPERA_GAME = 'r3kb1r/p2nqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR3R b kq - 2 12'

const Hero = () => (
  <section className={styles.hero} data-theme="dark">
    <div className={styles.inner}>
      <div className={styles.words}>
        <h1>Learn chess for free</h1>
        <p>ChessLab is a desktop app with chess lessons, puzzles and bots to play against. It starts with how the pieces move and goes up to a rating of about 2000.</p>
        <div className={styles.choices}>
          <div>
            <Button variant="primary" size="lg" to="/download">Download ChessLab</Button>
            <p><b>The full app.</b> Lessons, puzzles, a coach, game reviews and all the bots.</p>
          </div>
          <div>
            <Button size="lg" to="/play">Try the bots in your browser</Button>
            <p><b>Only the bots.</b> You can play {HOUSE_BOTS.length} of them here. Everything else is in the app.</p>
          </div>
        </div>
        <p className={styles.version}>Version {release.version}, for Windows 10 and 11 and Linux</p>
        <div className={styles.beta}><BetaNote /></div>
      </div>
      <Link className={styles.board} to="/play" aria-label="Try the bots in your browser. The board shows a position from the Opera Game, which Paul Morphy won in 1858.">
        <StaticBoard fen={OPERA_GAME} />
      </Link>
    </div>
  </section>
)

export const Home = () => (
  <>
    <Hero />
    <div className={styles.ladder}>
      <Section title="Play the bots in your browser" intro={`These ${HOUSE_BOTS.length} bots are the only part of the app you can use on this site. Most of them have favorite openings and something they tend to overlook. The numbers are estimated ratings.`}>
        <BotLadder />
      </Section>
    </div>
    <Section title="What you get in the app" tone="raised">
      <div className={styles.shots}>
        <Screenshot src={lesson} alt="A lesson in ChessLab. The board shows a position, and beside it is the task: force the king away from the pawn it protects." title="Lessons">
          You make the moves on the board. If you try a wrong one, the lesson tells you why it doesn’t work. Some endings you have to play out against a bot. The first lessons cover how the pieces move, and later ones get into strategy and endgames.
        </Screenshot>
        <Screenshot src={coach} alt="A game with the coach in ChessLab. Beside the board, the coach explains why the last move was a blunder." title="Coach">
          You play a game against the coach at a level you choose, and it comments on your moves. When you reach an opening that has a name, it tells you which one, and it knows about 3,000 of them. If you don’t know what to practice, it suggests something. It uses Stockfish, a very strong chess engine, to work out what was good or bad. You can connect a language model so that it understands more of your questions, but you don’t have to.
        </Screenshot>
        <Screenshot src={review} alt="The review of a finished game in ChessLab. White’s knight move is marked as a missed win, and the coach explains that the queen could have given checkmate." title="Game review">
          After a game, Stockfish goes through it and marks your mistakes and the wins you missed. You can try those moves again or play on from that position. It also shows which moves follow a known opening. You can review games you import from Chess.com or Lichess.
        </Screenshot>
        <Screenshot src={practice} alt="The practice page in ChessLab, with ten positions for today at the top and other exercises below." title="Practice">
          ChessLab keeps track of the mistakes you make most and picks exercises for them. You can also just do puzzles. There are about 24,500, taken from Lichess. The opening trainer is here too.
        </Screenshot>
        <Screenshot src={playbooks} alt="A line from the Italian Game playbook in ChessLab. Beside the board are the moves, most of them with a short explanation." title="Playbooks">
          A playbook is a set of lines to learn, with notes on the moves. The app comes with 13 of them for openings, traps, first checkmates and simple endgames, and you can write your own. When you practice a line, the coach plays the other side and tells you if your move isn’t in it.
        </Screenshot>
        <Screenshot src={gauntlet} alt="The gauntlet in ChessLab, a list of eight opponents rated from about 550 to 1950. The next one is Walt, whose typical mistake is walking into forks." title="Gauntlet">
          Eight opponents who play like people, one after the other. Each has a kind of mistake that keeps coming back, and you can read up on it before you play. Beat one with White and with Black to get to the next.
        </Screenshot>
      </div>
      <div className={styles.also}>
        <h3>Statistics</h3>
        <p>See how accurate you are in the opening, in tactics, in strategy and in the endgame, and what’s usual for your rating. It also shows when in a game you make your mistakes and how many wins you missed.</p>
      </div>
    </Section>
    <Section title="Common questions">
      <Faq questions={FAQ.filter((q) => q.first)} />
      <div className={styles.more}><Button to="/faq">See all questions</Button></div>
    </Section>
    <Section title="Get the app" tone="field" intro={`The download is about ${Math.round(release.files.windows.bytes / 1e7) * 10} MB because Stockfish, Maia, the puzzles and the coach’s voices are included.`}>
      <Button variant="primary" size="lg" to="/download">Download ChessLab</Button>
    </Section>
  </>
)
