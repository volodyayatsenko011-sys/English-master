// ===== Пререндер HTML для кожної сторінки (під час збірки) =====
// Проблема, яку це вирішує: раніше на будь-яку адресу сервер віддавав той самий index.html
// з canonical = головна, однаковим title і description. Google бачив десятки дублікатів
// головної і сам обирав інший canonical. Тепер кожна сторінка має власний HTML-файл
// (dist/p/<сторінка>.html) зі своїм title, description, canonical, robots і текстовим
// змістом. Після завантаження JavaScript React замінює цей зміст повноцінним інтерфейсом.
import fs from 'node:fs';
import path from 'node:path';
import { allRoutes, type RouteInfo } from '../seo.routes';
import { metaFor } from '../src/lib/seo';
import { LESSONS, MODULES, lessonById } from '../src/data/course';
import { GRAMMAR, topicById } from '../src/data/grammar';
import { READING, WRITING } from '../src/data/skills';
import { WORDS } from '../src/data/vocab';
import { VERBS } from '../src/data/verbs';
import { ENTRIES, VOCAB_CATEGORIES } from '../src/content/vocab';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const paras = (s: string) => s.split(/\n{2,}/).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
const link = (href: string, text: string) => `<li><a href="${href}">${esc(text)}</a></li>`;

