import type { ReactNode } from 'react'
import styles from '../styles/components/Section.module.scss'

interface Props { title: string; intro?: ReactNode; tone?: 'plain' | 'raised' | 'field'; children: ReactNode }

/** A band across the page with a heading. "field" is the green of the app's icon and is always dark. */
export const Section = ({ title, intro, tone = 'plain', children }: Props) => (
  <section className={`${styles.section} ${styles[tone]}`} data-theme={tone === 'field' ? 'dark' : undefined}>
    <div className={styles.inner}>
      <div className={styles.head}><h2>{title}</h2>{intro && <p>{intro}</p>}</div>
      {children}
    </div>
  </section>
)
