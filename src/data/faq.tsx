import { Link } from 'react-router-dom'
import type { Question } from '../components/Faq'
import { APP_SOURCE, LINKS } from '../site'

/** The home page shows those marked `first`. */
export const FAQ: Array<Question & { first?: boolean }> = [
  { first: true, q: 'Is ChessLab really free?', a: <p>Yes. There is nothing to buy, no subscription and no ads. ChessLab is <a href={APP_SOURCE}>open source</a> under the GNU AGPL, so anyone may use, change and share it under the same terms.</p> },
  { first: true, q: 'Do I need an account?', a: <p>No, neither for the app nor for this site. Your games, progress and settings stay on your computer.</p> },
  { first: true, q: 'Windows warns me about the installer. Is that normal?', a: <><p>Yes. The installer is not signed, so Windows does not know who made it and shows a warning. Choose <b>More info</b>, then <b>Run anyway</b>.</p><p>To make sure the file is the one GitHub built from the source, compare its checksum with the one on the <Link to="/download">download page</Link>, or <a href={LINKS.verify}>check its signed build record</a>.</p></> },
  { first: true, q: 'Is there a version for Mac, iPhone or Android?', a: <p>Not now. On those you can <Link to="/play">play the bots here</Link> in the browser.</p> },
  { first: true, q: 'What does the app have that this site does not?', a: <p>The lessons, about 24,500 puzzles, the coach, game reviews, statistics and notebooks are only in the app. So are Stockfish, Maia and rated games. This site has the thirteen characters to play against.</p> },
  { q: 'Which computers does it run on?', a: <p>Windows 10 or 11, Ubuntu 24.04, and other recent Linux systems through the AppImage, all 64-bit. On Linux it is tested on Ubuntu 24.04. The AppImage is new, and nobody has tried it on a real desktop yet.</p> },
  { q: 'How strong is ChessLab, and who is it for?', a: <p>The lessons go from how the pieces move to a rating of about 2000. The characters play at about 100 to 2150, and Stockfish in the app goes far beyond that.</p> },
  { q: 'How accurate are the bots’ ratings?', a: <p>They are approximate. They come from about 74,000 games the bots played against each other, Maia and Stockfish at set strengths, not from games against rated people. The lowest ones are the least certain. <a href={LINKS.benchmark}>The measurements</a> are public.</p> },
  { q: 'Are the bots artificial intelligence?', a: <p>The thirteen characters are ordinary chess programs. Each one looks a few moves ahead, has a style and favorite openings, and most of them overlook certain things, as people do. In the app you can also play Maia, a neural network that learned from people’s games, or connect a language model.</p> },
  { q: 'Does the coach need a language model?', a: <p>No. It explains moves with facts from Stockfish. With a language model it says them more naturally and understands more questions. ChessLab can download a free one that runs on your computer, but only when you ask it to.</p> },
  { q: 'Does it work without the internet?', a: <p>Yes, once it is installed. It needs the internet for videos, for importing games, for downloads you start yourself, and for an online language model if you choose one.</p> },
  { q: 'Can I bring my games from Chess.com or Lichess?', a: <p>Yes, in the app. Type your username under <b>My games</b>, or choose PGN files. ChessLab then finds the mistakes you make most and builds practice from them.</p> },
  { q: 'How do I update?', a: <p>Save a backup in Settings, then install the new version over the old one. Your games and settings stay. <b>Check for updates</b> in Settings tells you when there is a new version. ChessLab never looks by itself.</p> },
  { q: 'What happens to games I play on this site?', a: <p>They stay in your browser, one for each bot, so that you can close the page and go on later. Nothing is sent to us. See <Link to="/privacy">Privacy</Link>.</p> },
  { q: 'Is ChessLab made with AI?', a: <p>Partly. ChessLab is developed with the help of AI tools. The source is public, so you can see all of it.</p> },
  { q: 'I found a problem. Where do I report it?', a: <p>Open an <a href={LINKS.issues}>issue on GitHub</a>. For a security problem, please use <a href={LINKS.security}>the private form</a> instead.</p> }
]
