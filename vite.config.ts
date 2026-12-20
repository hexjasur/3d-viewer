import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves project sites from /<repo>/, so production builds need that base.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/3d-viewer/' : '/',
  plugins: [react()],
  build: {
    // three.js is large by design; keep the warning for genuinely unexpected chunks.
    chunkSizeWarningLimit: 1500,
  },
}))
