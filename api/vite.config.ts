import { copyFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'vite'

const here = import.meta.dirname, out = join(here, 'dist')

// Puts everything into one folder that can be uploaded as it is, without node_modules.
export default defineConfig({
  root: here,
  build: {
    ssr: 'src/main.ts',
    outDir: out,
    emptyOutDir: true,
    target: 'node24',
    rolldownOptions: {
      // The Functions host has this one built in.
      external: ['@azure/functions-core'],
      output: { entryFileNames: 'main.js' }
    }
  },
  ssr: { noExternal: true },
  plugins: [{
    name: 'functions-files',
    closeBundle() {
      copyFileSync(join(here, 'host.json'), join(out, 'host.json'))
      writeFileSync(join(out, 'package.json'), JSON.stringify({ private: true, type: 'module', main: 'main.js' }))
    }
  }]
})
