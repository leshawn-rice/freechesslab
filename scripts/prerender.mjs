// Writes every page as finished HTML, so that it shows at once and search engines can read it. Part of npm run build.
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = join(import.meta.dirname, '..'), name = process.argv[2] ?? 'dist', dist = join(root, name), server = join(root, `${name}-server`)
const { GAMES_API, NOT_FOUND, PAGES, render, SITE } = await import(pathToFileURL(join(server, 'server.js')).href)
const template = readFileSync(join(dist, 'index.html'), 'utf8')
const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const url = (path) => SITE + (path === '/' ? '/' : path)

function write(file, page, head) {
  const html = template
    .replace(/<title>.*<\/title>/, () => `<title>${escape(page.title)}</title>`)
    .replace('<!--head-->', () => head.join('\n    '))
    .replace('<!--page-->', () => render(page.path))
  const path = join(dist, file)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, html)
}

for (const page of PAGES)
  write(page.path === '/' ? 'index.html' : `${page.path.slice(1)}/index.html`, page, [
    `<meta name="description" content="${escape(page.description)}" />`,
    `<link rel="canonical" href="${url(page.path)}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:title" content="${escape(page.title)}" />`,
    `<meta property="og:description" content="${escape(page.description)}" />`,
    `<meta property="og:url" content="${url(page.path)}" />`,
    `<meta property="og:image" content="${SITE}/social.png" />`,
    '<meta name="twitter:card" content="summary_large_image" />'
  ])
write('404.html', { ...NOT_FOUND, path: '/404' }, ['<meta name="robots" content="noindex" />'])

writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.map((p) => `  <url><loc>${url(p.path)}</loc></url>`).join('\n')}\n</urlset>\n`)
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
copyFileSync(join(root, 'node_modules/@chesslab/shared/fonts/OFL-Figtree.txt'), join(dist, 'OFL-Figtree.txt'))
// The site may only talk to itself, and to the API when it sends games there.
if (GAMES_API) {
  const file = join(dist, 'staticwebapp.config.json'), config = readFileSync(file, 'utf8')
  writeFileSync(file, config.replace("default-src 'self';", `default-src 'self'; connect-src 'self' ${new URL(GAMES_API).origin};`))
}
rmSync(server, { recursive: true })
console.log(`Wrote ${PAGES.length + 1} pages.`)
