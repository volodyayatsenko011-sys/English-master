import { useMemo, useState } from 'react';
import { GRAMMAR } from '../data/grammar';
import { LESSONS } from '../data/course';
import { WORDS } from '../data/vocab';
import { VERBS } from '../data/verbs';
import { READING, DIALOGUES, WRITING } from '../data/skills';
import { meaning } from '../lib/verbs';
import { Say } from '../components/ui';
import { t } from '../i18n';

type Cat = 'grammar' | 'lesson' | 'verb' | 'word' | 'text' | 'dialogue' | 'writing';
interface Entry { cat: Cat; title: string; sub: string; href: string; hay: string; say?: string; level?: string }

const fold = (s: string) => s.toLowerCase().replace(/[’'ʼ`]/g, '').replace(/ё/g, 'е').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Індекс будується з уже локалізованих даних, тож пошук працює мовою інтерфейсу й англійською. */
function buildIndex(): Entry[] {
  const out: Entry[] = [];
  const add = (e: Omit<Entry, 'hay'>, extra: string[] = []) => out.push({ ...e, hay: fold([e.title, e.sub, ...extra].join(' ')) });
  for (const g of GRAMMAR) add({ cat: 'grammar', title: g.title, sub: g.summary, href: `/topic-${g.id}`, level: g.level }, [g.group]);
  for (const l of LESSONS) add({ cat: 'lesson', title: l.title, sub: l.goal, href: `/lesson-${l.id}`, level: l.level }, [...(l.phrases ?? []).map(p => `${p.en} ${p.uk}`)]);
  for (const v of VERBS) add({ cat: 'verb', title: `${v.base} – ${v.past} – ${v.pp}`, sub: meaning(v), href: '/verbs', say: v.base, level: v.level }, [v.ex.en]);
  for (const w of WORDS) add({ cat: 'word', title: w.en, sub: w.uk, href: '/dict', say: w.en, level: w.level }, [w.ex[0], ...(w.syn ?? []), ...(w.ant ?? [])]);
  for (const r of READING) add({ cat: 'text', title: r.title, sub: r.paras[0]?.[0] ?? '', href: `/text-${r.id}`, level: r.level }, r.paras.map(p => p.join(' ')));
  for (const d of DIALOGUES) add({ cat: 'dialogue', title: d.title, sub: d.situation, href: '/listening', level: d.level }, d.lines.map(l => `${l.en} ${l.uk}`));
  for (const w of WRITING) add({ cat: 'writing', title: w.title, sub: w.task, href: `/write-${w.id}`, level: w.level });
  return out;
}

const ORDER: Cat[] = ['verb', 'word', 'grammar', 'lesson', 'text', 'dialogue', 'writing'];
const CAT_KEY: Record<Cat, string> = { grammar: 'search.cat_grammar', lesson: 'search.cat_lesson', verb: 'search.cat_verb', word: 'search.cat_word', text: 'search.cat_text', dialogue: 'search.cat_dialogue', writing: 'search.cat_writing' };

export function Search() {
  const index = useMemo(buildIndex, []);
  const [q, setQ] = useState(() => new URLSearchParams(location.search).get('q') ?? '');
  const [all, setAll] = useState<Cat | null>(null);
  const res = useMemo(() => {
    const terms = fold(q).split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    const head = terms.join(' ');
    return index.filter(e => terms.every(x => e.hay.includes(x)))
      .map(e => { const tl = fold(e.title); return { e, score: tl === head ? 0 : tl.startsWith(head) ? 1 : tl.includes(head) ? 2 : fold(e.sub).includes(head) ? 3 : 4 }; })
      .sort((a, b) => a.score - b.score).map(x => x.e);
  }, [q, index]);
  const update = (v: string) => { setQ(v); setAll(null); const u = new URL(location.href); if (v) u.searchParams.set('q', v); else u.searchParams.delete('q'); history.replaceState(null, '', u); };

  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[.3em] text-[#D4AF37]">{t('search.kicker')}</p>
      <h1 className="font-display text-4xl font-black">{t('search.title')}</h1>
      <p className="mb-4 mt-1 max-w-2xl text-white/60">{t('search.hint')}</p>
      <input value={q} onChange={e => update(e.target.value)} placeholder={t('search.placeholder')} aria-label={t('search.title')} autoFocus type="search"
        className="mb-5 min-h-12 w-full rounded-2xl border border-[#D4AF37]/40 bg-[#141414] px-4 text-lg outline-none focus:border-[#F5D77A]" />
      {q.trim() && <p className="mb-3 text-sm text-white/50" aria-live="polite">{res.length ? t('search.results', { n: res.length }) : t('search.none')}</p>}
      <div className="space-y-6">
        {ORDER.map(cat => {
          const list = res.filter(e => e.cat === cat);
          if (!list.length) return null;
          const shown = all === cat ? list : list.slice(0, 6);
          return (
            <section key={cat}>
              <h2 className="mb-2 flex items-center justify-between text-lg font-black"><span>{t(CAT_KEY[cat])}</span><span className="text-sm font-bold text-[#D4AF37]">{list.length}</span></h2>
              <ul className="space-y-2">
                {shown.map((e, i) => (
                  <li key={cat + i} className="flex items-center gap-2 rounded-2xl border border-white/10 bg-[#141414] p-3 hover:border-[#D4AF37]/50">
                    <a href={e.href} className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{e.title}{e.level && <span className="ml-2 text-[10px] font-black text-[#D4AF37]">{e.level}</span>}</span>
                      {e.sub && <span className="line-clamp-2 block text-sm text-white/55">{e.sub}</span>}
                    </a>
                    {e.say && <Say text={e.say} />}
                  </li>
                ))}
              </ul>
              {list.length > shown.length && <button onClick={() => setAll(cat)} className="mt-2 min-h-10 text-sm font-bold text-[#F5D77A] underline">+{list.length - shown.length}</button>}
            </section>
          );
        })}
      </div>
    </div>
  );
}
