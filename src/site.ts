export const SITE = 'https://freechesslab.com'
export const APP_SOURCE = 'https://github.com/leshawn-rice/chesslab'
export const SITE_SOURCE = 'https://github.com/leshawn-rice/freechesslab'

export const LINKS = {
  issues: `${APP_SOURCE}/issues`,
  releases: `${APP_SOURCE}/releases`,
  license: `${APP_SOURCE}/blob/main/LICENSE`,
  benchmark: `${APP_SOURCE}/blob/main/docs/bot-benchmark.md`,
  security: `${APP_SOURCE}/security/advisories/new`,
  verify: `${APP_SOURCE}/blob/main/SECURITY.md`
}

/** Where people ask about their privacy. The privacy page takes the link and the warning from here. */
export const CONTACT = {
  href: `${SITE_SOURCE}/issues/new`,
  label: 'open an issue on GitHub',
  note: 'You need a GitHub account for that, and everyone can read what you write there, so please leave out anything private.'
}

export const NAV = [
  { to: '/play', label: 'Play' },
  { to: '/download', label: 'Download' },
  { to: '/faq', label: 'FAQ' }
]
