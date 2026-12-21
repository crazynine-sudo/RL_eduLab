import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

// Absolute site URL, used for social-preview (og:image) links in index.html.
// Vercel exposes the production domain automatically; SITE_URL overrides it (e.g. for a custom domain).
const siteUrl = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
).replace(/\/$/, '');

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'rl-lab-site-url',
      transformIndexHtml: (html: string) => html.replaceAll('__SITE_URL__', siteUrl),
    },
  ],
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: {
      '@': path.resolve(import.meta.dirname, '.'),
    },
  },
  build: {
    // three.js is lazy-loaded with the 3D bench; it is large by nature.
    chunkSizeWarningLimit: 900,
  },
});
