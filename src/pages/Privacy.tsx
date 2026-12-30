import { PageHead } from '../components/PageHead'
import { Prose } from '../components/Prose'
import { GAMES_API } from '../data/sharing'
import { SITE_SOURCE } from '../site'

const Games = () => (
  <>
    <h2 id="games">Games you finish</h2>
    <p>When a game against a bot ends, the site sends it to our server. We use these games to check how strong the bots really are. It doesn’t send games under ten moves each, or games where you took a move back.</p>
    <p>This is what’s sent:</p>
    <ul>
      <li>the bot and its rating</li>
      <li>your color, all the moves, the result and how the game ended</li>
      <li>your Lichess or Chess.com rating, if you typed one in, with the site and the time control. It’s rounded to the nearest 100</li>
      <li>which version of ChessLab the bots come from</li>
    </ul>
    <p>There’s no name, ID or date in it. Like any server, ours gets your IP address when a game arrives. It uses the address to limit how much one person can send. For that it keeps a scrambled copy in memory for up to a day. The address isn’t saved with the game or written to a log.</p>
    <p>If you post the same game somewhere else, someone could recognize it, because the moves are the same.</p>
    <p>Every game is deleted within 12 months. The games stay private. We only publish totals for each bot, like how many games it won. Nothing in a game says that it’s yours, so we can’t look it up and delete it earlier.</p>
  </>
)

export const Privacy = () => (
  <>
    <PageHead title="Privacy">This site doesn’t use cookies or analytics, and it has no ads or accounts.</PageHead>
    <Prose>
      <h2>What’s saved in your browser</h2>
      <p>The site saves your games against the bots, your board settings, {GAMES_API ? 'your rating if you typed one in, ' : ''}and whether you picked light or dark mode. {!GAMES_API && 'The bots run in your browser, so your moves aren’t sent anywhere. '}You can delete all of this by clearing the site’s data in your browser settings.</p>
      {GAMES_API && <Games />}
      <h2>What the host sees</h2>
      <p>The site is hosted on Microsoft Azure. Like any web host, Azure gets your IP address and the pages you open. The site doesn’t load fonts, scripts or images from anywhere else.</p>
      <h2>Downloads</h2>
      <p>The download buttons link to files on GitHub, so GitHub’s privacy statement applies when you use them.</p>
      <h2>The app</h2>
      <p>ChessLab saves your games, progress and settings in a file on your computer. It goes online when you do something that needs it, like watching a video, importing games or using an online language model. In the app’s settings, <b>Privacy</b> shows what gets sent and lets you turn off internet access completely.</p>
      <h2>Source code</h2>
      <p>You can read the <a href={SITE_SOURCE}>code for this site</a> on GitHub.</p>
    </Prose>
  </>
)
