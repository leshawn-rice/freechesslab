import { expect, test, type Page } from '@playwright/test'
import release from '../../src/data/release.json' with { type: 'json' }

const problems: string[] = []
test.beforeEach(async ({ page }) => {
  problems.length = 0
  // This is the site that goes online. No test may send a game to the real server.
  await page.route('https://api.freechesslab.com/**', async (route) => { problems.push('A test sent a game.'); await route.abort() })
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()) })
  page.on('pageerror', (e) => problems.push(e.message))
})
test.afterEach(() => expect(problems).toEqual([]))

const move = async (page: Page, from: string, to: string) => {
  await page.locator(`[data-square="${from}"]`).click()
  await page.locator(`[data-square="${to}"]`).click()
}
const moves = (page: Page) => page.getByTestId('moves').getByRole('button')

for (const path of ['/', '/play', '/play/pip', '/download', '/faq', '/privacy'])
  test(`${path} loads, has one heading and fits the screen`, async ({ page }) => {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    if (path.includes('pip')) await expect(page.locator('[data-square="e2"]')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    // The developer doesn't want to be named on the site. Links to GitHub have the account in their address, but no text shows it.
    await expect(page.locator('body')).not.toContainText(/leshawn/i)
    for (const name of ['Play', 'Download', 'FAQ']) await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name })).toBeVisible()
  })

test('a game can be played, left, taken back and resigned', async ({ page }) => {
  await page.goto('/play')
  await page.getByRole('link', { name: /^Hugo/ }).click()
  await expect(page).toHaveTitle(/Hugo/)
  await move(page, 'e2', 'e4')
  await expect(moves(page)).toHaveCount(2)
  await page.reload()
  await expect(moves(page)).toHaveCount(2)
  await page.getByRole('button', { name: 'Take back' }).click()
  await expect(moves(page)).toHaveCount(0)
  await move(page, 'd2', 'd4')
  await expect(moves(page)).toHaveCount(2)
  await page.getByRole('button', { name: 'Resign' }).click()
  await page.getByRole('button', { name: 'Yes, resign' }).click()
  await expect(page.getByRole('heading', { name: 'You lost' })).toBeVisible()
  await page.getByRole('button', { name: 'Play again' }).click()
  await expect(moves(page)).toHaveCount(0)
})

test('as Black, the bot moves first', async ({ page }) => {
  await page.goto('/play/tilda')
  await page.getByRole('button', { name: 'Black' }).click()
  await expect(moves(page)).toHaveCount(1)
  await expect(page.locator('[data-square]').first()).toHaveAttribute('data-square', 'h1')
})

test('a move can be typed', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones have no keyboard to type on.')
  await page.goto('/play/pip')
  await expect(page.locator('[data-square="e2"]')).toBeVisible()
  await page.keyboard.type('Nf3')
  await page.keyboard.press('Enter')
  await expect(moves(page)).toHaveCount(2)
  await expect(moves(page).first()).toHaveText('Nf3')
})

test('the board on the home page is a picture that leads to the bots', async ({ page }) => {
  const loaded: string[] = []
  page.on('request', (r) => loaded.push(r.url()))
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  await expect(page.locator('[data-square]')).toHaveCount(0)
  await expect(page.getByLabel('Send my finished games')).toHaveCount(0)
  // Neither the real board nor the bots are needed here.
  expect(loaded.filter((url) => /Board|worker|sound/i.test(url))).toEqual([])
  await page.getByRole('link', { name: /The board shows a position/ }).click()
  await expect(page).toHaveURL('/play')
  await page.goBack()
  await page.getByRole('link', { name: 'Try the bots in your browser', exact: true }).click()
  await expect(page).toHaveURL('/play')
})

test('the right button marks squares red and draws arrows', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones have no right button.')
  await page.goto('/play/pip')
  const at = (name: string) => page.locator(`[data-square="${name}"]`), arrows = page.getByTestId('board').locator('svg marker')
  await expect(at('e2')).toBeVisible()
  const red = () => page.locator('[data-square]').evaluateAll((all) => all.filter((s) => [s, ...s.querySelectorAll('*')].some((e) => getComputedStyle(e).backgroundColor.startsWith('rgba(226, 74, 58'))).map((s) => (s as HTMLElement).dataset.square).sort())
  for (const s of ['d5', 'e8', 'f3']) await at(s).click({ button: 'right' })
  await expect.poll(red).toEqual(['d5', 'e8', 'f3'])
  await at('e8').click({ button: 'right' })
  await expect.poll(red).toEqual(['d5', 'f3'])
  await at('a5').click()
  await expect.poll(red).toEqual([])
  await at('d5').click({ button: 'right' })
  await at('g1').hover()
  await page.mouse.down({ button: 'right' })
  await at('f3').hover()
  await page.mouse.up({ button: 'right' })
  await expect(arrows).toHaveCount(1)
  await expect.poll(red).toEqual(['d5'])
  // The next right-click after an arrow counts too.
  await at('c6').click({ button: 'right' })
  await expect.poll(red).toEqual(['c6', 'd5'])
  // A move that is typed clears both without a click.
  await page.keyboard.type('Nf3')
  await page.keyboard.press('Enter')
  await expect(moves(page)).toHaveCount(2)
  await expect.poll(red).toEqual([])
  await expect(arrows).toHaveCount(0)
})

test('damaged saved data does not stop the site', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('chesslab.games', '{"milo":{"color":"w","moves":["e2e5"]},"pip":7}')
    localStorage.setItem('chesslab.settings', '{"pieces":"none","board":5}')
    localStorage.setItem('chesslab.theme', '"pink"')
  })
  for (const path of ['/', '/play/pip']) {
    await page.goto(path)
    if (path !== '/') await expect(page.locator('[data-square="e2"]')).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('data-theme', /^(light|dark)$/)
  }
})

