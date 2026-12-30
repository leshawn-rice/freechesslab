// Run it after a release of the app: npm run release
// It writes the release's files and checksums to src/data/release.json, and moves the commit in package.json if the release has newer code.
import { readFileSync, writeFileSync } from 'node:fs'
import { commitOf, hasNewerCode, latestRelease, PACKAGE, pinned, RELEASE } from './app-release.mjs'

const release = await latestRelease()
const file = (ending) => {
  const found = release.assets.find((a) => a.name.endsWith(ending))
  if (!found) throw new Error(`The release has no file that ends with ${ending}.`)
  return { name: found.name, url: found.browser_download_url, bytes: found.size, sha256: found.digest.replace('sha256:', '') }
}
const data = {
  version: release.tag_name.replace(/^v/, ''),
  date: release.published_at.slice(0, 10),
  notes: release.html_url,
  files: { windows: file('.exe'), deb: file('.deb'), appimage: file('.AppImage') }
}
writeFileSync(RELEASE, JSON.stringify(data, null, 2) + '\n')
console.log(`ChessLab ${data.version} of ${data.date}`)

if (await hasNewerCode(release.tag_name)) {
  const commit = await commitOf(release.tag_name)
  writeFileSync(PACKAGE, readFileSync(PACKAGE, 'utf8').replace(pinned(), commit))
  console.log(`The parts from the app now come from ${commit.slice(0, 7)}. Run "npm run shared" and the tests.`)
}
