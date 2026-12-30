// Builds @chesslab/shared from a release of the desktop app: its bots, sounds, pieces, keyboard play and colors.
// A stand-in until the app attaches this package to its releases. Needs the app's repository next to this one.
//   npm run shared            the version in APP_VERSION
//   npm run shared -- v0.9.0  another tag or branch
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { build } from 'vite'

const APP_VERSION = 'v0.10.0'
const tag = process.argv[2] ?? APP_VERSION
const root = resolve(import.meta.dirname, '..')
const app = process.env.CHESSLAB_APP ?? resolve(root, '../application')
const source = join(root, '.shared/source'), out = join(root, '.shared/package')

for (const dir of [source, out]) { rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }) }
const tar = execFileSync('git', ['-C', app, 'archive', tag, 'src/shared', 'src/renderer/src', 'build/icon.png'], { maxBuffer: 1 << 28 })
execFileSync('tar', ['-x'], { cwd: source, input: tar })
cpSync(join(root, 'scripts/shared'), join(source, 'src/package'), { recursive: true })

const names = readdirSync(join(source, 'src/package')).map((f) => basename(f, '.ts'))
await build({
  root: source,
  configFile: false,
  logLevel: 'warn',
  resolve: { alias: { '@shared': join(source, 'src/shared') } },
  build: {
    outDir: out,
    emptyOutDir: false,
    minify: false,
    lib: { entry: Object.fromEntries(names.map((n) => [n, join(source, 'src/package', `${n}.ts`)])), formats: ['es'] },
    rollupOptions: { external: ['chess.js', 'react', 'react/jsx-runtime'] }
  }
})

writeFileSync(join(source, 'tsconfig.json'), JSON.stringify({
  extends: '../../tsconfig.json',
  compilerOptions: { noEmit: false, declaration: true, emitDeclarationOnly: true, rootDir: 'src', outDir: '../package/types', paths: { '@shared/*': ['./src/shared/*'] } },
  include: [],
  files: names.map((n) => `src/package/${n}.ts`)
}))
execFileSync(process.execPath, [join(root, 'node_modules/typescript/bin/tsc'), '-p', source], { stdio: 'inherit' })

const styles = join(source, 'src/renderer/src/styles')
cpSync(join(styles, 'tokens.css'), join(out, 'tokens.css'))
cpSync(join(styles, 'fonts'), join(out, 'fonts'), { recursive: true })
cpSync(join(source, 'build/icon.png'), join(out, 'icon.png'))
writeFileSync(join(out, 'package.json'), JSON.stringify({
  name: '@chesslab/shared',
  version: tag.replace(/^v/, ''),
  license: 'AGPL-3.0-or-later',
  type: 'module',
  sideEffects: ['*.css'],
  exports: {
    ...Object.fromEntries(names.map((n) => [`./${n}`, { types: `./types/package/${n}.d.ts`, default: `./${n}.js` }])),
    './tokens.css': './tokens.css', './fonts/*': './fonts/*', './icon.png': './icon.png', './package.json': './package.json'
  },
  peerDependencies: { 'chess.js': '^1.4.0', react: '^19.0.0' }
}, null, 2))
console.log(`Built @chesslab/shared from ${tag} with ${names.join(', ')}.`)
