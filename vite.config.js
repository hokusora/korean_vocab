import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Set base to "/YOUR_REPO_NAME/" before deploying to GitHub Pages.
// Keep "/" for local development.
export default defineConfig({
  plugins: [react()],
  base: '/korean-vocab/',
})
