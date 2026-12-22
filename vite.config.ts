import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { coursePlugin } from './scripts/course-plugin.ts'

export default defineConfig({
  plugins: [
    coursePlugin(),
    react(),
    // Keeps a copy of the site in the browser, so lessons open without internet.
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'theme.js'],
      manifest: {
        name: 'AI + Cybersecurity course', short_name: 'Course', start_url: '/', display: 'standalone',
        background_color: '#ffffff', theme_color: '#ffffff',
        icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,woff2,png,svg}'], navigateFallback: '/index.html' },
    }),
  ],
})
