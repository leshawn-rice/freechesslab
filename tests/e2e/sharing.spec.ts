import { expect, test, type Page } from '@playwright/test'

const API = 'http://localhost:7071/v1/games'
const MOVES = 'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3 f8c5 e1g1 d7d6 c2c3 c8g4 h2h3 g4h5 g2g4 h5g6 b2b4 c5b6 a2a4 a7a5'.split(' ')

/** Opens a game that is already 20 moves long, and notes what the site sends. The real API doesn't have to run. */
async function open(page: Page, { game = {}, answers = [202], retryAfter }: { game?: object; /** The last one stays. */ answers?: number[]; retryAfter?: string } = {}) {
  const sent: unknown[] = [], problems: string[] = []
  page.on('pageerror', (e) => problems.push(e.message))
  page.on('console', (m) => { if (/Content Security Policy/.test(m.text())) problems.push(m.text()) })
  await page.route(API, async (route) => {
    const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type', ...(retryAfter && { 'Retry-After': retryAfter, 'Access-Control-Expose-Headers': 'Retry-After' }) }
    if (route.request().method() === 'POST') sent.push(route.request().postDataJSON())
    await route.fulfill({ status: answers[Math.min(Math.max(sent.length, 1), answers.length) - 1], headers })
  })
  await page.addInitScript((saved) => { localStorage.getItem('chesslab.games') ?? localStorage.setItem('chesslab.games', saved) }, JSON.stringify({ pip: { color: 'w', moves: MOVES, ...game } }))
  await page.goto('/play/pip')
  await expect(page.locator('[data-square="e2"]')).toBeVisible()
  return { sent, problems }
}
async function resign(page: Page) {
  await page.getByRole('button', { name: 'Resign' }).click()
  await page.getByRole('button', { name: 'Yes, resign' }).click()
  await expect(page.getByRole('heading', { name: 'You lost' })).toBeVisible()
}

test('a finished game is sent once, with the rating that was typed', async ({ page }) => {
  const { sent, problems } = await open(page)
  await page.getByText('Your rating (optional)').click()
  await page.getByRole('button', { name: 'Chess.com' }).click()
  await page.getByLabel('Rating', { exact: true }).fill('1234')
  await page.keyboard.press('Escape')
  await resign(page)
  await expect.poll(() => sent.length).toBe(1)
  expect(sent[0]).toEqual([{
    v: 1, source: 'site', app: expect.any(String), bot: 'pip', botRating: 100, color: 'w', moves: MOVES, result: '0-1', ending: 'Resignation', clock: null, rating: null, site: { name: 'chesscom', pace: 'Rapid', rating: 1200 }
  }])
  await page.reload()
  await expect(page.getByRole('heading', { name: 'You lost' })).toBeVisible()
  await page.waitForTimeout(500)
  expect(sent).toHaveLength(1)
  expect(problems).toEqual([])
})

test('a game with a move taken back is not sent', async ({ page }) => {
  const { sent } = await open(page, { game: { moves: [...MOVES, 'a1a3', 'h7h6'] } })
  await page.getByRole('button', { name: 'Take back' }).click()
  await page.reload()
  await resign(page)
  await page.waitForTimeout(500)
  expect(sent).toEqual([])
})

test('nothing changes for the player when the API is down', async ({ page }) => {
  const { sent, problems } = await open(page, { answers: [503] })
  await resign(page)
  await expect.poll(() => sent.length).toBe(1)
  await page.getByRole('button', { name: 'Play again' }).click()
  await expect(page.getByTestId('moves')).toHaveCount(0)
  expect(problems).toEqual([])
})

test('the notice leads to what is sent', async ({ page }) => {
  await page.goto('/play/pip')
  await page.getByRole('link', { name: 'What’s sent' }).click()
  await expect(page.getByRole('heading', { name: 'Games you finish' })).toBeInViewport()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await expect(page.locator('main')).not.toContainText(/aren’t sent anywhere|don’t receive any/)
  await expect(page.locator('main')).toContainText('In effect since January 31, 2027.')
})

test('nothing is sent after it is turned off, and the choice is kept', async ({ page }) => {
  const { sent, problems } = await open(page)
  const box = page.getByLabel('Send my finished games'), rating = page.getByText('Your rating (optional)')
  await expect(box).toBeChecked()
  await box.uncheck()
  await expect(rating).toHaveCount(0)
  await page.reload()
  await expect(box).not.toBeChecked()
  await resign(page)
  await page.waitForTimeout(500)
  // The game that ended before is not sent after turning it on again, only the next one.
  await box.check()
  await expect(rating).toBeVisible()
  await page.reload()
  await expect(box).toBeChecked()
  await page.waitForTimeout(500)
  expect(sent).toEqual([])
  await page.evaluate((moves) => localStorage.setItem('chesslab.games', JSON.stringify({ pip: { color: 'w', moves } })), MOVES)
  await page.goto('/play/pip')
  await resign(page)
  await expect.poll(() => sent.length).toBe(1)
  expect(problems).toEqual([])
})

test('it starts turned off when the browser asks for privacy', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'globalPrivacyControl', { value: true }))
  const { sent, problems } = await open(page)
  const box = page.getByLabel('Send my finished games')
  await expect(box).not.toBeChecked()
  await resign(page)
  await page.waitForTimeout(500)
  expect(sent).toEqual([])
  await box.check()
  await page.reload()
  await expect(box).toBeChecked()
  expect(problems).toEqual([])
})

test('a game is sent again when the API has a problem, but not for good', async ({ page }) => {
  await page.clock.install()
  const { sent } = await open(page, { answers: [429, 503, 202] })
  await resign(page)
  await expect.poll(() => sent.length).toBe(1)
  for (const tries of [2, 3, 3]) {
    await page.waitForTimeout(300)
    await page.clock.fastForward(121_000)
    await expect.poll(() => sent.length).toBe(tries)
  }
  expect(sent[2]).toEqual(sent[0])
})

test('a game waits as long as the API asks for', async ({ page }) => {
  await page.clock.install()
  const { sent } = await open(page, { answers: [429], retryAfter: '300' })
  await resign(page)
  await expect.poll(() => sent.length).toBe(1)
  await page.waitForTimeout(300)
  await page.clock.fastForward(200_000)
  await page.waitForTimeout(300)
  expect(sent).toHaveLength(1)
  await page.clock.fastForward(101_000)
  await expect.poll(() => sent.length).toBe(2)
})

test('a game is given up when the API asks for a very long wait', async ({ page }) => {
  await page.clock.install()
  const { sent } = await open(page, { answers: [429], retryAfter: '3600' })
  await resign(page)
  await expect.poll(() => sent.length).toBe(1)
  await page.waitForTimeout(300)
  await page.clock.fastForward(3_700_000)
  await page.waitForTimeout(300)
  expect(sent).toHaveLength(1)
})

test('a game is not sent again after a no, or after it is turned off', async ({ page }) => {
  await page.clock.install()
  const { sent } = await open(page, { answers: [422, 503] })
  await resign(page)
  await expect.poll(() => sent.length).toBe(1)
  await page.waitForTimeout(300)
  await page.clock.fastForward(121_000)
  await page.waitForTimeout(300)
  expect(sent).toHaveLength(1)

  await page.evaluate((moves) => localStorage.setItem('chesslab.games', JSON.stringify({ pip: { color: 'w', moves } })), MOVES)
  await page.reload()
  await resign(page)
  await expect.poll(() => sent.length).toBe(2)
  await page.getByLabel('Send my finished games').uncheck()
  await page.clock.fastForward(121_000)
  await page.waitForTimeout(300)
  expect(sent).toHaveLength(2)
})
