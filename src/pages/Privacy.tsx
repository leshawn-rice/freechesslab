import type { ReactNode } from 'react'
import { PageHead } from '../components/PageHead'
import { Prose } from '../components/Prose'
import { GAMES_API, GAMES_SINCE } from '../data/sharing'
import { CONTACT, SITE_SOURCE } from '../site'

/** The day the text below last changed in a way that matters. When games are sent, their own date counts if it is later. */
const WRITTEN = '2027-01-01'
const EFFECTIVE = GAMES_API && GAMES_SINCE > WRITTEN ? GAMES_SINCE : WRITTEN
const HISTORY = `${SITE_SOURCE}/commits/main/src/pages/Privacy.tsx`

const Out = ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>

const Games = () => (
  <>
    <h2 id="games">Games you finish</h2>
    <p>When a game against a bot ends, the site sends it to our server. We use these games to check how strong the bots really are. It doesn’t send games under ten moves each, or games where you took a move back.</p>
    <p>You can turn this off with the checkbox under the board. After that, none of your games are sent until you turn it on again. If your browser sends the “Global Privacy Control” signal, it starts turned off.</p>
    <p>This is what’s sent:</p>
    <ul>
      <li>the bot and its rating</li>
      <li>your color, all the moves, the result and how the game ended</li>
      <li>your Lichess or Chess.com rating, if you typed one in, with the site and the time control. It’s rounded to the nearest 100</li>
      <li>whether you played on this site or in the app, and which version of ChessLab the bots come from</li>
    </ul>
    <p>There’s no name, ID or date in it. Our server uses your IP address to limit how much one person can send, and keeps a scrambled copy in memory for up to a day. The address isn’t saved with the game or written to a log.</p>
    <p>The games are stored on Microsoft Azure in the United States, and each one is deleted within 12 months. They stay private. We only publish totals for each bot, like how many games it won.</p>
    <p>Nothing in a game says that it’s yours, so we can’t look it up and delete it earlier. If you post the same game somewhere else, someone who has both could recognize it by the moves.</p>
  </>
)

export const Privacy = () => (
  <>
    <PageHead title="Privacy Policy">This site has no accounts, ads, cookies or analytics.</PageHead>
    <Prose>
      <p>In effect since {new Date(`${EFFECTIVE}T12:00:00Z`).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })}.</p>
      <p>This policy covers freechesslab.com and the ChessLab app. Both are run by the developer of ChessLab, who is “we” on this page. Under <a href="#contact">Contact</a> you can see how to reach us.</p>

      <h2>What’s saved in your browser</h2>
      <p>The site saves these things in your browser’s local storage:</p>
      <ul>
        <li>your latest game against each bot</li>
        <li>your choice of pieces, board and sound</li>
        {GAMES_API && <li>your Lichess or Chess.com rating, if you typed one in</li>}
        {GAMES_API && <li>whether your finished games are sent, if you changed it</li>}
        <li>light or dark mode, if you switched it</li>
      </ul>
      <p>To delete them, clear the data for freechesslab.com in your browser’s settings. {!GAMES_API && 'The bots run in your browser, so your moves aren’t sent anywhere.'}</p>

      {GAMES_API && <Games />}

      <h2>What our host handles</h2>
      <p>The site is hosted on Microsoft Azure. Microsoft gets your IP address and basic details about your browser when you load a page{GAMES_API && ' or a game is sent to us'}, and may keep its own technical records. That can happen outside your country. We don’t keep visitor logs, only totals like the number of requests. <Out to="https://www.microsoft.com/privacy/privacystatement">Microsoft’s privacy statement</Out> has the details.</p>

      <h2>Tracking</h2>
      <p>We don’t track you, and no other company can do it through this site. That’s why it works the same with or without a “Do Not Track” signal. We don’t sell personal information or share it for advertising.</p>

      <h2>Downloads and links to GitHub</h2>
      <p>The downloads, the source code and the bug reports are on GitHub, and <Out to="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub’s privacy statement</Out> applies there. We can see how often a file was downloaded, but not by whom.</p>

      <h2>The ChessLab app</h2>
      <p>The app has no accounts and collects no usage statistics. Your games, progress and settings are in a file on your computer. Version 0.14 goes online only for these things:</p>
      <ul>
        <li><b>Importing games:</b> the username you type goes to Chess.com or Lichess.</li>
        <li><b>Video lessons:</b> the player comes from YouTube, which can see that you watch.</li>
        <li><b>Online language models:</b> if you set one up, the service you chose gets what you type to the coach, facts about your game and your API key for it. It can also get your last few questions with their answers, the latest moves and the moves that are possible now. A model that plays as a bot gets the moves of that game.</li>
        <li><b>Downloads:</b> the coach’s model comes from Hugging Face, and the endgame tables come from Lichess.</li>
        <li><b>Updates:</b> the app asks GitHub for the list of versions when you press “Check for updates”.</li>
        <li><b>Sharing games:</b> this is off unless you turn it on in the app. Then the games you finish against the built-in bots go to our server. Each one waits at least 24 hours first, and you can take it out during that time. Games you played before that, with hints or in the gauntlet aren’t sent. Each one has what’s listed under <a href="#games">Games you finish</a>, plus the clock you picked, your ChessLab rating rounded to the nearest 100, and a rating from Lichess or Chess.com if you linked one. The same rules for storing and deleting apply. You can turn it off at any time in the app’s settings, under <b>Privacy</b>.</li>
      </ul>
      <p>The other services see your IP address too, and each has its own privacy policy. Under <b>Privacy</b> in the app’s settings you can read exactly what’s sent, and turn the internet off for ChessLab. The switch doesn’t cover chess engines you add yourself.</p>

      <h2>Children</h2>
      <p>We don’t ask anyone for a name, an age or contact details. If you think a child has given us personal information, for example in a GitHub issue, tell us and we’ll delete it where we can.</p>

      <h2>Why we’re allowed to use this data</h2>
      <p>Some laws, like the GDPR in Europe, ask for a legal reason to use personal data. Ours is called “legitimate interests”. We need your IP address to show you the site and protect it from attacks. {GAMES_API && 'We use finished games, and the address they come from, to rate the bots and to stop people from flooding the server. '}If you share games from the app, we use them because you agreed to it there. If you write to us, we use what you wrote to answer you.</p>

      <h2>Your rights</h2>
      <p>Depending on where you live, you may have the right to see what we know about you, get a copy, and have it corrected or deleted. You may also have the right to object to how we use it, or to have us limit that. {GAMES_API && 'For your games, the checkbox under the board and the setting in the app do this right away. '}You can ask us wherever you live, and we won’t treat you differently for it. We usually can’t tell which data is yours, because we have no accounts{GAMES_API ? ' and the games have no names' : ' and keep no list of visitors'}.</p>
      <p>You can also complain to the authority where you live, like your country’s <Out to="https://www.edpb.europa.eu/about-edpb/about-edpb/members_en">data protection authority</Out> in the European Union or the <Out to="https://oag.ca.gov/contact/consumer-complaint-against-business-or-company">Attorney General</Out> in California.</p>

      <h2 id="contact">Contact</h2>
      <p>For questions and requests about privacy, <Out to={CONTACT.href}>{CONTACT.label}</Out>. {CONTACT.note}</p>

      <h2>Changes</h2>
      <p>When we change this policy, we’ll post the new version here with a new date. You can see <Out to={HISTORY}>every earlier version</Out> on GitHub.</p>
    </Prose>
  </>
)
