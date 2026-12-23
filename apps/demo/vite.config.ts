import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'node:path';
import { siteChrome } from './site-chrome.ts';

// Una sola app con varias páginas: presentación, HTML + CSS puro, React, Vue y temas.
// Consume los paquetes compilados (dist), igual que lo haría un proyecto externo.
export default defineConfig(({ mode }) => ({
  plugins: [react(), vue(), siteChrome()],
  server: { port: 5180 },
  build: {
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, 'index.html'),
        html: resolve(import.meta.dirname, 'html.html'),
        react: resolve(import.meta.dirname, 'react.html'),
        vue: resolve(import.meta.dirname, 'vue.html'),
        tema: resolve(import.meta.dirname, 'tema.html'),
        // Páginas de las pruebas: solo en su compilación (vite build --mode e2e)
        ...(mode === 'e2e' && {
          'e2e-react': resolve(import.meta.dirname, 'e2e/fixtures/react.html'),
          'e2e-vue': resolve(import.meta.dirname, 'e2e/fixtures/vue.html'),
        }),
      },
    },
  },
}));
