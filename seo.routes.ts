// Список сторінок для sitemap.xml. Генерується з тих самих даних, що й сайт,
// тому нові уроки й теми автоматично потрапляють у sitemap.
import { LESSONS, MODULES } from './src/data/course';
import { GRAMMAR } from './src/data/grammar';
import { READING, WRITING } from './src/data/skills';

export function siteRoutes(): { path: string; priority: number; freq: string }[] {
  const r = (path: string, priority: number, freq = 'weekly') => ({ path, priority, freq });
  return [
    r('/', 1.0, 'daily'),
    ...['course', 'grammar', 'verbs', 'dict', 'practice', 'listening', 'speaking', 'reading', 'writing', 'tests', 'league', 'ranked', 'world'].map(s => r(`/${s}`, 0.9)),
    r('/test-placement', 0.9),
    ...LESSONS.map(l => r(`/lesson-${l.id}`, 0.8)),
    ...GRAMMAR.map(t => r(`/topic-${t.id}`, 0.8)),
    ...READING.map(t => r(`/text-${t.id}`, 0.6)),
    ...WRITING.map(w => r(`/write-${w.id}`, 0.6)),
    ...MODULES.map(m => r(`/test-module-${m.id}`, 0.5, 'monthly')),
    ...['A0', 'A1'].map(l => r(`/test-final-${l}`, 0.5, 'monthly')),
  ];
}

export function sitemapXml(site: string, lastmod: string) {
  const urls = siteRoutes().map(u =>
    `  <url>\n    <loc>${site}${u.path}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${u.freq}</changefreq>\n    <priority>${u.priority.toFixed(1)}</priority>\n  </url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function robotsTxt(site: string) {
  return `User-agent: *\nAllow: /\nDisallow: /progress\n\nSitemap: ${site}/sitemap.xml\n`;
}
