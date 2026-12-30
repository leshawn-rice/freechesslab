// What a page tells search engines about itself, as JSON-LD from schema.org. Only the build uses this. Everything in it has to be visible on the page.
// Google shows an app with a rating only when there are real reviews. ChessLab has none, so there is no rating here.
import { HOUSE_BOTS } from '@chesslab/shared/bots'
import release from './data/release.json'
import { PAGES } from './routes'
import { SITE } from './site'

const home = PAGES.find((p) => p.path === '/')!
const APP = {
  '@type': 'SoftwareApplication',
  '@id': `${SITE}/#app`,
  name: 'ChessLab',
  url: `${SITE}/`,
  applicationCategory: 'GameApplication',
  operatingSystem: 'Windows 10, Windows 11, Linux',
  softwareVersion: release.version,
  downloadUrl: `${SITE}/download`,
  license: 'https://www.gnu.org/licenses/agpl-3.0.html',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' }
}
/** Google takes the site's name from this, and only looks for it on the home page. */
const WEBSITE = { '@type': 'WebSite', '@id': `${SITE}/#site`, name: 'ChessLab', url: `${SITE}/` }

function thingsOn(path: string): object[] {
  if (path === '/') return [WEBSITE, { ...APP, description: home.description }]
  if (path === '/download') return [APP]
  const bot = HOUSE_BOTS.find((b) => path === `/play/${b.id}`)
  if (!bot) return []
  const trail = [{ name: 'Bots', item: `${SITE}/play` }, { name: bot.name, item: SITE + path }]
  return [{ '@type': 'BreadcrumbList', itemListElement: trail.map((step, i) => ({ '@type': 'ListItem', position: i + 1, ...step })) }]
}

/** The text for the page's JSON-LD, or null when there is nothing to say. */
export function structuredData(path: string): string | null {
  const things = thingsOn(path)
  // A "<" could end the script element early.
  return things.length ? JSON.stringify({ '@context': 'https://schema.org', '@graph': things }).replaceAll('<', '\\u003c') : null
}
