import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

/** Makes the preview behave as the real host does: /play finds /play/index.html, and every answer has the security headers. */
const likeTheHost: Plugin = {
  name: 'like-the-host',
  configurePreviewServer(server) {
    const { root, build } = server.config
    const { globalHeaders } = JSON.parse(readFileSync(resolve(root, build.outDir, 'staticwebapp.config.json'), 'utf8'))
    server.middlewares.use((req, res, next) => {
      for (const [name, value] of Object.entries<string>(globalHeaders)) res.setHeader(name, value)
      if (req.url && /^\/[^.?]*[^/.?]$/.test(req.url)) req.url += '/index.html'
      next()
    })
  }
}

export default defineConfig(({ isPreview }) => ({
  // The built site has a file for every page. While developing there is only one.
  appType: isPreview ? 'mpa' : 'spa',
  plugins: [react(), likeTheHost],
  css: { preprocessorOptions: { scss: { loadPaths: [resolve(import.meta.dirname, 'src/styles')] } } },
  build: { license: { fileName: 'licenses.md' } },
  worker: { format: 'es' },
  // The shared package is a link to a folder, so Vite would otherwise look for its React and chess.js there.
  resolve: { dedupe: ['react', 'chess.js'] },
  ssr: { noExternal: ['@chesslab/shared', 'react-chessboard'] },
  test: { include: ['tests/*.test.{ts,tsx}', 'tests/api/*.test.ts', 'tests/job/*.test.ts', 'tests/host/*.test.ts'], environment: 'node' }
}))
