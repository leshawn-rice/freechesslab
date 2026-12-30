import { PIECE_ART, type PieceSet } from '@chesslab/shared/pieces'

/** One of the app's pieces, such as "wN". It fills the box it is in. */
export const Piece = ({ name, set = 'rounded' }: { name: string; set?: PieceSet }) => (
  <svg viewBox="-2 -4 104 104" width="100%" height="100%" aria-hidden dangerouslySetInnerHTML={{ __html: PIECE_ART[set][name] }} />
)
