import { boardColors, useBoardKeys, useNoPieceStops, useRedSquares } from '@chesslab/shared/board'
import { PIECE_ART } from '@chesslab/shared/pieces'
import { Chess, type Square } from 'chess.js'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Chessboard, type PieceRenderObject } from 'react-chessboard'
import type { Side } from '../game/game'
import { useSettings } from '../settings'
import styles from '../styles/components/Board.module.scss'
import { Piece } from './Piece'

export interface BoardProps {
  fen: string
  view: Side
  /** The side that may move now, or null for a board to look at. */
  movable: Side | null
  lastMove?: string
  onMove: (uci: string) => void
}

const PROMOTIONS = { q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight' }
const YELLOW = 'rgba(247, 209, 60, 0.55)'
const DOT = 'radial-gradient(circle, rgba(20, 30, 20, 0.28) 22%, transparent 24%)'
const RING = 'radial-gradient(circle, transparent 56%, rgba(20, 30, 20, 0.28) 58%)'
const CHECK = 'radial-gradient(circle, rgba(214, 60, 40, 0.95) 20%, rgba(214, 60, 40, 0) 75%)'

/** A board to play on: drag a piece, click it and then its square, use the arrow keys, or type a move. */
export default function Board({ fen, view, movable, lastMove, onMove }: BoardProps) {
  const settings = useSettings()
  const colors = boardColors(settings.board)
  const pieces = useMemo<PieceRenderObject>(() => Object.fromEntries(Object.keys(PIECE_ART[settings.pieces]).map((name) => [name, () => <Piece name={name} set={settings.pieces} />])), [settings.pieces])
  const chess = useMemo(() => new Chess(fen), [fen])
  const [selected, setSelected] = useState<string | null>(null)
  const [promotion, setPromotion] = useState<{ from: string; to: string } | null>(null)
  useEffect(() => { setSelected(null); setPromotion(null) }, [fen, movable])

  const movesFrom = (square: string) => chess.moves({ square: square as Square, verbose: true })
  const targets = selected && movable ? movesFrom(selected) : []

  /** Plays a move if it is legal. A promotion asks for the piece first. */
  const attempt = (from: string, to: string): boolean => {
    const options = movesFrom(from).filter((m) => m.to === to)
    if (!options.length) return false
    setSelected(null)
    if (options.length > 1) setPromotion({ from, to })
    else onMove(options[0].lan)
    return options.length === 1
  }
  const click = (square: string) => {
    if (!movable) return
    if (selected && targets.some((m) => m.to === square)) return void attempt(selected, square)
    setSelected(chess.get(square as Square)?.color === movable && square !== selected ? square : null)
  }

  const { red, style: redStyle, handlers: marking } = useRedSquares(fen)
  /** Where the right button went down. On Linux and Mac the board reports a right-click at that moment, even if it becomes an arrow, so this waits until the button is up. */
  const pressed = useRef<string | null>(null)
  const wrap = useRef<HTMLDivElement>(null)
  useNoPieceStops(wrap)
  const orientation = view === 'w' ? 'white' : 'black'
  const keys = useBoardKeys({
    fen, orientation, active: !!movable, lastMove, selected, targets: targets.map((m) => m.to), click, clear: () => setSelected(null),
    play: (from, to, piece) => { if (piece) onMove(from + to + piece); else attempt(from, to) }
  })

  const squares: Record<string, CSSProperties> = {}
  const paint = (square: string, style: CSSProperties) => { squares[square] = { ...squares[square], ...style } }
  if (lastMove) for (const s of [lastMove.slice(0, 2), lastMove.slice(2, 4)]) paint(s, { backgroundColor: YELLOW })
  if (selected) paint(selected, { backgroundColor: YELLOW })
  for (const s of red) paint(s, redStyle)
  if (chess.isCheck()) paint(chess.findPiece({ type: 'k', color: chess.turn() })[0], { backgroundImage: CHECK })
  for (const m of targets) paint(m.to, { backgroundImage: m.captured ? RING : DOT })

  return (
    <div className={styles.board} data-testid="board" data-fen={fen} ref={wrap} {...keys.wrap}>
      <div className="pieces" aria-hidden>
        <Chessboard options={{
          id: 'board',
          position: fen,
          pieces,
          boardOrientation: orientation,
          allowDragging: !!movable,
          animationDurationInMs: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180,
          lightSquareStyle: { backgroundColor: colors.light },
          darkSquareStyle: { backgroundColor: colors.dark },
          lightSquareNotationStyle: { color: colors.dark, fontWeight: 700 },
          darkSquareNotationStyle: { color: colors.light, fontWeight: 700 },
          squareStyles: squares,
          canDragPiece: ({ piece }) => piece.pieceType[0] === movable,
          onPieceDrop: ({ sourceSquare, targetSquare }) => !!targetSquare && !!movable && attempt(sourceSquare, targetSquare),
          onSquareClick: ({ square }) => click(square),
          onSquareMouseDown: (at, e) => { if (e.button === 2) pressed.current = at.square; marking.onSquareMouseDown(at, e) },
          onSquareMouseUp: (at, e) => { if (e.button === 2 && pressed.current === at.square) marking.onSquareRightClick(at) }
        }} />
      </div>
      {keys.extras}
      {promotion && (
        <div className={styles.promotion} onClick={() => setPromotion(null)}>
          <div role="dialog" aria-label="Promote to" onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); setPromotion(null); wrap.current?.focus({ preventScroll: true }) } }}>
            {Object.entries(PROMOTIONS).map(([p, name]) => (
              <button key={p} type="button" autoFocus={p === 'q'} aria-label={name} onClick={() => onMove(promotion.from + promotion.to + p)}>
                <Piece name={chess.turn() + p.toUpperCase()} set={settings.pieces} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
