import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

const dataDir = fileURLToPath(new URL('../backend/data', import.meta.url))

// Live site address for share previews. Set VITE_SITE_URL when deploying, e.g. https://jeyjey.design
process.env.VITE_SITE_URL ??= ''

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@data': dataDir } },
  server: {
    // While developing, /api calls go to Flask on port 5000
    proxy: { '/api': 'http://127.0.0.1:5000' },
    fs: { allow: ['..'] },
  },
})
