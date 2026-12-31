import { HOUSE_BOTS } from '@chesslab/shared/bots'
import { Link } from 'react-router-dom'
import type { Question } from '../components/Faq'
import { APP_SOURCE, LINKS } from '../site'
import { GAMES_API } from './sharing'

/** The home page shows those marked `first`. */
export const FAQ: Array<Question & { first?: boolean }> = [
  { first: true, q: 'Is it really free?', a: <p>Yes. There’s no paid version and there are no ads. The <a href={APP_SOURCE}>source code</a> is on GitHub under the GNU AGPL. You can change it and share your version, as long as you keep the same license.</p> },
  { first: true, q: 'Do I need an account?', a: <p>No. The app saves your games and progress on your computer, and this site saves them in your browser.</p> },
  { first: true, q: 'Windows shows a warning when I run the installer. Is that OK?', a: <><p>Yes, that’s expected. The installer isn’t signed, so Windows can’t tell who made it. Click <b>More info</b>, then <b>Run anyway</b>.</p><p>If you want to check the file first, compare its checksum with the one on the <Link to="/download">download page</Link>. You can also <a href={LINKS.verify}>verify that GitHub built it from the source</a>.</p></> },
  { first: true, q: 'Is there a Mac or phone version?', a: <p>Not at the moment. You can still <Link to="/play">play the bots on this site</Link>.</p> },
  { first: true, q: 'What’s in the app that isn’t on this site?', a: <p>Almost everything except the {HOUSE_BOTS.length} bots. The lessons, puzzles, coach and game reviews are all in the app, and so are the gauntlet, Stockfish, Maia and rated games.</p> },
  { q: 'What does it run on?', a: <p>64-bit Windows 10 or 11, and 64-bit Linux. The Linux version is tested on Ubuntu 24.04. There’s an AppImage for other distributions, but it’s new and nobody has tried it on a real desktop yet.</p> },
  { q: 'What level is it for?', a: <p>The lessons start with how the pieces move and go up to a rating of about 2000. If you’re stronger than that, you can still play Stockfish at full strength.</p> },
  { q: 'How accurate are the bot ratings?', a: <p>They’re rough estimates. The bots played about 74,000 games against each other, Maia and Stockfish at limited strengths, and the ratings come from those results. None of those games were against rated people. The lowest ratings are the least reliable. <a href={LINKS.benchmark}>The full results are on GitHub</a>.</p> },
  { q: 'Do the bots use AI?', a: <p>The {HOUSE_BOTS.length} on this site don’t. They’re ordinary chess programs that look a few moves ahead, and most of them have a blind spot built in. In the app you can also play Maia, a neural network trained on games between people, or connect a language model.</p> },
  { q: 'Does the coach need a language model?', a: <p>No. It gets its facts from Stockfish either way. Without a model its comments are plainer and it understands fewer questions. The app can download a free model that runs on your computer, but it won’t do that until you ask.</p> },
  { q: 'Does it work offline?', a: <p>Yes, once it’s installed. You need a connection for the video courses, for importing games and for downloads. If you connect the coach to an online language model, that needs one too.</p> },
  { q: 'Can I import my games from Chess.com or Lichess?', a: <p>Yes, in the app. Open <b>My games</b>, choose <b>Import games</b> and type your username, or pick PGN files. Imported games also count when the app decides what you should practice.</p> },
  { q: 'How do I update?', a: <p>Save a backup in Settings, then install the new version over the old one. Your games and settings stay. The app doesn’t look for updates by itself, so use <b>Check for updates</b> in Settings now and then.</p> },
  { q: 'Where do the games I play here go?', a: GAMES_API
    ? <p>Your browser keeps your latest game against each bot, so you can close the page and finish later. When a game is over, it’s also sent to our server without your name, so we can check how strong the bots really are. You can turn that off under the board. The <Link to="/privacy#games">privacy page</Link> says what’s in it and how long we keep it.</p>
    : <p>They stay in your browser. It keeps your latest game against each bot, so you can close the page and finish later. The site doesn’t send them anywhere. The <Link to="/privacy">privacy page</Link> has the details.</p> },
  { q: 'Was ChessLab made with AI?', a: <p>Partly. AI tools were used to help write it. All of the code is public if you want to look at it.</p> },
  { q: 'Where do I report a bug?', a: <p>Open an <a href={LINKS.issues}>issue on GitHub</a>. If it’s a security problem, use the <a href={LINKS.security}>private form</a> so it isn’t public before it’s fixed.</p> }
]
