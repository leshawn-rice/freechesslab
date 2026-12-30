// Fails when the app has a release that this site does not have yet. GitHub runs it every week. "npm run release" fixes it.
import { readFileSync } from 'node:fs'
import { hasNewerCode, latestRelease, RELEASE } from './app-release.mjs'

const { tag_name: tag } = await latestRelease()
const problems = []
if (`v${JSON.parse(readFileSync(RELEASE, 'utf8')).version}` !== tag) problems.push(`The download page does not have ${tag} yet.`)
if (await hasNewerCode(tag)) problems.push(`The bots and other parts from the app are older than ${tag}.`)
if (problems.length) {
  console.error(`${problems.join('\n')}\nRun "npm run release", then "npm run shared" and the tests.`)
  process.exit(1)
}
console.log(`The site is up to date with ${tag}.`)
