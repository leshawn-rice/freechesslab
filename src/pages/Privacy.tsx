import { PageHead } from '../components/PageHead'
import { Prose } from '../components/Prose'
import { SITE_SOURCE } from '../site'

export const Privacy = () => (
  <>
    <PageHead title="Privacy">This site doesn’t use cookies or analytics, and it has no ads or accounts.</PageHead>
    <Prose>
      <h2>What’s saved in your browser</h2>
      <p>The site saves your games against the bots, your board settings, and whether you picked light or dark mode. The bots run in your browser, so your moves aren’t sent anywhere. You can delete all of this by clearing the site’s data in your browser settings.</p>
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
