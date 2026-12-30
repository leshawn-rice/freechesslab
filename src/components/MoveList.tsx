import { useEffect, useRef } from 'react'
import styles from '../styles/components/MoveList.module.scss'

interface Props { moves: string[]; ply: number; onPly: (ply: number) => void }

/** The moves in pairs. Choosing one shows the position after it. */
export function MoveList({ moves, ply, onPly }: Props) {
  const box = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const list = box.current, on = list?.querySelector<HTMLElement>('[aria-current="true"]')
    if (list) list.scrollTop = on ? on.offsetTop - list.clientHeight / 2 : 0
  }, [ply, moves.length])
  const button = (i: number) => i < moves.length && <button type="button" aria-current={ply === i + 1} onClick={() => onPly(i + 1)}>{moves[i]}</button>
  return (
    <ol className={styles.moves} ref={box} aria-label="Moves" data-testid="moves">
      {moves.filter((_, i) => i % 2 === 0).map((_, n) => <li key={n}><span>{n + 1}.</span>{button(2 * n)}{button(2 * n + 1)}</li>)}
    </ol>
  )
}
