// What GitHub says about the newest release of the app, and whether the commit in package.json already contains it.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export const PACKAGE = join(import.meta.dirname, '../package.json')
export const RELEASE = join(import.meta.dirname, '../src/data/release.json')
export const pinned = () => JSON.parse(readFileSync(PACKAGE, 'utf8')).chesslab.commit

async function github(path) {
  const token = process.env.GITHUB_TOKEN
  const answer = await fetch(`https://api.github.com/repos/leshawn-rice/chesslab/${path}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
  if (!answer.ok) throw new Error(`GitHub answered with ${answer.status} for ${path}.`)
  return answer.json()
}
export const latestRelease = () => github('releases/latest')
export const commitOf = async (tag) => (await github(`commits/${tag}`)).sha
/** Whether the release changed files after the commit in package.json. A merge commit alone does not count. */
export const hasNewerCode = async (tag) => (await github(`compare/${pinned()}...${tag}`)).files.length > 0
