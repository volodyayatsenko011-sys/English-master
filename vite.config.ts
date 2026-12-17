import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import { sitemapXml, robotsTxt } from './seo.routes';
import { prerender } from './scripts/prerender';
import { validateVocab, validateGrammar } from './src/content/validate';

/**
 * Адреса сайту для canonical, Open Graph, sitemap.xml і robots.txt.
 * Пріоритет: змінна SITE_URL → основний домен сайту.
 */
const SITE_URL = (
  process.env.SITE_URL ||
  'https://www.english-masters.com.ua'
).replace(/\/+$/, '');

function seo(): Plugin {
  return {
    name: 'english-master-seo',
    transformIndexHtml: html => html.replaceAll('%SITE_URL%', SITE_URL),
    // Перед кожною збіркою оновлює public/sitemap.xml і public/robots.txt
    // під актуальний домен і список сторінок; Vite копіює їх у dist.
    buildStart() {
      // Content quality gate: invalid educational content must never reach learners.
      const v = validateVocab();
      const gi = validateGrammar();
      for (const i of [...v.issues, ...gi]) console.warn(`[content] ${i.level} ${i.where}: ${i.msg}`);
      const errors = [...v.issues, ...gi].filter(i => i.level === 'error').length;
      if (errors) throw new Error(`[content] ${errors} content error(s) — see the list above`);
      console.log(`[content] OK: ${v.count} vocabulary entries, grammar topics valid`);
      const today = new Date().toISOString().slice(0, 10);
      const pub = path.resolve(process.cwd(), 'public');
      fs.writeFileSync(path.join(pub, 'sitemap.xml'), sitemapXml(SITE_URL, today));
      fs.writeFileSync(path.join(pub, 'robots.txt'), robotsTxt(SITE_URL));
    },
    // Після збірки: окремий HTML для кожної сторінки (власні title/description/canonical/robots + текст)
    closeBundle() {
      const dist = path.resolve(process.cwd(), 'dist');
      if (!fs.existsSync(path.join(dist, 'index.html'))) return;
      const n = prerender(dist, SITE_URL);
      console.log(`[seo] prerendered ${n} pages`);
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
