import { HOUSE_BOTS } from '@chesslab/shared/bots'
import type { ReactNode } from 'react'
import { Download } from './pages/Download'
import { FaqPage } from './pages/FaqPage'
import { GamePage } from './pages/GamePage'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { Play } from './pages/Play'
import { Privacy } from './pages/Privacy'

export interface Page { path: string; title: string; description: string; element: ReactNode }

/** Every page. The router, the page titles, the build and the sitemap all read this list. */
export const PAGES: Page[] = [
  { path: '/', title: 'ChessLab: learn chess for free', description: `ChessLab is a free, open-source desktop app with chess lessons, puzzles and bots to play against. You can also play ${HOUSE_BOTS.length} of the bots in your browser.`, element: <Home /> },
  { path: '/play', title: 'Play chess against bots | ChessLab', description: `Play chess in your browser against ${HOUSE_BOTS.length} bots, rated from about ${HOUSE_BOTS[0].rating} to ${HOUSE_BOTS.at(-1)!.rating}. You don’t need an account.`, element: <Play /> },
  // The key gives each bot a page of its own, so nothing of the last game is left over.
  ...HOUSE_BOTS.map((bot) => ({ path: `/play/${bot.id}`, title: `Play ${bot.name}, rated ${bot.rating} | ChessLab`, description: bot.blurb, element: <GamePage key={bot.id} bot={bot} /> })),
  { path: '/download', title: 'Download ChessLab for Windows and Linux', description: 'Download ChessLab for Windows 10 and 11, Ubuntu or other Linux distributions.', element: <Download /> },
  { path: '/faq', title: 'FAQ | ChessLab', description: 'Answers about the price, supported systems, bot ratings, updates and where your games are saved.', element: <FaqPage /> },
  { path: '/privacy', title: 'Privacy Policy | ChessLab', description: 'What freechesslab.com and the ChessLab app save, what they send over the internet, and how to ask about it.', element: <Privacy /> }
]
export const NOT_FOUND: Page = { path: '*', title: 'Page not found | ChessLab', description: '', element: <NotFound /> }
