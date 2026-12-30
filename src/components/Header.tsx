import { Moon, Sun } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { NAV } from '../site'
import { toggleTheme } from '../theme'
import styles from '../styles/components/Header.module.scss'
import { Logo } from './Logo'

export const Header = () => (
  <header className={styles.header}>
    <div className={styles.inner}>
      <Logo short />
      <nav className={styles.nav} aria-label="Main">
        {NAV.map(({ to, label }) => <NavLink key={to} to={to}>{label}</NavLink>)}
      </nav>
      {/* Which icon shows is up to the stylesheet, because the theme is not known when the page is built. */}
      <button className={styles.theme} type="button" onClick={toggleTheme} aria-label="Switch between light and dark">
        <Sun size={20} aria-hidden /><Moon size={20} aria-hidden />
      </button>
    </div>
  </header>
)
