import type { ReactNode } from 'react'
import { Button } from './Button'
import styles from '../styles/components/DownloadCard.module.scss'

export interface Download { system: string; needs: string; file: { name: string; url: string; bytes: number; sha256: string }; kind: string; children: ReactNode }

export const DownloadCard = ({ system, needs, file, kind, children }: Download) => (
  <article className={styles.card}>
    <h2>{system}</h2>
    <p className={styles.needs}>{needs}</p>
    <Button variant="primary" href={file.url}>Download {kind}</Button>
    <p className={styles.size}>{Math.round(file.bytes / 1e6)} MB, from GitHub</p>
    <div className={styles.steps}>{children}</div>
    <details><summary>Checksum (SHA-256)</summary><code>{file.sha256}</code></details>
  </article>
)
