// ===== Vocabulary Universe (/dict) =====
// Explore 30 categories A0–C2, personal dictionary (favourites, recently learned, difficult), flashcards,
// quizzes (validated answers via the shared Runner) and spaced-repetition review. All lists come from stored progress.
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useData, toggleWord, reviewWord, isLearned, today, toggleFav, addWords } from '../lib/store';
import { useUniverse, L, isFav, favIds, recentlyLearned, difficult, dueIds, progressOf, searchItems, type VItem, type Universe } from '../lib/vocab';
import { LEVELS, type Level, type Exercise } from '../types';
import { Card, Btn, Say, Tabs, Empty } from '../components/ui';
import { Runner } from '../components/Exercises';
import { cx, shuffle } from '../lib/util';
import { t } from '../i18n';

type Tab = 'explore' | 'mine' | 'review';
const PAGE = 40;
const qs = () => new URLSearchParams(location.search);
function setQs(k: string, v: string | null) {
  const u = new URL(location.href);
  if (v) u.searchParams.set(k, v); else u.searchParams.delete(k);
  history.replaceState(null, '', u);
}

export function Dictionary() {
  const u = useUniverse();
  const d = useData();
  const due = dueIds(d).length;
  const [tab, setTab] = useState<Tab>(() => (qs().get('tab') as Tab) || (due && !qs().get('q') && !qs().get('cat') && !qs().get('w') ? 'review' : 'explore'));
  const [open, setOpen] = useState<string | null>(() => qs().get('w'));
  const show = (id: string | null) => { setOpen(id); setQs('w', id); };
  if (!u) return <p className="py-20 text-center text-white/50" role="status">{t('vu.loading')}</p>;
  const item = open ? u.byId.get(open) : undefined;
  return (
    <div>
      <Hero u={u} />
      <Tabs value={tab} onChange={v => { setTab(v); setQs('tab', v); }} items={[['explore', t('vu.tab_explore')], ['mine', t('vu.tab_mine', { n: Object.keys(d.words).length })], ['review', t('vu.tab_review', { v0: due ? ` · ${due}` : '' })]]} />
      {tab === 'explore' && <Explore u={u} onOpen={show} />}
      {tab === 'mine' && <Mine u={u} onOpen={show} goReview={() => setTab('review')} />}
      {tab === 'review' && <Review u={u} />}
      {item && <Detail w={item} u={u} onClose={() => show(null)} />}
    </div>
  );
}

function Hero({ u }: { u: Universe }) {
  const d = useData();
  const p = progressOf(d, u.items);
  return (
    <section className="clip-hud hud-grid relative mb-5 overflow-hidden border border-[#D4AF37]/40 bg-gradient-to-br from-[#1c1505] to-[#080808] p-5 sm:p-6">
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#D4AF37]/20 blur-3xl" />
      <p className="text-xs font-bold uppercase tracking-[.3em] text-[#D4AF37]">{t('vu.kicker')}</p>
      <h1 className="font-display text-3xl font-black sm:text-4xl">{t('vu.title')}</h1>
      <p className="mt-1 max-w-2xl text-white/65">{t('vu.subtitle', { n: u.items.length, c: u.cats.length })}</p>
      <div className="mt-4 grid max-w-xl grid-cols-3 gap-2">
        {([[t('vu.stat_words'), u.items.length], [t('vu.stat_saved'), p.saved], [t('vu.stat_learned'), p.learned]] as [string, number][]).map(([k, v]) => (
          <div key={k} className="rounded-xl border border-white/10 bg-black/40 p-3"><p className="truncate text-[10px] font-black uppercase tracking-widest text-[#D4AF37]">{k}</p><p className="font-display text-2xl font-black tabular-nums">{v}</p></div>
        ))}
      </div>
    </section>
  );
}

