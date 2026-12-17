// ===== Universal search (/search) =====
// One index over grammar, lessons, irregular verbs, the Vocabulary Universe (incl. idioms, phrasal verbs, categories),
// texts, dialogues and writing tasks. Every result links to real content. Recent searches are stored on this device only.
import { useEffect, useMemo, useState } from 'react';
import { GRAMMAR, topicById } from '../data/grammar';
import { LESSONS } from '../data/course';
import { VERBS } from '../data/verbs';
import { READING, DIALOGUES, WRITING } from '../data/skills';
import { meaning } from '../lib/verbs';
import { useUniverse, L, type Universe } from '../lib/vocab';
import { Say } from '../components/ui';
import { cx } from '../lib/util';
import { t } from '../i18n';

type Cat = 'word' | 'idiom' | 'phrasal' | 'category' | 'grammar' | 'verb' | 'lesson' | 'text' | 'dialogue' | 'writing';
interface Entry { cat: Cat; title: string; sub: string; href: string; hay: string; head: string; say?: string; level?: string; id?: string }

const fold = (s: string) => s.toLowerCase().replace(/[’'ʼ`]/g, '').replace(/ё/g, 'е').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Index of already-localized data, so search works in the interface language and in English. */
function buildIndex(u: Universe | null): Entry[] {
  const out: Entry[] = [];
  const add = (e: Omit<Entry, 'hay' | 'head'>, extra: (string | undefined)[] = []) => out.push({ ...e, head: fold(e.title), hay: fold([e.title, e.sub, ...extra].filter(Boolean).join(' ')) });
  for (const g of GRAMMAR) add({ cat: 'grammar', title: g.title, sub: g.summary, href: `/topic-${g.id}`, level: g.level, id: g.id }, [g.group, g.simple, ...g.formulas.map(f => f.f), ...g.examples.map(e => e.en)]);
  for (const l of LESSONS) add({ cat: 'lesson', title: l.title, sub: l.goal, href: `/lesson-${l.id}`, level: l.level }, (l.phrases ?? []).map(p => `${p.en} ${p.uk}`));
  for (const v of VERBS) add({ cat: 'verb', title: `${v.base} – ${v.past} – ${v.pp}`, sub: meaning(v), href: '/verbs', say: v.base, level: v.level }, [v.ex.en]);
  if (u) {
    for (const c of u.cats) add({ cat: 'category', title: `${c.icon} ${L(c.title)}`, sub: t('search.cat_count', { n: u.items.filter(i => i.cat === c.id).length }), href: `/dict?cat=${c.id}` }, [c.title.uk, c.title.ru, c.title.en]);
    for (const w of u.items) {
      const cat: Cat = w.cat === 'idioms' ? 'idiom' : w.cat === 'phrasal' ? 'phrasal' : 'word';
      add({ cat, title: w.en, sub: w.tr, href: `/dict?w=${encodeURIComponent(w.id)}`, say: w.en, level: w.level }, [w.alt?.uk, w.alt?.ru, w.def, ...w.syn, ...w.coll, ...w.ex.map(x => x.en)]);
    }
  }
  for (const r of READING) add({ cat: 'text', title: r.title, sub: r.paras[0]?.[0] ?? '', href: `/text-${r.id}`, level: r.level }, r.paras.map(p => p.join(' ')));
  for (const d of DIALOGUES) add({ cat: 'dialogue', title: d.title, sub: d.situation, href: '/listening', level: d.level }, d.lines.map(l => `${l.en} ${l.uk}`));
  for (const w of WRITING) add({ cat: 'writing', title: w.title, sub: w.task, href: `/write-${w.id}`, level: w.level });
  return out;
}

const ORDER: Cat[] = ['word', 'grammar', 'idiom', 'phrasal', 'verb', 'category', 'lesson', 'text', 'dialogue', 'writing'];
const FILTERS: (Cat | 'all')[] = ['all', 'word', 'grammar', 'idiom', 'phrasal', 'verb', 'lesson', 'text'];
const RECENT_KEY = 'em-recent-search';
const loadRecent = (): string[] => { try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]').slice(0, 8); } catch { return []; } };
const saveRecent = (q: string) => { try { const v = q.trim(); if (v.length < 2) return; localStorage.setItem(RECENT_KEY, JSON.stringify([v, ...loadRecent().filter(x => x.toLowerCase() !== v.toLowerCase())].slice(0, 8))); } catch { /* */ } };
const SUGGEST = ['Present Perfect', 'make', 'phrasal verbs', 'idioms', 'have to', 'travel', 'if', 'business'];

export function Search() {
  const u = useUniverse();
  const index = useMemo(() => buildIndex(u), [u]);
  const [q, setQ] = useState(() => new URLSearchParams(location.search).get('q') ?? '');
  const [f, setF] = useState<Cat | 'all'>('all');
  const [all, setAll] = useState<Cat | null>(null);
  const [recent, setRecent] = useState(loadRecent);
  const res = useMemo(() => {
    const terms = fold(q).split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    const head = terms.join(' ');
    return index.filter(e => terms.every(x => e.hay.includes(x)))
      .map(e => ({ e, score: e.head === head ? 0 : e.head.startsWith(head) ? 1 : e.head.includes(head) ? 2 : fold(e.sub).includes(head) ? 3 : 4 }))
      .sort((a, b) => a.score - b.score).map(x => x.e);
  }, [q, index]);
  // remember a query once the user has paused on it with results
  useEffect(() => { if (!res.length) return; const id = setTimeout(() => { saveRecent(q); setRecent(loadRecent()); }, 1500); return () => clearTimeout(id); }, [q, res.length]);
  const update = (v: string) => { setQ(v); setAll(null); const url = new URL(location.href); if (v) url.searchParams.set('q', v); else url.searchParams.delete('q'); history.replaceState(null, '', url); };
  const counts = useMemo(() => { const c: Partial<Record<Cat, number>> = {}; for (const e of res) c[e.cat] = (c[e.cat] ?? 0) + 1; return c; }, [res]);
  const fx: Cat | 'all' = f !== 'all' && !counts[f] ? 'all' : f; // фільтр без результатів для нового запиту → показати все
  const topGrammar = res[0]?.cat === 'grammar' && res[0].id ? topicById(res[0].id) : undefined;
  const related = (topGrammar?.related ?? []).map(id => topicById(id)).filter(Boolean);

  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[.3em] text-[#D4AF37]">{t('search.kicker')}</p>
      <h1 className="font-display text-4xl font-black">{t('search.title')}</h1>
      <p className="mb-4 mt-1 max-w-2xl text-white/60">{t('search.hint')}</p>
      <input value={q} onChange={e => update(e.target.value)} placeholder={t('search.placeholder')} aria-label={t('search.title')} autoFocus type="search"
        className="mb-3 min-h-12 w-full rounded-2xl border border-[#D4AF37]/40 bg-[#141414] px-4 text-lg outline-none focus:border-[#F5D77A]" />

      {!q.trim() && (
        <div className="space-y-4">
          {recent.length > 0 && (
            <section><div className="mb-2 flex items-center justify-between"><h2 className="text-xs font-black uppercase tracking-[.25em] text-[#D4AF37]">{t('search.recent')}</h2>
              <button onClick={() => { try { localStorage.removeItem(RECENT_KEY); } catch { /* */ } setRecent([]); }} className="min-h-9 text-xs text-white/45 underline">{t('search.clear_recent')}</button></div>
              <div className="flex flex-wrap gap-2">{recent.map(r => <button key={r} onClick={() => update(r)} className="min-h-10 rounded-full border border-white/15 px-3 text-sm">🕘 {r}</button>)}</div></section>
          )}
          <section><h2 className="mb-2 text-xs font-black uppercase tracking-[.25em] text-[#D4AF37]">{t('search.try')}</h2>
            <div className="flex flex-wrap gap-2">{SUGGEST.map(s => <button key={s} onClick={() => update(s)} className="min-h-10 rounded-full border border-[#D4AF37]/40 px-3 text-sm text-[#F5D77A]">{s}</button>)}</div></section>
        </div>
      )}

      {q.trim() && (
        <>
          <div className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label={t('search.filter')}>
            {FILTERS.map(k => {
              const n = k === 'all' ? res.length : counts[k] ?? 0;
              if (k !== 'all' && !n) return null;
              return <button key={k} onClick={() => { setF(k); setAll(null); }} aria-pressed={fx === k} className={cx('min-h-10 shrink-0 rounded-full border px-3 text-sm font-bold', fx === k ? 'border-[#F5D77A] bg-[#D4AF37] text-black' : 'border-white/15 text-white/70')}>{k === 'all' ? t('search.all') : t(`search.cat_${k}`)} · {n}</button>;
            })}
          </div>
          <p className="mb-3 text-sm text-white/50" aria-live="polite">{res.length ? t('search.results', { n: res.length }) : t('search.none')}{!u && ` · ${t('search.loading_words')}`}</p>
          {related.length > 0 && fx === 'all' && (
            <div className="mb-4 rounded-2xl border border-[#D4AF37]/30 bg-[#D4AF37]/5 p-3"><p className="mb-2 text-xs font-black uppercase tracking-widest text-[#D4AF37]">{t('search.related', { title: topGrammar!.title })}</p>
              <div className="flex flex-wrap gap-2">{related.map(r => <a key={r!.id} href={`/topic-${r!.id}`} className="min-h-9 rounded-full border border-[#D4AF37]/40 px-3 py-1.5 text-sm text-[#F5D77A]">{r!.title}</a>)}</div></div>
          )}
        </>
      )}

      <div className="space-y-6">
        {ORDER.filter(c => fx === 'all' || fx === c).map(cat => {
          const list = res.filter(e => e.cat === cat);
          if (!list.length) return null;
          const shown = all === cat || fx === cat ? list.slice(0, 100) : list.slice(0, 6);
          return (
            <section key={cat}>
              <h2 className="mb-2 flex items-center justify-between text-lg font-black"><span>{t(`search.cat_${cat}`)}</span><span className="text-sm font-bold text-[#D4AF37]">{list.length}</span></h2>
              <ul className="space-y-2">
                {shown.map((e, i) => (
                  <li key={cat + i} className="flex items-center gap-2 rounded-2xl border border-white/10 bg-[#141414] p-3 hover:border-[#D4AF37]/50">
                    <a href={e.href} onClick={() => saveRecent(q)} className="min-w-0 flex-1">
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
