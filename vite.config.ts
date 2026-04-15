import { defineConfig } from 'vite';
import legacy from '@vitejs/plugin-legacy';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [
    react(),
    legacy({
      targets: [
        'Chrome >= 49',
        'Android >= 5',
        'Safari >= 12',
        'iOS >= 12',
      ],
      renderModernChunks: false,
      renderLegacyChunks: true,
      additionalLegacyPolyfills: [
        'core-js/proposals/global-this',
      ],
    }),
  ],
  build: {
    target: 'es2015',
  },
  resolve: {
    alias: {
      '@client': path.resolve(__dirname, 'client/src'),
      '@server': path.resolve(__dirname, 'server/src'),
      '@shared': path.resolve(__dirname, 'shared'),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
  },
});
