import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

let apiBase;
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'catalog-preload',
      configResolved(config) {
        apiBase = (config.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
      },
      transformIndexHtml(html) {
        return html.replace('__CATALOG_URL__', () => JSON.stringify(apiBase + '/api/products/catalog'));
      },
    },
  ],
  server: {
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('/three/') || id.includes('@react-three')) return 'three-vendor';
            if (id.includes('/motion/') || id.includes('framer-motion')) return 'motion-vendor';
            if (id.includes('@reduxjs') || id.includes('react-redux') || id.includes('react-router')) return 'state-router-vendor';
          }
        },
      },
    },
  },
});
