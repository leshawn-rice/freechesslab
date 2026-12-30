// Writes the newest release of ChessLab, with its files and checksums, to src/data/release.json. Run it after a release: npm run release
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

const answer = await fetch('https://api.github.com/repos/leshawn-rice/chesslab/releases/latest')
if (!answer.ok) throw new Error(`GitHub answered with ${answer.status}.`)
const release = await answer.json()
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
writeFileSync(join(import.meta.dirname, '../src/data/release.json'), JSON.stringify(data, null, 2) + '\n')
console.log(`ChessLab ${data.version} of ${data.date}`)
