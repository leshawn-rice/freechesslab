import { Link } from 'react-router-dom'
import { BetaNote } from '../components/BetaNote'
import { DownloadCard } from '../components/DownloadCard'
import { PageHead } from '../components/PageHead'
import release from '../data/release.json'
import { LINKS } from '../site'
import styles from '../styles/pages/Download.module.scss'

const { windows, deb, appimage } = release.files
const released = new Date(`${release.date}T12:00:00Z`).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })

export const Download = () => (
  <>
    <PageHead title="Download ChessLab">The current version is {release.version}, released on {released}. Language models for the coach are optional and not included in the download.</PageHead>
    <div className={styles.beta}><BetaNote /></div>
    <div className={styles.cards}>
      <DownloadCard system="Windows" needs="Windows 10 or 11, 64-bit" file={windows} kind="the installer">
        <p>Run the installer. It isn’t signed, so Windows shows a warning. Click <b>More info</b>, then <b>Run anyway</b>.</p>
      </DownloadCard>
      <DownloadCard system="Ubuntu" needs="Ubuntu 24.04, 64-bit" file={deb} kind="the .deb">
        <p>Open a terminal in the folder with the file and run:</p>
        <code>sudo apt install ./{deb.name}</code>
      </DownloadCard>
      <DownloadCard system="Other Linux" needs="A recent 64-bit system with fuse3" file={appimage} kind="the AppImage">
        <p>This one runs without installing. Make it executable, then start it:</p>
        <code>chmod +x {appimage.name}</code>
        <p>If you’re on Ubuntu, use the .deb.</p>
      </DownloadCard>
    </div>
    <div className={styles.notes}>
      <section><h2>Updating</h2><p>Save a backup in Settings, then install the new version over the old one. Your games and settings stay.</p></section>
      <section><h2>Changes</h2><p>See the <a href={release.notes}>release notes for {release.version}</a>. Older versions are on the <a href={LINKS.releases}>releases page</a>.</p></section>
      <section><h2>Mac and phones</h2><p>There’s no app for these yet, but you can <Link to="/play">play the bots in your browser</Link>.</p></section>
    </div>
  </>
)
