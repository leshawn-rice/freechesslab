/**
 * The address that finished games go to. Set VITE_GAMES_API while building to turn sending on. Without it the site sends nothing,
 * and its texts say so.
 */
export const GAMES_API: string | undefined = import.meta.env.VITE_GAMES_API || undefined
