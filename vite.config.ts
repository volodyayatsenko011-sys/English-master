import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import { sitemapXml, robotsTxt } from './seo.routes';

/**
 * Адреса сайту для canonical, Open Graph, sitemap.xml і robots.txt.
 * Пріоритет: змінна SITE_URL → домен продакшену Vercel → запасний варіант.
 */
const SITE_URL = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '') ||
  'https://english-master.vercel.app'
).replace(/\/+$/, '');

function seo(): Plugin {
  return {
    name: 'english-master-seo',
    transformIndexHtml: html => html.replaceAll('%SITE_URL%', SITE_URL),
    // Перед кожною збіркою оновлює public/sitemap.xml і public/robots.txt
    // під актуальний домен і список сторінок; Vite копіює їх у dist.
    buildStart() {
      const today = new Date().toISOString().slice(0, 10);
      const pub = path.resolve(process.cwd(), 'public');
      fs.writeFileSync(path.join(pub, 'sitemap.xml'), sitemapXml(SITE_URL, today));
      fs.writeFileSync(path.join(pub, 'robots.txt'), robotsTxt(SITE_URL));
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), seo()],
  build: {
    target: ['es2020', 'safari15'],
    rollupOptions: {
      output: { manualChunks: { react: ['react', 'react-dom'] } },
    },
  },
});
