import { Link } from 'react-router-dom'
import { DownloadCard } from '../components/DownloadCard'
import { PageHead } from '../components/PageHead'
import release from '../data/release.json'
import { LINKS } from '../site'
import styles from '../styles/pages/Download.module.scss'

const { windows, deb, appimage } = release.files
const released = new Date(`${release.date}T12:00:00Z`).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' })

export const Download = () => (
  <>
    <PageHead title="Download ChessLab">Version {release.version}, released on {released}. Everything is included except language models for the coach, which are optional.</PageHead>
    <div className={styles.cards}>
      <DownloadCard system="Windows" needs="Windows 10 or 11, 64-bit" file={windows} kind="the installer">
        <p>Run the file. The installer is not signed, so Windows shows a warning. Choose <b>More info</b>, then <b>Run anyway</b>.</p>
      </DownloadCard>
      <DownloadCard system="Ubuntu" needs="Ubuntu 24.04, 64-bit" file={deb} kind="the .deb">
        <p>Install it from the folder you saved it in:</p>
        <code>sudo apt install ./{deb.name}</code>
      </DownloadCard>
      <DownloadCard system="Other Linux" needs="A recent 64-bit system with fuse3" file={appimage} kind="the AppImage">
        <p>Make the file executable and start it. Nothing is installed.</p>
        <code>chmod +x {appimage.name}</code>
        <p>Nobody has tried it on a real desktop yet. On Ubuntu, use the .deb.</p>
      </DownloadCard>
    </div>
    <div className={styles.notes}>
      <section><h2>Updating</h2><p>Save a backup in Settings, then install the new version over the old one. Your games and settings stay.</p></section>
      <section><h2>What is new</h2><p>The <a href={release.notes}>release notes</a> list what changed in {release.version}. Older versions are on <a href={LINKS.releases}>GitHub</a>.</p></section>
      <section><h2>On a Mac or a phone</h2><p>There is no app for those. You can <Link to="/play">play the bots here</Link> in the browser.</p></section>
    </div>
  </>
)
