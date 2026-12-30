import { useEffect, useRef, type ReactNode } from 'react'
import styles from '../styles/components/Drawer.module.scss'

/** Settings behind a line of text. Next to the board they open over the panel, so that nothing moves. On a phone they push down what is below. */
export function Drawer({ title, children }: { title: string; children: ReactNode }) {
  const box = useRef<HTMLDetailsElement>(null), inside = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const close = (e: Event) => {
      const details = box.current!
      if (!details.open || getComputedStyle(inside.current!).position !== 'absolute') return
      if (e instanceof KeyboardEvent ? e.key !== 'Escape' : details.contains(e.target as Node)) return
      if (details.contains(document.activeElement)) details.querySelector('summary')!.focus()
      details.open = false
    }
    addEventListener('pointerdown', close)
    addEventListener('keydown', close)
    return () => { removeEventListener('pointerdown', close); removeEventListener('keydown', close) }
  }, [])
  return (
    <details className={styles.drawer} ref={box} name="settings">
      <summary>{title}</summary>
      <div className={styles.inside} ref={inside}>{children}</div>
    </details>
  )
}
