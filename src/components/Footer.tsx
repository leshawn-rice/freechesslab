import { Link } from 'react-router-dom'
import { APP_SOURCE, LINKS, NAV, SITE_SOURCE } from '../site'
import styles from '../styles/components/Footer.module.scss'
import { Logo } from './Logo'

const OUTSIDE = [
  { href: APP_SOURCE, label: 'Source of the app' },
  { href: SITE_SOURCE, label: 'Source of this site' },
  { href: LINKS.issues, label: 'Report a problem' }
]

export const Footer = () => (
  <footer className={styles.footer}>
    <div className={styles.inner}>
      <div className={styles.about}>
        <Logo />
        <p>Free and open-source software under the <a href={LINKS.license}>GNU AGPL</a>, version 3 or later.</p>
      </div>
      <nav aria-label="Footer">
        <ul>{[...NAV, { to: '/privacy', label: 'Privacy' }].map(({ to, label }) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
        <ul>{OUTSIDE.map(({ href, label }) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
      </nav>
    </div>
  </footer>
)
