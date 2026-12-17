import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: process.env.GITHUB_PAGES ? '/the-slow-line/' : '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      // The manifest is hand-written in public/ and linked from index.html.
      manifest: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest,woff,woff2,webp}'],
      },
    }),
  ],
  build: {
    outDir: 'dist',
    assetsInlineLimit: 2048,
    rollupOptions: {
      output: {
        // The painted assets ship as base64 modules (binary cannot go
        // through the GitHub connector). Split them into their own
        // chunk: each file stays under Workbox's 2 MiB precache limit,
        // and the art stays cached across code-only updates.
        manualChunks(id) {
          if (id.includes('/src/assets/figure-') || id.includes('/src/assets/train') || id.includes('/src/assets/bus') || id.includes('/src/assets/keeper-') || id.includes('/src/assets/portrait-')) return 'sprites';
          if (id.includes('platform-summer') || id.includes('platform-autumn') || id.includes('platform-winter')) return 'seasons';
          if (id.includes('/src/assets/')) return 'paintings';
        },
      },
    },
  },
});