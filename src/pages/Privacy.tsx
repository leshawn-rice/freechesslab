import { PageHead } from '../components/PageHead'
import { Prose } from '../components/Prose'
import { SITE_SOURCE } from '../site'

export const Privacy = () => (
  <>
    <PageHead title="Privacy">This site has no accounts, no ads, no cookies and no analytics.</PageHead>
    <Prose>
      <h2>What stays in your browser</h2>
      <p>Your games against the bots, the pieces and board you chose, and light or dark mode if you switched it. The bots run in your browser too, so your moves are not sent anywhere. To delete all of it, clear this site’s data in your browser.</p>
      <h2>What a visit sends</h2>
      <p>As with any website, the company that hosts it receives your IP address and the pages you ask for. This site is hosted by Microsoft Azure. Pictures, fonts and code all come from this site, so no other company hears about your visit.</p>
      <h2>Downloads</h2>
      <p>The installers are on GitHub. When you download one, GitHub’s own privacy statement applies.</p>
      <h2>The app</h2>
      <p>ChessLab keeps your games, progress and settings in a file on your computer. It uses the internet only for things you ask for, such as videos, importing games or an online language model. <b>Privacy</b> in the app’s settings lists what is sent, and has a switch to turn the internet off.</p>
      <h2>Check it yourself</h2>
      <p>The <a href={SITE_SOURCE}>source of this site</a> is public.</p>
    </Prose>
  </>
)
