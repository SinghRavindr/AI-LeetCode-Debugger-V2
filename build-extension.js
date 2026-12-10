
import { build } from 'vite'

// Build the content script
await build({
  configFile: false,
  publicDir: false,

  build: {
    outDir: 'dist',
    emptyOutDir: false,

    lib: {
      entry: 'src/content/contentScript.js',
      name: 'AILeetCodeDebugger',
      formats: ['iife'],
      fileName: () => 'contentScript.js',
    },
  },
})

// Build the background service worker
await build({
  configFile: false,
  publicDir: false,

  build: {
    outDir: 'dist',
    emptyOutDir: false,

    lib: {
      entry: 'src/background/background.js',
      formats: ['es'],
      fileName: () => 'background.js',
    },
  },
})

console.log('[AI Debugger] Extension build completed!')
