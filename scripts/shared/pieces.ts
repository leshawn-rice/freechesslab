import art from '../renderer/src/components/pieces.json'

export type PieceSet = 'rounded' | 'classic' | 'wood' | 'simple'
/** The markup inside each piece's SVG, which has the viewBox "-2 -4 104 104". */
export const PIECE_SETS: Record<PieceSet, string> = { rounded: 'Rounded', classic: 'Classic', wood: 'Wood', simple: 'Simple' }
export const PIECE_ART: Record<PieceSet, Record<string, string>> = art
