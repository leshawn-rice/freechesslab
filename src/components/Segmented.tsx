import { useArrows } from '@chesslab/shared/board'
import { useRef } from 'react'
import styles from '../styles/components/Segmented.module.scss'

interface Props<T extends string> { label: string; value: T; options: Array<[value: T, name: string]>; onChange: (value: T) => void }

/** One choice out of a few, all of them visible. */
export function Segmented<T extends string>({ label, value, options, onChange }: Props<T>) {
  const box = useRef<HTMLDivElement>(null)
  const keys = useArrows(box)
  return (
    <div className={styles.field}>
      <span aria-hidden>{label}</span>
      <div ref={box} {...keys} className={styles.group} role="group" aria-label={label}>
        {options.map(([v, name]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}>{name}</button>)}
      </div>
    </div>
  )
}
