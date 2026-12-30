// Run it after a release of the app: npm run release
// It writes the release's files and checksums to src/data/release.json, and moves the commit in package.json if the release has newer code.
import { readFileSync, writeFileSync } from 'node:fs'
import { commitOf, hasNewerCode, latestRelease, PACKAGE, pinned, RELEASE } from './app-release.mjs'

const HOME = 'https://github.com/leshawn-rice/chesslab/releases'
/** These end up on the download page and in package.json, so nothing is written unless all of them look right. */
function checked(what, value, pattern) {
  if (typeof value !== 'string' || !pattern.test(value)) throw new Error(`${what} looks wrong: ${JSON.stringify(value)}`)
  return value
}
function same(what, value, expected) {
  if (value !== expected) throw new Error(`${what} should be ${expected}, not ${JSON.stringify(value)}.`)
  return value
}

const release = await latestRelease()
const tag = checked('The tag', release.tag_name, /^v\d+\.\d+\.\d+$/)
const file = (ending) => {
  const found = release.assets.find((a) => a.name.endsWith(ending))
  if (!found) throw new Error(`The release has no file that ends with ${ending}.`)
  const name = checked('A file name', found.name, /^ChessLab-[\w.-]+$/)
  if (!Number.isSafeInteger(found.size) || found.size <= 0) throw new Error(`The size of ${name} looks wrong.`)
  return {
    name,
    url: same(`The link to ${name}`, found.browser_download_url, `${HOME}/download/${tag}/${name}`),
    bytes: found.size,
    sha256: checked(`The checksum of ${name}`, found.digest, /^sha256:[0-9a-f]{64}$/).replace('sha256:', '')
  }
}
const data = {
  version: tag.slice(1),
  date: checked('The date', release.published_at, /^\d{4}-\d\d-\d\dT/).slice(0, 10),
  notes: same('The link to the notes', release.html_url, `${HOME}/tag/${tag}`),
  files: { windows: file('.exe'), deb: file('.deb'), appimage: file('.AppImage') }
}
const commit = (await hasNewerCode(tag)) && checked('The commit', await commitOf(tag), /^[0-9a-f]{40}$/)

writeFileSync(RELEASE, JSON.stringify(data, null, 2) + '\n')
console.log(`ChessLab ${data.version} of ${data.date}`)
if (commit) {
  writeFileSync(PACKAGE, readFileSync(PACKAGE, 'utf8').replace(pinned(), commit))
  console.log(`The parts from the app now come from ${commit.slice(0, 7)}. Run "npm run shared" and the tests.`)
}
