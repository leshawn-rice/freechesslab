import type { ReactNode } from 'react'
import styles from './PageHead.module.scss'

export const PageHead = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className={styles.head}><h1>{title}</h1>{children && <p>{children}</p>}</div>
)
