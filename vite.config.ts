import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    // Вопросы и библиотеки — отдельными файлами: правка вопроса не заставит телефон заново качать React.
    chunkSizeWarningLimit: 700,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor', test: /node_modules[\\/](react|react-dom|react-router|scheduler|lucide-react)[\\/]/, priority: 2 },
            { name: 'content', test: /src[\\/]entities[\\/]question[\\/]content[\\/]/, priority: 1 },
          ],
        },
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false, // регистрируем сами в src/app/pwa
      includeAssets: ['icons/*.png'],
      manifest: {
        name: 'Зачётка — экзамены 2 ПИА',
        short_name: 'Зачётка',
        description: 'Подготовка к зимней сессии: тесты, билеты, конспекты',
        lang: 'ru',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#fbf6ec',
        theme_color: '#fbf6ec',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: {
        // Всё приложение (код + вопросы + шрифты) кэшируется при первом заходе — дальше работает без сети.
        globPatterns: ['**/*.{js,css,html,png,svg,woff2}'],
        // Шрифты: только кириллица и латиница, остальные алфавиты не нужны офлайн.
        globIgnores: ['**/*-{greek,vietnamese,latin-ext}-*.woff2'],
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
});