/** Текстовий зміст сторінки для пошукових систем (той самий навчальний матеріал, що й в інтерфейсі). */
function body({ head, arg }: RouteInfo, h1: string, desc: string): string {
  let main = '';
  if (head === 'lesson') {
    const l = lessonById(arg)!;
    main = `<p>${esc(l.goal)}</p>${paras(l.theory)}${l.phrases?.length ? `<h2>Ключові фрази</h2><ul>${l.phrases.map(p => `<li>${esc(p.en)} — ${esc(p.uk)}</li>`).join('')}</ul>` : ''}
      <h2>Граматика уроку</h2><ul>${l.grammar.map(g => topicById(g)).filter(Boolean).map(g => link(`/topic-${g!.id}`, g!.title)).join('')}</ul>`;
  } else if (head === 'topic') {
    const g = topicById(arg)!;
    main = `<p>${esc(g.summary)}</p>${paras(g.explain)}<h2>Формули</h2><ul>${g.formulas.map(f => `<li>${esc(f.label)}: ${esc(f.f)}</li>`).join('')}</ul>
      <h2>Приклади</h2><ul>${g.examples.map(e => `<li>${esc(e.en)} — ${esc(e.uk)}</li>`).join('')}</ul>
      ${g.rules.length ? `<h2>Правила</h2><ul>${g.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
      ${g.exceptions.length ? `<h2>Винятки</h2><ul>${g.exceptions.map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}`;
  } else if (head === 'text') {
    const r = READING.find(x => x.id === arg)!;
    main = r.paras.map(p => `<p lang="en">${esc(p[0])}</p>`).join('');
  } else if (head === 'write') {
    const w = WRITING.find(x => x.id === arg)!;
    main = `<p>${esc(w.task)}</p>`;
  } else if (head === 'course') {
    main = MODULES.map(m => `<h2>${esc(m.level)} · ${esc(m.title)}</h2><ul>${LESSONS.filter(l => l.module === m.id).map(l => link(`/lesson-${l.id}`, l.title)).join('')}</ul>`).join('');
  } else if (head === 'grammar') {
    main = `<ul>${GRAMMAR.map(g => link(`/topic-${g.id}`, `${g.level} · ${g.title}`)).join('')}</ul>`;
  } else if (head === 'verbs') {
    main = `<table><thead><tr><th>V1</th><th>V2</th><th>V3</th><th>Переклад</th></tr></thead><tbody>${VERBS.map(v => `<tr><td>${esc(v.base)}</td><td>${esc(v.past)}</td><td>${esc(v.pp)}</td><td>${esc(v.mean.uk)}</td></tr>`).join('')}</tbody></table>`;
  } else if (head === 'dict') {
    main = `<ul>${WORDS.map(w => `<li><span lang="en">${esc(w.en)}</span> [${esc(w.ipa)}] — ${esc(w.uk)}</li>`).join('')}</ul>` +
      VOCAB_CATEGORIES.map(c => `<h2>${esc(c.title.uk)}</h2><ul>${ENTRIES.filter(e => e.cat === c.id).map(e => `<li><span lang="en">${esc(e.en)}</span> [${esc(e.ipa)}] — ${esc(e.uk)} (${e.level})</li>`).join('')}</ul>`).join('');
  } else if (head === 'reading') {
    main = `<ul>${READING.map(r => link(`/text-${r.id}`, `${r.level} · ${r.title}`)).join('')}</ul>`;
  } else if (head === 'writing') {
    main = `<ul>${WRITING.map(w => link(`/write-${w.id}`, `${w.level} · ${w.title}`)).join('')}</ul>`;
  } else if (head === 'tests') {
    main = `<ul>${link('/test-placement', 'Тест визначення рівня')}${MODULES.map(m => link(`/test-module-${m.id}`, `Контрольна: ${m.title}`)).join('')}${['A0', 'A1'].map(l => link(`/test-final-${l}`, `Фінальний іспит ${l}`)).join('')}</ul>`;
  } else if (head === 'home') {
    main = `<ul>${link('/course', 'Курс англійської A0–C2')}${link('/grammar', 'Граматика англійської')}${link('/verbs', 'Неправильні дієслова')}${link('/dict', 'Словник з вимовою')}${link('/practice', 'Вправи')}${link('/listening', 'Аудіювання')}${link('/speaking', 'Говоріння і вимова')}${link('/reading', 'Тексти для читання')}${link('/writing', 'Письмо')}${link('/tests', 'Тест на рівень англійської')}${link('/ranked', 'Рейтингові матчі')}</ul>`;
  }
  return `<main id="prerender" style="max-width:860px;margin:0 auto;padding:24px 16px;color:#e8e8e8;background:#080808;font:16px/1.6 system-ui,sans-serif"><p><a href="/" style="color:#D4AF37">ENGLISH MASTER</a></p><h1>${esc(h1)}</h1>${desc && head !== 'lesson' && head !== 'topic' ? `<p>${esc(desc)}</p>` : ''}${main}</main>`;
}

function setTag(html: string, re: RegExp, tag: string) {
  if (!re.test(html)) throw new Error(`prerender: тег не знайдено ${re}`);
  return html.replace(re, tag);
}

/** Сторінка з власними метаданими і змістом. */
export function renderPage(template: string, r: RouteInfo, site: string): string {
  const m = metaFor(r.head, r.arg);
  const full = `${m.title} | ENGLISH MASTER`;
  const url = site + m.path;
  let h = template;
  h = setTag(h, /<title>[^<]*<\/title>/, `<title>${esc(full)}</title>`);
  h = setTag(h, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(m.desc)}" />`);
  h = setTag(h, /<meta name="robots" content="[^"]*" \/>/, `<meta name="robots" content="${m.index ? 'index, follow' : 'noindex, follow'}" />`);
  h = setTag(h, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${esc(url)}" />`);
  h = setTag(h, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${esc(full)}" />`);
  h = setTag(h, /<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${esc(m.desc)}" />`);
  h = setTag(h, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${esc(url)}" />`);
  h = setTag(h, /<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${esc(full)}" />`);
  h = setTag(h, /<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${esc(m.desc)}" />`);
  h = setTag(h, /<div id="root">[\s\S]*?<\/div><\/div>/, `<div id="root">${body(r, m.title, m.desc)}</div>`);
  return h;
}

/** Оболонка застосунку для неіснуючих адрес: noindex і без canonical (щоб не створювати дублікатів головної). */
export function renderShell(template: string): string {
  let h = template.replace(/<meta name="robots" content="[^"]*" \/>/, '<meta name="robots" content="noindex" />');
  h = h.replace(/\s*<link rel="canonical" href="[^"]*" \/>/, '');
  return h;
}

export function prerender(dist: string, site: string) {
  const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
  const out = path.join(dist, 'p');
  fs.mkdirSync(out, { recursive: true });
  let n = 0;
  for (const r of allRoutes()) {
    const html = renderPage(template, r, site);
    if (r.head === 'home') { fs.writeFileSync(path.join(dist, 'index.html'), html); fs.writeFileSync(path.join(out, 'home.html'), html); }
    else fs.writeFileSync(path.join(out, `${r.head}${r.arg ? `-${r.arg}` : ''}.html`), html);
    n++;
  }
  fs.writeFileSync(path.join(dist, '404.html'), renderShell(template));
  return n;
}
