import release from '../data/release.json'
import { Note } from './Note'

/** Shown where people decide to download. It goes away by itself with version 1.0.0. */
export const BetaNote = () => release.version.startsWith('0.') && (
  <Note lead="ChessLab is in beta.">Some things will still change before version 1. Save a backup before you install an update.</Note>
)
