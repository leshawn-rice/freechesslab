// Gets @chesslab/shared, the parts of the desktop app that this site uses. The app builds the package itself. This runs that
// build at the commit under "chesslab" in package.json, unpacks the result into .shared/package and links it into node_modules.
// It is not among the dependencies in package.json, because Dependabot stops at a package that is not in the repository.
// The commit has to be in the app's main or development, because GitHub also hands out commits of forks under the app's address.
// CHESSLAB_APP can name a local copy of the app's repository, to get a commit that is in neither.
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..'), shared = join(root, '.shared')
const app = join(shared, 'app'), out = join(shared, 'package'), stamp = join(shared, 'commit')
const { commit } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).chesslab
if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error('"chesslab.commit" in package.json has to be a full commit id.')

/** npm removes the link whenever it installs something, so this runs after every install. */
function link() {
  const scope = join(root, 'node_modules/@chesslab')
  rmSync(scope, { recursive: true, force: true })
  mkdirSync(scope, { recursive: true })
  symlinkSync(out, join(scope, 'shared'), 'junction')
}

if (existsSync(join(out, 'package.json')) && existsSync(stamp) && readFileSync(stamp, 'utf8') === commit) {
  link()
  console.log(`@chesslab/shared is already there from ${commit.slice(0, 7)}.`)
  process.exit()
}

rmSync(shared, { recursive: true, force: true })
mkdirSync(app, { recursive: true })
mkdirSync(out)
const git = (...args) => execFileSync('git', args, { cwd: app, stdio: 'inherit' })
/** Git answers with 1 for "no", and with 128 when it does not know the commit. */
const contains = (branch) => spawnSync('git', ['merge-base', '--is-ancestor', commit, branch], { cwd: app }).status === 0
git('init', '--quiet')
if (process.env.CHESSLAB_APP) git('fetch', '--quiet', '--depth', '1', resolve(process.env.CHESSLAB_APP), commit)
else {
  // The whole history, but only the files of the one commit.
  git('remote', 'add', 'origin', 'https://github.com/leshawn-rice/chesslab.git')
  git('fetch', '--quiet', '--filter=blob:none', '--no-tags', 'origin', 'main', 'development')
  if (!['main', 'development'].some((branch) => contains(`refs/remotes/origin/${branch}`))) throw new Error(`${commit} is not in the app's main or development.`)
}
git('-c', 'advice.detachedHead=false', 'checkout', '--quiet', commit)

// npm is a script on Windows, which only a shell can start. Nothing in these lines comes from outside.
for (const line of ['npm ci --ignore-scripts --no-audit --no-fund', 'npm run shared']) execFileSync(line, { cwd: app, shell: true, stdio: 'inherit' })
const file = readdirSync(join(app, 'release')).find((f) => /^chesslab-shared-.*\.tgz$/.test(f))
execFileSync('tar', ['-xzf', `app/release/${file}`, '--strip-components=1', '-C', 'package'], { cwd: shared })

// The app's own packages take up a lot of space and are not needed any more.
rmSync(app, { recursive: true, force: true, maxRetries: 3 })
writeFileSync(stamp, commit)
link()
console.log(`Unpacked ${file} from ${commit.slice(0, 7)}.`)
