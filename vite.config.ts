import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/node_modules\/(katex|prismjs)\//.test(id)) return 'lesson-formatting'
          if (/node_modules\/(recharts|victory-vendor|d3-[^/]+|internmap|es-toolkit|decimal\.js-light|react-smooth|react-redux|redux|@reduxjs|immer|reselect|use-sync-external-store|eventemitter3)\//.test(id)) return 'charts'
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react'
        },
      },
    },
  },
})
