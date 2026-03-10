import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3003'
    }
  },
  preview: {
    allowedHosts: ['.trycloudflare.com', 'localhost', '192.168.51.5'],
    proxy: {
      '/api': 'http://localhost:3003'
    }
  }
})
