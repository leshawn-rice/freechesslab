import type { ReactNode } from 'react'
import styles from '../styles/components/Note.module.scss'

/** Something to know before you go on. The first words stand out. */
export const Note = ({ lead, children }: { lead: string; children: ReactNode }) => <p className={styles.note}><b>{lead}</b> {children}</p>