test('every page comes with the security headers', async ({ request }) => {
  const headers = (await request.get('/play')).headers()
  expect(headers['content-security-policy']).toContain("default-src 'self'")
  expect(headers['strict-transport-security']).toBe('max-age=31536000')
})

test('the site says that it sends games, and may only send them to our server', async ({ page }) => {
  const headers = (await page.goto('/play/pip'))!.headers()
  expect(headers['content-security-policy']).toContain("connect-src 'self' https://api.freechesslab.com;")
  await expect(page.getByLabel('Send my finished games')).toBeChecked()
  await page.goto('/privacy')
  await expect(page.locator('main')).toContainText('Games you finish')
  await expect(page.locator('main')).toContainText('Sharing games: this is off unless you turn it on in the app.')
  await expect(page.locator('main')).toContainText('In effect since December 31, 2026.')
  await expect(page.locator('main').getByRole('link', { name: 'open an issue on GitHub' })).toBeVisible()
})

test('what search engines are told about a page is also on the page', async ({ page }) => {
  const told = async (path: string) => {
    await page.goto(path)
    const text = await page.locator('script[type="application/ld+json"]').textContent({ timeout: 2000 }).catch(() => null)
    expect(text ?? '').not.toMatch(/leshawn|aggregateRating|review/i)
    return (text ? JSON.parse(text)['@graph'] : []) as Array<Record<string, any>>
  }
  for (const path of ['/', '/download']) {
    const things = await told(path), app = things.find((t) => t['@type'] === 'SoftwareApplication')!, body = page.locator('body')
    expect(things).toHaveLength(path === '/' ? 2 : 1)
    expect(app).toMatchObject({ name: 'ChessLab', offers: { price: 0 }, downloadUrl: 'https://freechesslab.com/download' })
    await expect(body).toContainText(new RegExp(`version (is )?${app.softwareVersion.replaceAll('.', '\\.')}`, 'i'))
    for (const system of [/Windows 10/, /11/, /Linux/]) { expect(app.operatingSystem).toMatch(system); await expect(body).toContainText(system) }
    await expect(body).toContainText('free software, licensed under the GNU AGPL')
    expect(app.license).toContain('agpl')
  }
  const trail = (await told('/play/milo'))[0].itemListElement
  expect(trail.map((t: { name: string }) => t.name)).toEqual(['Bots', 'Milo'])
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Milo')
  await expect(page.getByRole('link', { name: 'All bots' })).toHaveAttribute('href', new URL(trail[0].item).pathname)
  expect(await told('/faq')).toEqual([])
})

test('all settings can be reached before, during and after a game', async ({ page, isMobile }) => {
  await page.goto('/play/pip')
  await page.locator('[data-square="e2"]').waitFor()
  const board = page.locator('[data-square="a8"]'), title = page.getByText('Pieces, board and sound')
  const place = () => board.evaluate((e) => { const { x, y, width } = e.getBoundingClientRect(); return [x, y + scrollY, width].map(Math.round) })
  /** On a computer everything is in view at once. A phone has to scroll, and Playwright does that before it clicks. */
  const check = async () => {
    const before = await place()
    await title.click()
    const buttons = page.locator('details[open] button')
    expect(await buttons.count()).toBeGreaterThan(12)
    if (!isMobile) for (const b of [...await buttons.all(), page.getByRole('button', { name: 'Green', exact: true })]) {
      await expect(b).toBeInViewport({ ratio: 1 })
      await b.click({ trial: true })
    }
    for (const name of ['Off', 'On']) {
      await page.getByRole('button', { name, exact: true }).click()
      await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', 'true')
    }
    expect(await place()).toEqual(before)
    await title.click()
    await expect(buttons).toHaveCount(0)
  }
  const sizes = isMobile ? [page.viewportSize()!] : [700, 800, 900, 1080].map((height) => ({ width: 1280, height }))
  const all = async () => { for (const size of sizes) { await page.setViewportSize(size); await check() } }

  await all()
  await move(page, 'e2', 'e4')
  await expect(moves(page)).toHaveCount(2)
  await all()
  await page.getByRole('button', { name: 'Resign' }).click()
  await page.getByRole('button', { name: 'Yes, resign' }).click()
  await expect(page.getByRole('heading', { name: 'You lost' })).toBeVisible()
  await all()

  if (isMobile) return
  await title.click()
  await page.keyboard.press('Escape')
  await expect(page.locator('details[open]')).toHaveCount(0)
  await title.click()
  await board.click()
  await expect(page.locator('details[open]')).toHaveCount(0)
})

test('the site says that the app is in beta where people download it', async ({ page }) => {
  for (const path of ['/', '/download']) {
    await page.goto(path)
    const note = page.getByText('ChessLab is in beta.')
    // Version 1 is not a beta any more, and the note is gone then.
    if (release.version.startsWith('0.')) await expect(note).toBeInViewport({ ratio: 1 })
    else await expect(note).toHaveCount(0)
  }
})

test('nobody has to scroll to learn that the site only has the bots', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Only the bots.')).toBeInViewport({ ratio: 1 })
  for (const path of ['/play', '/play/pip']) {
    await page.goto(path)
    await expect(page.getByText('This site only has the bots.')).toBeVisible()
  }
  await page.goto('/play')
  await expect(page.getByText('This site only has the bots.')).toBeInViewport({ ratio: 1 })
})
