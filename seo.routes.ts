// ===== SEO під час збірки: список сторінок, sitemap.xml, robots.txt, пререндер HTML =====
// Список сторінок будується з тих самих даних, що й сайт, тож нові уроки й теми потрапляють сюди автоматично.
// У sitemap ідуть лише канонічні сторінки, які можна індексувати (metaFor(...).index === true).
import { LESSONS, MODULES } from './src/data/course';
import { GRAMMAR } from './src/data/grammar';
import { READING, WRITING } from './src/data/skills';
import { metaFor, PRIVATE } from './src/lib/seo';

export interface RouteInfo { head: string; arg: string }

/** Усі маршрути застосунку, для яких генерується HTML (і публічні, і службові з noindex). */
export function allRoutes(): RouteInfo[] {
  const r = (head: string, arg = ''): RouteInfo => ({ head, arg });
  return [
    r('home'),
    ...['course', 'grammar', 'verbs', 'dict', 'practice', 'listening', 'speaking', 'reading', 'writing', 'tests', 'ranked'].map(s => r(s)),
    ...[...PRIVATE].map(s => r(s)),
    r('test', 'placement'),
    ...LESSONS.map(l => r('lesson', l.id)),
    ...GRAMMAR.map(t => r('topic', t.id)),
    ...READING.map(t => r('text', t.id)),
    ...WRITING.map(w => r('write', w.id)),
    ...MODULES.map(m => r('test', `module-${m.id}`)),
    ...['A0', 'A1'].map(l => r('test', `final-${l}`)),
  ];
}

/** Канонічні сторінки для sitemap — без дублікатів і без noindex. */
export function sitemapRoutes(): string[] {
  const seen = new Set<string>();
  for (const x of allRoutes()) { const m = metaFor(x.head, x.arg); if (m.index) seen.add(m.path); }
  return [...seen];
}

export const xmlEscape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

/** sitemap.xml за протоколом sitemaps.org (lastmod — дата збірки у форматі W3C / ISO 8601). */
export function sitemapXml(site: string, lastmod: string) {
  const urls = sitemapRoutes().map(p => `  <url>\n    <loc>${xmlEscape(site + p)}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function robotsTxt(site: string) {
  return `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${site}/sitemap.xml\n`;
}
