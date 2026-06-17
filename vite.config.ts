import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// `base: './'` emits relative asset paths so the static bundle works the same
// on Vercel, Netlify, and a GitHub Pages project subpath without extra config.
export default defineConfig({
  plugins: [react()],
  base: './',
})
