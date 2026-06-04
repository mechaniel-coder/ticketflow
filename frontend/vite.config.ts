import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/auth':    { target: 'http://localhost:8000', changeOrigin: true },
      '/tickets': { target: 'http://localhost:8000', changeOrigin: true },
      '/assets':  { target: 'http://localhost:8000', changeOrigin: true },
      '/users':   { target: 'http://localhost:8000', changeOrigin: true },
    },
  },
})
