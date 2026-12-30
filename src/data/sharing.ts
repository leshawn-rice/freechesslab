/**
 * The address that finished games go to. Set VITE_GAMES_API while building to turn sending on. Without it the site sends nothing,
 * and its texts say so.
 */
export const GAMES_API: string | undefined = import.meta.env.VITE_GAMES_API || undefined

/** The day that sending started, like 2027-01-31. The privacy policy shows it. */
export const GAMES_SINCE: string = import.meta.env.VITE_GAMES_SINCE ?? ''
if (GAMES_API && !/^\d{4}-\d\d-\d\d$/.test(GAMES_SINCE)) throw new Error('Set VITE_GAMES_SINCE to the day the site starts to send games.')
