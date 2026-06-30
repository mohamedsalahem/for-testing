import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'

const isDev = process.env.NODE_ENV !== 'production'
const imgDomains = process.env.CSP_IMG_DOMAINS || 'https://res.cloudinary.com'
const connectDomains = process.env.CSP_CONNECT_DOMAINS || 'http://localhost:3001 https://accounts.google.com'

const CSP = [
  "default-src 'self'",
  isDev ? "script-src 'self' 'unsafe-inline' https://accounts.google.com" : "script-src 'self' https://accounts.google.com",
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' ${imgDomains} data:`,
  `connect-src 'self' ${connectDomains}`,
  "font-src 'self'",
  "frame-src https://accounts.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "worker-src 'self'",
].join('; ')

export default defineConfig({
  plugins: [
    react(),
    visualizer({
      filename: 'dist/stats.html',
      open: false,
      gzipSize: true,
      brotliSize: true,
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react-dom')) return 'vendor-react'
          if (id.includes('node_modules/react-router')) return 'vendor-router'
          if (id.includes('node_modules/react')) return 'vendor-react'
          if (id.includes('node_modules/dompurify')) return 'vendor-dompurify'
          if (id.includes('node_modules')) return 'vendor'
        },
      },
    },
  },
  server: {
    headers: {
      'Content-Security-Policy': CSP,
    },
  },
})
