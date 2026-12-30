import type { ReactNode } from 'react'
import styles from '../styles/components/Screenshot.module.scss'

/** A picture of the app beside a few words about what it shows. */
export const Screenshot = ({ src, alt, title, children }: { src: string; alt: string; title: string; children: ReactNode }) => (
  <figure className={styles.shot}>
    <img src={src} alt={alt} width={1360} height={880} loading="lazy" />
    <figcaption><h3>{title}</h3><p>{children}</p></figcaption>
  </figure>
)
