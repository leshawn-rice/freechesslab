import { BUILT_IN_BOTS, type Bot } from '../shared/bots'

export type HouseBot = Extract<Bot, { kind: 'house' }> & { rating: number }
/** The characters, from the weakest to the strongest. */
export const HOUSE_BOTS: HouseBot[] = BUILT_IN_BOTS.filter((b): b is HouseBot => b.kind === 'house').sort((a, b) => a.rating - b.rating)

/** The piece and the color of each portrait. The app has these in ui.tsx, which cannot be used without the rest of the app. */
export const PORTRAITS: Record<string, { piece: string; hue: string }> = {
  pip: { piece: 'wP', hue: 'green' }, greta: { piece: 'wN', hue: 'orange' }, tilda: { piece: 'bQ', hue: 'pink' }, milo: { piece: 'wB', hue: 'blue' },
  rosa: { piece: 'bP', hue: 'red' }, hugo: { piece: 'bN', hue: 'green' }, felix: { piece: 'wP', hue: 'blue' }, nadia: { piece: 'wR', hue: 'pink' },
  iris: { piece: 'bK', hue: 'orange' }, dana: { piece: 'wR', hue: 'green' }, otto: { piece: 'wQ', hue: 'gold' }, vera: { piece: 'bR', hue: 'blue' }, soren: { piece: 'bB', hue: 'gold' }
}
