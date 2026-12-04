import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/shelf/', // CRITICAL for GitHub Pages
  plugins: [
    react(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.js',
      registerType: 'autoUpdate',
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}']
      },
      manifest: {
        name: 'SHELF',
        short_name: 'SHELF',
        description: 'Read. Think. Connect.',
        theme_color: '#1f3d2f',
        background_color: '#f5f0e6',
        display: 'standalone',
        start_url: '/shelf/',
        icons: [
          { src: '/shelf/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }
        ]
      }
    })
  ]
})