// ---------------- Explore ----------------
function Explore({ u, onOpen }: { u: Universe; onOpen: (id: string) => void }) {
  const d = useData();
  const [q, setQ] = useState(() => qs().get('q') ?? '');
  const [lvl, setLvl] = useState<Level | ''>(() => (qs().get('lvl') as Level) || '');
  const [cat, setCat] = useState(() => qs().get('cat') ?? '');
  const [mode, setMode] = useState<null | 'cards' | 'quiz'>(null);
  const [n, setN] = useState(PAGE);
  useEffect(() => setN(PAGE), [q, lvl, cat]);
  const list = useMemo(() => searchItems(u.items.filter(i => (!lvl || i.level === lvl) && (!cat || i.cat === cat)), q), [u, q, lvl, cat]);
  const c = u.cats.find(x => x.id === cat);
  const browsing = !!(q.trim() || cat || lvl);

  if (mode && list.length) return mode === 'cards'
    ? <Flashcards items={list} onExit={() => setMode(null)} title={c ? L(c.title) : t('vu.all_words')} />
    : <Quiz items={list} pool={u.items} topic={cat || 'mixed'} onExit={() => setMode(null)} />;

  return (
    <div>
      <input value={q} onChange={e => { setQ(e.target.value); setQs('q', e.target.value || null); }} type="search" placeholder={t('vu.search_ph')} aria-label={t('vu.search_ph')}
        className="mb-3 min-h-12 w-full rounded-2xl border border-[#D4AF37]/40 bg-[#141414] px-4 text-base outline-none focus:border-[#F5D77A]" />
      <div className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label={t('vu.level')}>
        {(['', ...LEVELS] as (Level | '')[]).map(l => (
          <button key={l || 'all'} onClick={() => { setLvl(l); setQs('lvl', l || null); }} aria-pressed={lvl === l}
            className={cx('min-h-10 shrink-0 rounded-full border px-4 text-sm font-bold', lvl === l ? 'border-[#F5D77A] bg-[#D4AF37] text-black' : 'border-white/15 text-white/70')}>
            {l || t('vu.all_levels')}{l && <span className="ml-1 text-[10px] opacity-70">{u.items.filter(i => i.level === l).length}</span>}
          </button>
        ))}
      </div>

      {cat && c && (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 p-3">
          <span className="text-2xl">{c.icon}</span>
          <div className="min-w-0 flex-1"><p className="font-black">{L(c.title)}</p><Prog d={progressOf(d, list)} /></div>
          <button onClick={() => { setCat(''); setQs('cat', null); }} className="min-h-10 px-2 text-sm text-white/60 underline">{t('vu.all_categories')}</button>
        </div>
      )}

      {!cat && !q.trim() && (
        <div className="mb-6 space-y-5">
          {(Object.keys(u.groups) as (keyof Universe['groups'])[]).map(g => (
            <section key={g}>
              <h2 className="mb-2 text-xs font-black uppercase tracking-[.25em] text-[#D4AF37]">{L(u.groups[g])}</h2>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                {u.cats.filter(x => x.group === g).map(x => {
                  const items = u.items.filter(i => i.cat === x.id && (!lvl || i.level === lvl));
                  const p = progressOf(d, items);
                  const lv = [...new Set(items.map(i => i.level))].sort();
                  return (
                    <button key={x.id} onClick={() => { setCat(x.id); setQs('cat', x.id); }} disabled={!items.length}
                      className="min-h-24 rounded-2xl border border-white/10 bg-[#141414] p-3 text-left transition hover:border-[#D4AF37]/50 disabled:opacity-40">
                      <span className="text-2xl">{x.icon}</span>
                      <span className="block truncate text-sm font-bold">{L(x.title)}</span>
                      <span className="mt-1 block h-1 overflow-hidden rounded-full bg-white/10"><span className="block h-full bg-[#D4AF37]" style={{ width: `${p.total ? (p.saved / p.total) * 100 : 0}%` }} /></span>
                      <span className="text-[11px] text-white/50">{items.length} · {lv.length ? (lv.length > 1 ? `${lv[0]}–${lv[lv.length - 1]}` : lv[0]) : '—'}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {browsing && (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <p className="mr-auto text-sm text-white/55" aria-live="polite">{list.length ? t('vu.found', { n: list.length }) : t('vu.none')}</p>
            {list.length >= 4 && <Btn kind="soft" onClick={() => setMode('quiz')}>{t('vu.quiz')}</Btn>}
            {list.length > 0 && <Btn kind="soft" onClick={() => setMode('cards')}>{t('vu.flashcards')}</Btn>}
            {list.length > 0 && list.some(i => !d.words[i.id]) && list.length <= 60 && <Btn kind="ghost" onClick={() => addWords(list.map(i => i.id))}>{t('vu.add_all')}</Btn>}
          </div>
          {list.length === 0 ? <Empty title={t('vu.none')} text={t('vu.none_hint')} /> : (
            <>
              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">{list.slice(0, n).map(w => <Row key={w.id} w={w} onOpen={onOpen} />)}</div>
              {list.length > n && <Btn kind="ghost" className="mt-4 w-full" onClick={() => setN(n + PAGE)}>{t('vu.more', { n: list.length - n })}</Btn>}
            </>
          )}
        </>
      )}
    </div>
  );
}

const Prog = ({ d }: { d: { total: number; saved: number; learned: number } }) =>
  <p className="text-xs text-white/55">{t('vu.progress', { saved: d.saved, learned: d.learned, total: d.total })}</p>;

function LevelTag({ l }: { l: string }) {
  return <span className="rounded-md border border-[#D4AF37]/40 px-1.5 text-[10px] font-black text-[#F5D77A]">{l}</span>;
}

function Row({ w, onOpen }: { w: VItem; onOpen: (id: string) => void }) {
  const d = useData();
  const s = d.words[w.id];
  return (
    <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-[#141414] p-2.5 pl-3">
      <button onClick={() => onOpen(w.id)} className="min-w-0 flex-1 text-left" aria-label={`${w.en} — ${t('vu.details')}`}>
        <span className="flex items-center gap-2"><span className="truncate font-bold">{w.en}</span><LevelTag l={w.level} />{s && isLearned(s.box) && <span className="text-xs text-emerald-400" title={t('vu.learned')}>✓</span>}</span>
        <span className="block truncate text-sm text-white/60">{w.tr}</span>
      </button>
      <Say text={w.en} className="!min-h-10 !min-w-10" />
      <FavBtn id={w.id} />
      <button onClick={() => toggleWord(w.id)} aria-pressed={!!s} aria-label={s ? t('vu.remove') : t('vu.add')}
        className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-xl text-lg font-black', s ? 'bg-gradient-to-b from-[#F5D77A] to-[#D4AF37] text-black' : 'border border-[#D4AF37]/40 text-[#F5D77A]')}>{s ? '✓' : '+'}</button>
    </div>
  );
}

function FavBtn({ id }: { id: string }) {
  const d = useData();
  const on = isFav(d, id);
  return <button onClick={() => toggleFav(id)} aria-pressed={on} aria-label={on ? t('vu.unfav') : t('vu.fav')}
    className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-xl text-lg', on ? 'text-[#F5D77A]' : 'text-white/30')}>{on ? '★' : '☆'}</button>;
}

// ---------------- Detail sheet ----------------
function Detail({ w, u, onClose }: { w: VItem; u: Universe; onClose: () => void }) {
  const d = useData();
  const s = d.words[w.id];
  const c = u.cats.find(x => x.id === w.cat);
  const related = u.items.filter(i => i.id !== w.id && (w.syn.includes(i.en) || w.ant.includes(i.en) || w.family.includes(i.en) || i.syn.includes(w.en))).slice(0, 6);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [onClose]);
  const Line = ({ k, v }: { k: string; v: ReactNode }) => <div className="flex gap-3 border-t border-white/5 py-2 text-sm"><span className="w-28 shrink-0 text-white/45">{k}</span><span className="min-w-0 flex-1">{v}</span></div>;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center" onClick={onClose} role="dialog" aria-modal="true" aria-label={w.en}>
      <div className="fx-toast max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[#D4AF37]/40 bg-[#101010] p-5 [overflow-wrap:anywhere] sm:rounded-3xl" style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }} onClick={e => e.stopPropagation()}>
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-widest text-[#D4AF37]">{c ? `${c.icon} ${L(c.title)}` : ''}</p>
            <h2 className="font-display text-3xl font-black">{w.en}</h2>
            <p className="text-white/60">[{w.ipa}]{w.pos && <> · <i>{t(`vu.pos_${w.pos.replace(' ', '_')}`)}</i></>} · <LevelTag l={w.level} /></p>
          </div>
          <button onClick={onClose} className="grid h-11 w-11 place-items-center rounded-xl border border-white/15 text-xl" aria-label={t('vu.close')}>×</button>
        </div>
        <div className="mt-3 flex gap-2"><Say text={w.en} label={t('vu.listen')} /><FavBtn id={w.id} />
          <Btn kind={s ? 'soft' : 'main'} className="flex-1" onClick={() => toggleWord(w.id)}>{s ? t('vu.in_dictionary') : t('vu.add_dictionary')}</Btn></div>

        <p className="mt-4 text-xl font-bold text-[#F5D77A]">{w.tr}</p>
        {w.def && w.tr !== w.def && <p className="mt-1 text-white/80"><span className="text-white/45">EN: </span>{w.def}</p>}
        {w.alt && <p className="mt-1 text-sm text-white/55">🇺🇦 {w.alt.uk} · 🇷🇺 {w.alt.ru}</p>}

        {w.ex.map((x, i) => (
          <div key={i} className="mt-3 rounded-xl bg-white/5 p-3">
            <div className="flex items-center gap-1"><p className="flex-1 font-semibold">{x.en}</p><Say text={x.en} className="!min-h-9 !min-w-9" /></div>
            {x.tr && <p className="text-sm text-white/60">{x.tr}</p>}
          </div>
        ))}

        {w.senses.length > 0 && (
          <div className="mt-4"><p className="mb-1 text-xs font-black uppercase tracking-widest text-[#D4AF37]">{t('vu.other_meanings')}</p>
            {w.senses.map((m, i) => (
              <div key={i} className="mt-2 rounded-xl border border-white/10 p-3">
                <p className="font-bold">{i + 2}. {m.tr}</p>{m.tr !== m.def && <p className="text-sm text-white/60">{m.def}</p>}
                {m.ex && <p className="mt-1 text-sm"><b>{m.ex.en}</b>{m.ex.tr && <span className="text-white/55"> — {m.ex.tr}</span>}</p>}
              </div>
            ))}
          </div>
        )}

        <div className="mt-4">
          {w.syn.length > 0 && <Line k={t('vu.synonyms')} v={w.syn.join(', ')} />}
          {w.ant.length > 0 && <Line k={t('vu.antonyms')} v={w.ant.join(', ')} />}
          {w.family.length > 0 && <Line k={t('vu.family')} v={w.family.join(', ')} />}
          {w.coll.length > 0 && <Line k={t('vu.collocations')} v={w.coll.join(' · ')} />}
          {w.plural && <Line k={t('vu.plural')} v={w.plural} />}
          {(w.us || w.gb) && <Line k="🇬🇧 / 🇺🇸" v={w.us ? `🇬🇧 ${w.en} · 🇺🇸 ${w.us}` : `🇺🇸 ${w.en} · 🇬🇧 ${w.gb}`} />}
          {w.tags.length > 0 && <Line k={t('vu.usage')} v={<span className="flex flex-wrap gap-1">{w.tags.map(x => <span key={x} className="rounded-full border border-white/15 px-2 text-xs">{t(`vu.tag_${x}`)}</span>)}</span>} />}
          {s && <Line k={t('vu.your_progress')} v={<>{[1, 2, 3].map(i => <span key={i} className={i <= s.box ? 'text-[#F5D77A]' : 'text-white/15'}>◆</span>)} {isLearned(s.box) ? t('vu.learned') : t('vu.next_review', { date: s.due })}{(s.miss ?? 0) > 0 && ` · ${t('vu.misses', { n: s.miss! })}`}</>} />}
        </div>
        {related.length > 0 && <div className="mt-3"><p className="mb-1 text-xs font-black uppercase tracking-widest text-[#D4AF37]">{t('vu.related')}</p><div className="flex flex-wrap gap-2">{related.map(r => <a key={r.id} href={`/dict?w=${encodeURIComponent(r.id)}`} className="min-h-9 rounded-full border border-[#D4AF37]/40 px-3 py-1.5 text-sm text-[#F5D77A]">{r.en}</a>)}</div></div>}
        <p className="mt-4 text-[11px] text-white/35">{t(`vu.status_${w.status}`)} · {w.source}</p>
      </div>
    </div>
  );
}

// ---------------- My dictionary ----------------
type MineView = 'saved' | 'fav' | 'recent' | 'hard';
function Mine({ u, onOpen, goReview }: { u: Universe; onOpen: (id: string) => void; goReview: () => void }) {
  const d = useData();
  const [v, setV] = useState<MineView>('saved');
  const ids = { saved: Object.keys(d.words).sort((a, b) => d.words[b].added.localeCompare(d.words[a].added)), fav: favIds(d), recent: recentlyLearned(d), hard: difficult(d) };
  const list = ids[v].map(id => u.byId.get(id)).filter((x): x is VItem => !!x);
  const learned = Object.values(d.words).filter(w => isLearned(w.box)).length;
  const [mode, setMode] = useState<null | 'cards' | 'quiz'>(null);
  if (mode && list.length) return mode === 'cards' ? <Flashcards items={list} title={t(`vu.mine_${v}`)} onExit={() => setMode(null)} /> : <Quiz items={list} pool={u.items} topic="mine" onExit={() => setMode(null)} />;
  return (
    <div>
      <div className="mb-3 grid grid-cols-3 gap-2 text-center">
        {([[t('vu.stat_saved'), Object.keys(d.words).length], [t('vu.stat_learned'), learned], [t('vu.stat_due'), dueIds(d).length]] as [string, number][]).map(([k, n]) => (
          <div key={k} className="rounded-xl border border-white/10 bg-[#141414] p-2"><p className="truncate text-[10px] font-black uppercase tracking-widest text-white/50">{k}</p><p className="font-display text-xl font-black">{n}</p></div>
        ))}
      </div>
      <div className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
        {(['saved', 'fav', 'recent', 'hard'] as MineView[]).map(k => (
          <button key={k} onClick={() => setV(k)} aria-pressed={v === k} className={cx('min-h-10 shrink-0 rounded-full border px-4 text-sm font-bold', v === k ? 'border-[#F5D77A] bg-[#D4AF37] text-black' : 'border-white/15 text-white/70')}>{t(`vu.mine_${k}`)} · {ids[k].length}</button>
        ))}
      </div>
      {list.length === 0 ? <Empty title={t(`vu.empty_${v}`)} text={t(`vu.empty_${v}_hint`)} /> : (
        <>
          <div className="mb-3 flex flex-wrap gap-2">
            {dueIds(d).length > 0 && <Btn onClick={goReview}>{t('vu.review_now')}</Btn>}
            <Btn kind="soft" onClick={() => setMode('cards')}>{t('vu.flashcards')}</Btn>
            {list.length >= 4 && <Btn kind="soft" onClick={() => setMode('quiz')}>{t('vu.quiz')}</Btn>}
          </div>
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">{list.map(w => <Row key={w.id} w={w} onOpen={onOpen} />)}</div>
        </>
      )}
    </div>
  );
}

// ---------------- Flashcards (study, no XP) ----------------
function Flashcards({ items, title, onExit }: { items: VItem[]; title: string; onExit: () => void }) {
  const d = useData();
  const [deck] = useState(() => shuffle(items).slice(0, 30));
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [dir, setDir] = useState<'en' | 'tr'>('en');
  const w = deck[i];
  if (!w) return <Empty title={t('vu.cards_done')} text={t('vu.cards_done_hint', { n: deck.length })} action={<Btn onClick={onExit}>{t('vu.back')}</Btn>} />;
  const go = (k: number) => { setFlip(false); setI(k); };
  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-3 flex items-center gap-2 text-sm text-white/55">
        <button onClick={onExit} className="min-h-10 underline">← {t('vu.back')}</button>
        <span className="flex-1 truncate text-center">{title} · {i + 1}/{deck.length}</span>
        <button className="min-h-10 font-bold text-[#F5D77A]" onClick={() => { setDir(x => (x === 'en' ? 'tr' : 'en')); setFlip(false); }}>{dir === 'en' ? 'EN → ★' : '★ → EN'} ⇄</button>
      </div>
      <button onClick={() => setFlip(f => !f)} aria-live="polite" className="block min-h-64 w-full rounded-[2rem] border border-[#D4AF37]/40 bg-gradient-to-br from-[#231a06] to-[#080808] p-6 text-center [overflow-wrap:anywhere]">
        <p className="text-3xl font-black">{dir === 'en' ? w.en : w.tr}</p>
        {dir === 'en' && <p className="mt-1 text-white/60">[{w.ipa}]</p>}
        {flip ? (
          <div className="mt-5 border-t border-white/15 pt-4">
            <p className="text-2xl font-bold text-[#F5D77A]">{dir === 'en' ? w.tr : w.en}</p>
            {w.ex[0] && <p className="mt-3 italic text-white/85">{w.ex[0].en}</p>}
            {w.ex[0]?.tr && <p className="text-sm text-white/60">{w.ex[0].tr}</p>}
          </div>
        ) : <p className="mt-8 text-white/55">{t('vu.tap_to_flip')}</p>}
      </button>
      <div className="mt-3 flex items-center justify-center gap-2"><Say text={w.en} label={t('vu.listen')} /><FavBtn id={w.id} />
        <Btn kind={d.words[w.id] ? 'soft' : 'ghost'} onClick={() => toggleWord(w.id)}>{d.words[w.id] ? t('vu.in_dictionary') : t('vu.add_dictionary')}</Btn></div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Btn kind="ghost" disabled={i === 0} onClick={() => go(i - 1)}>← {t('vu.prev')}</Btn>
        <Btn onClick={() => go(i + 1)}>{i + 1 >= deck.length ? t('vu.finish') : t('vu.next')} →</Btn>
      </div>
    </div>
  );
}

// ---------------- Quiz (validated answers; uses the shared exercise Runner → topic accuracy + XP like other practice) ----------------
export function buildQuiz(items: VItem[], pool: VItem[], topic: string, n = 10): (Exercise & { topic: string })[] {
  return shuffle(items).slice(0, n).map((w, k) => {
    const others = shuffle(pool.filter(o => o.id !== w.id && o.tr !== w.tr && (o.cat === w.cat || o.level === w.level))).map(o => o.tr);
    const opts = shuffle([w.tr, ...[...new Set(others)].slice(0, 3)]);
    if (k % 2 === 1) {
      const ens = shuffle([w.en, ...[...new Set(pool.filter(o => o.id !== w.id && o.cat === w.cat && o.en !== w.en).map(o => o.en))].slice(0, 3)]);
      return { t: 'choice', q: `${w.tr} → ?`, o: ens, a: ens.indexOf(w.en), why: `${w.en} — ${w.tr}`, topic: `vocab:${topic}` };
    }
    return { t: 'choice', q: w.en, o: opts, a: opts.indexOf(w.tr), why: `${w.en} [${w.ipa}] — ${w.tr}${w.ex[0] ? `. ${w.ex[0].en}` : ''}`, topic: `vocab:${topic}` };
  });
}
function Quiz({ items, pool, topic, onExit }: { items: VItem[]; pool: VItem[]; topic: string; onExit: () => void }) {
  const [qz] = useState(() => buildQuiz(items, pool, topic));
  return (
    <div className="mx-auto max-w-2xl">
      <button onClick={onExit} className="mb-3 min-h-10 text-sm text-white/55 underline">← {t('vu.back')}</button>
      <Runner items={qz} onExit={onExit} finishLabel={t('vu.back')} />
    </div>
  );
}

// ---------------- Spaced-repetition review (existing Leitner boxes) ----------------
function Review({ u }: { u: Universe }) {
  const d = useData();
  const queue = useMemo(() => dueIds(d).filter(id => u.byId.has(id)), []); // fixed for the session
  const [i, setI] = useState(0);
  const [show, setShow] = useState(false);
  const [stats, setStats] = useState({ ok: 0, bad: 0 });
  if (!Object.keys(d.words).length) return <Empty title={t('vu.review_empty')} text={t('vu.review_empty_hint')} />;
  if (!queue.length || i >= queue.length) return <Empty title={queue.length ? t('vu.review_done') : t('vu.review_none')} text={queue.length ? t('vu.review_done_hint', { ok: stats.ok, bad: stats.bad }) : t('vu.review_none_hint')} />;
  const w = u.byId.get(queue[i])!;
  const answer = (ok: boolean) => { reviewWord(w.id, ok); setStats(s => ({ ok: s.ok + +ok, bad: s.bad + +!ok })); setShow(false); setI(i + 1); };
  return (
    <div className="mx-auto max-w-lg">
      <p className="mb-3 text-center text-sm text-white/55">{i + 1} / {queue.length}</p>
      <button onClick={() => setShow(true)} className="block min-h-64 w-full rounded-[2rem] border border-[#D4AF37]/40 bg-gradient-to-br from-[#231a06] to-[#080808] p-6 text-center [overflow-wrap:anywhere]">
        <p className="text-4xl font-black">{w.en}</p>
        <p className="mt-1 text-white/60">[{w.ipa}]</p>
        {show ? (
          <div className="mt-6 border-t border-white/15 pt-5">
            <p className="text-2xl font-bold text-[#F5D77A]">{w.tr}</p>
            {w.ex[0] && <p className="mt-3 italic text-white/85">{w.ex[0].en}</p>}
            {w.ex[0]?.tr && <p className="text-sm text-white/60">{w.ex[0].tr}</p>}
          </div>
        ) : <p className="mt-8 text-white/55">{t('vu.recall_hint')}</p>}
      </button>
      <div className="mt-3 flex justify-center"><Say text={w.en} label={t('vu.listen')} /></div>
      {show && <div className="mt-4 grid grid-cols-2 gap-3"><Btn kind="bad" onClick={() => answer(false)}>{t('vu.still_learning')}</Btn><Btn kind="ok" onClick={() => answer(true)}>{t('vu.i_know')}</Btn></div>}
      <p className="mt-4 text-center text-xs text-white/40">{t('vu.srs_note', { date: today() })}</p>
    </div>
  );
}
