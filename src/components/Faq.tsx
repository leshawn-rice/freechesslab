import type { ReactNode } from 'react'
import styles from '../styles/components/Faq.module.scss'

export interface Question { q: string; a: ReactNode }

/** Questions that open one at a time or together. They work without JavaScript, and the browser's search finds what is inside. */
export const Faq = ({ questions }: { questions: Question[] }) => (
  <div className={styles.list}>
    {questions.map(({ q, a }) => <details key={q}><summary><h3>{q}</h3></summary><div>{a}</div></details>)}
  </div>
)
