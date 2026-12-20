import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    // three.js is large by design; keep the warning for genuinely unexpected chunks.
    chunkSizeWarningLimit: 1500,
  },
})
