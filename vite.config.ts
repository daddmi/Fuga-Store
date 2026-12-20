import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['school-logo.jpg'],
      manifest: {
        name: 'FUGA Store',
        short_name: 'FUGA Store',
        description: 'Products, services and accommodation for the FUGA community.',
        theme_color: '#153d82',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        icons: [{ src: '/school-logo.jpg', sizes: '512x512', type: 'image/jpeg', purpose: 'any maskable' }],
      },
      workbox: { navigateFallback: '/index.html', globPatterns: ['**/*.{js,css,html,svg,png,jpg,jpeg,webp,woff2}'] },
    }),
  ],
})
