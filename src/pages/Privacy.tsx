import type { ReactNode } from 'react'
import { PageHead } from '../components/PageHead'
import { Prose } from '../components/Prose'
import { GAMES_API, GAMES_SINCE } from '../data/sharing'
import { CONTACT, SITE_SOURCE } from '../site'

/** The day the text below last changed in a way that matters. When games are sent, their own date counts if it is later. */
const WRITTEN = '2026-12-29'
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
      <li>which version of ChessLab the bots come from</li>
    </ul>
    <p>There’s no name, ID or date in it. Like any server, ours gets your IP address when a game arrives. It uses the address to limit how much one person can send. For that it keeps a scrambled copy in memory for up to a day. The address isn’t saved with the game or written to a log.</p>
    <p>The games are stored on Microsoft Azure in the western United States (the region West US 2). Every game is deleted within 12 months. The games stay private. We only publish totals for each bot, like how many games it won.</p>
    <p>Nothing in a game says that it’s yours, so we can’t look it up and delete it earlier. If you post the same game somewhere else, someone who has both could recognize it, because the moves are the same.</p>
  </>
)

export const Privacy = () => (
  <>
    <PageHead title="Privacy Policy">This site has no accounts, ads, cookies or analytics.</PageHead>
    <Prose>
      <p>In effect since {new Date(`${EFFECTIVE}T12:00:00Z`).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })}.</p>
      <p>This policy covers freechesslab.com and the ChessLab app. Both are run by the owner of the GitHub account <Out to="https://github.com/leshawn-rice">leshawn-rice</Out>, who is “we” on this page.</p>

      <h2>What’s saved in your browser</h2>
      <p>The site saves these things in your browser’s local storage:</p>
      <ul>
        <li>your latest game against each bot</li>
        <li>your choice of pieces, board and sound</li>
        {GAMES_API && <li>your Lichess or Chess.com rating, if you typed one in</li>}
        {GAMES_API && <li>whether your finished games are sent, if you changed it</li>}
        <li>light or dark mode, if you switched it</li>
      </ul>
      <p>They stay there until you delete them. To do that, clear the data for freechesslab.com in your browser’s settings. {!GAMES_API && 'The bots run in your browser, so your moves aren’t sent anywhere. We don’t receive any of your games.'}</p>

      {GAMES_API && <Games />}

      <h2>What our host handles</h2>
      <p>The site is hosted on Microsoft Azure. To send you a page, Azure needs your IP address. It also gets the address of the page and what your browser says about itself, like its name and version. We haven’t turned on visitor logs, so we don’t see any of this. We can see totals, like the number of requests.</p>
      <p>Microsoft may keep technical records of its own to run and protect its service. We don’t control how long. <Out to="https://www.microsoft.com/privacy/privacystatement">Microsoft’s privacy statement</Out> has more about how it handles data.</p>
      <p>Microsoft delivers the site from servers in different countries, so your request may be handled outside your own.</p>

      <h2>Tracking</h2>
      <p>We don’t track you, on this site or across others, and no other company can do it through this site. All fonts, scripts and images come from freechesslab.com. Because nobody is tracked, the site works the same with or without a “Do Not Track” signal.</p>
      <p>We don’t sell personal information or share it for advertising.</p>

      <h2>Downloads and links to GitHub</h2>
      <p>The downloads, the source code and the bug reports are on GitHub. When you follow one of those links, GitHub gets your IP address, and <Out to="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub’s privacy statement</Out> applies. GitHub shows us how often each file was downloaded, but not by whom.</p>

      <h2>The ChessLab app</h2>
      <p>The app has no accounts and collects no usage statistics. It saves your games, progress and settings in a file on your computer, and we have no access to it. Version 0.10 goes online only for these things:</p>
      <ul>
        <li><b>Importing games:</b> the username you type goes to Chess.com or Lichess.</li>
        <li><b>Video lessons:</b> the player comes from YouTube, which can see that you watch.</li>
        <li><b>Online language models:</b> if you set one up, what you type to the coach and facts about your moves go to the service you chose, together with your API key for it. If the model plays as a bot, it gets the moves of that game.</li>
        <li><b>Downloads:</b> the coach’s model comes from Hugging Face, and the endgame tables come from Lichess.</li>
        <li><b>Updates:</b> the app asks GitHub for the list of versions when you press “Check for updates”.</li>
      </ul>
      <p>Each of these services sees your IP address and has its own privacy policy. Under <b>Privacy</b> in the app’s settings you can read exactly what’s sent, and turn off the internet for ChessLab. If you add a chess engine of your own, that’s a separate program, and the switch doesn’t stop it from going online.</p>

      <h2>Children</h2>
      <p>Anyone can use the site, including children. We don’t ask for a name, an age or contact details{GAMES_API ? ', and a game we receive doesn’t say who played it' : ''}. If you think a child has given us personal information, for example in a GitHub issue, tell us and we’ll delete it where we can.</p>

      <h2>Why we’re allowed to use this data</h2>
      <p>Some laws, like the GDPR in Europe, ask for a legal reason to use personal data. Ours is called “legitimate interests”. We need your IP address for a moment to show you the site and protect it from attacks. {GAMES_API && 'We use finished games, and the address they come from, to rate the bots and to stop people from flooding the server. '}If you write to us, we use what you wrote to answer you.</p>

      <h2>Your rights</h2>
      <p>Depending on where you live, you may have the right to ask what we know about you, to get a copy, and to have it corrected or deleted. You may also have the right to object to how we use it, or to ask us to limit that. {GAMES_API && 'For your games, the checkbox under the board does this right away. '}You can ask wherever you live, and we won’t treat you differently for it.</p>
      <p>We usually can’t tell which data is yours, because we have no accounts{GAMES_API ? ' and the games have no names' : ' and keep no list of visitors'}. What’s in your browser or in the app is already under your control.</p>
      <p>You can also complain to the authority where you live. In the European Union, that’s your country’s <Out to="https://www.edpb.europa.eu/about-edpb/about-edpb/members_en">data protection authority</Out>. In California, it’s the <Out to="https://oag.ca.gov/contact/consumer-complaint-against-business-or-company">Attorney General</Out>.</p>

      <h2 id="contact">Contact</h2>
      <p>For questions and requests about privacy, <Out to={CONTACT.href}>{CONTACT.label}</Out>. {CONTACT.note}</p>

      <h2>Changes</h2>
      <p>When we change this policy, we’ll post the new version here with a new date. You can see <Out to={HISTORY}>every earlier version</Out> on GitHub.</p>
    </Prose>
  </>
)
