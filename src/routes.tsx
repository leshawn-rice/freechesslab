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
  { path: '/', title: 'ChessLab: free chess lessons, bots and a coach', description: 'ChessLab is a free, open-source app for Windows and Linux that teaches chess with lessons, bots and a coach. Play thirteen of its bots in the browser.', element: <Home /> },
  { path: '/play', title: 'Play chess against a bot | ChessLab', description: 'Thirteen chess bots rated from about 100 to 2150, each with its own style. Free, in the browser, without an account.', element: <Play /> },
  // The key gives each bot a page of its own, so nothing of the last game is left over.
  ...HOUSE_BOTS.map((bot) => ({ path: `/play/${bot.id}`, title: `Play ${bot.name}, rated ${bot.rating} | ChessLab`, description: bot.blurb, element: <GamePage key={bot.id} bot={bot} /> })),
  { path: '/download', title: 'Download ChessLab for Windows and Linux', description: 'Download the free ChessLab app for Windows 10 and 11, Ubuntu and other Linux systems.', element: <Download /> },
  { path: '/faq', title: 'Questions and answers | ChessLab', description: 'Is ChessLab free, what does it run on, how strong are the bots, and what happens to your games.', element: <FaqPage /> },
  { path: '/privacy', title: 'Privacy | ChessLab', description: 'What this site and the ChessLab app keep, and what they send.', element: <Privacy /> }
]
export const NOT_FOUND: Page = { path: '*', title: 'Page not found | ChessLab', description: '', element: <NotFound /> }
