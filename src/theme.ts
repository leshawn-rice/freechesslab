import { createStore } from './store'

type Theme = 'light' | 'dark'
/** Empty until someone presses the button. Until then the page follows the system. public/theme.js reads the same key. */
const store = createStore<Theme | null>('theme', null, (saved) => (saved === 'light' || saved === 'dark' ? saved : null))

export function toggleTheme(): void {
  const root = document.documentElement
  const next: Theme = root.dataset.theme === 'light' ? 'dark' : 'light'
  root.dataset.theme = next
  store.set(() => next)
}
