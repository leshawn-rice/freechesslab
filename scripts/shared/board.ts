export { useBoardKeys, useNoPieceStops } from '../renderer/src/components/useBoardKeys'
export { useArrows } from '../renderer/src/components/useArrows'

/** The board's colors. The app has these in Board.tsx, which needs the app's settings. */
export const BOARD_COLORS = {
  green: { name: 'Green', light: '#ecedd4', dark: '#74965a' },
  wood: { name: 'Wood', light: '#edd9b7', dark: '#b28560' },
  blue: { name: 'Blue', light: '#e4eaf0', dark: '#7394b4' },
  slate: { name: 'Slate', light: '#d3d7da', dark: '#79858d' },
  walnut: { name: 'Walnut', light: '#e3c69d', dark: '#9c6b45' },
  purple: { name: 'Purple', light: '#ece6f3', dark: '#8f7bb8' }
}
export type BoardColor = keyof typeof BOARD_COLORS
