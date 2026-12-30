import type { ReactNode } from 'react'
import styles from '../styles/components/Prose.module.scss'

/** The width and spacing of a page that is mostly text. */
export const Prose = ({ children }: { children: ReactNode }) => <div className={styles.prose}>{children}</div>
