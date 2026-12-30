import { expect, test, type Page } from '@playwright/test'

const problems: string[] = []
test.beforeEach(({ page }) => {
  problems.length = 0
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
    if (path === '/' || path.includes('pip')) await expect(page.locator('[data-square="e2"]')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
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

test('the board on the start page plays', async ({ page }) => {
  await page.goto('/')
  await move(page, 'e2', 'e4')
  await expect.poll(() => page.getByTestId('board').getAttribute('data-fen')).toContain(' w ')
  await page.getByRole('link', { name: /Continue this game/ }).click()
  await expect(moves(page)).toHaveCount(2)
})

test('damaged saved data does not stop the site', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('chesslab.games', '{"milo":{"color":"w","moves":["e2e5"]},"pip":7}')
    localStorage.setItem('chesslab.settings', '{"pieces":"none","board":5}')
    localStorage.setItem('chesslab.theme', '"pink"')
  })
  for (const path of ['/', '/play/pip']) {
    await page.goto(path)
    await expect(page.locator('[data-square="e2"]')).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('data-theme', /^(light|dark)$/)
  }
})

test('every page comes with the security headers', async ({ request }) => {
  const headers = (await request.get('/play')).headers()
  expect(headers['content-security-policy']).toContain("default-src 'self'")
  expect(headers['strict-transport-security']).toBe('max-age=31536000')
})

test('without the API nothing is sent, and the site says so', async ({ page }) => {
  await page.goto('/play/pip')
  await expect(page.locator('[data-square="e2"]')).toBeVisible()
  await expect(page.getByText(/Finished games are sent|Your rating/)).toHaveCount(0)
  await page.goto('/privacy')
  await expect(page.locator('main')).toContainText('your moves aren’t sent anywhere')
  await expect(page.locator('main')).not.toContainText('Games you finish')
})
