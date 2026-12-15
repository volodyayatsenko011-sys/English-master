import { useMemo, useState, type ReactNode } from 'react';
import { useData, toggleWord, reviewWord, isLearned, today } from '../lib/store';
import { WORDS, CATEGORIES, wordById } from '../data/vocab';
import type { Word } from '../types';
import { Card, Btn, Pill, Say, Tabs, Empty } from '../components/ui';
import { cx } from '../lib/util';
import { t } from '../i18n';

export function Dictionary() {
  const d = useData();
  const due = Object.entries(d.words).filter(([, w]) => w.due <= today()).length;
  const [tab, setTab] = useState<'all' | 'mine' | 'review'>(due ? 'review' : 'all');
  return (
    <div>
      <CollectionHero />
      <Tabs value={tab} onChange={setTab} items={[['all', t('dictionary.usi_kartky')], ['mine', t('dictionary.moia_kolektsiia', { length: Object.keys(d.words).length })], ['review', t('dictionary.povtorennia', { v0: due ? ` · ${due}` : '' })]]} />
      {tab === 'all' && <AllWords />}
      {tab === 'mine' && <MyWords goReview={() => setTab('review')} />}
      {tab === 'review' && <Review />}
    </div>
  );
}

/** Рідкісність картки слова — за рівнем (A0 звичайна, A1 рідкісна). */
const RAR: Record<string, { name: string; color: string }> = { A0: { name: t('dictionary.zvychaina'), color: '#B9B9B9' }, A1: { name: t('dictionary.ridkisna'), color: '#6EC1FF' } };

function CollectionHero() {
  const d = useData();
  const saved = Object.keys(d.words).length;
  const learned = Object.values(d.words).filter(w => isLearned(w.box)).length;
  return (
    <section className="clip-hud hud-grid relative mb-5 overflow-hidden border border-[#D4AF37]/40 bg-gradient-to-br from-[#1c1505] to-[#080808] p-6">
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#D4AF37]/20 blur-3xl" />
      <p className="text-xs font-bold uppercase tracking-[.3em] text-[#D4AF37]">{t('dictionary.slovnyk')}</p>
      <h1 className="font-display text-4xl font-black">{t('dictionary.kolektsiia_sliv')}</h1>
      <p className="mt-1 max-w-2xl text-white/65">{t('dictionary.zbyrai_kartky_sliv_knopka')}</p>
      <div className="mt-4 grid max-w-xl grid-cols-3 gap-2">
        {([[t('dictionary.zibrano'), saved, WORDS.length], [t('dictionary.vyvcheno'), learned, WORDS.length], [t('dictionary.kolektsii'), CATEGORIES.filter(c => WORDS.filter(w => w.cat === c.id).every(w => d.words[w.id])).length, CATEGORIES.length]] as const).map(([k, v, n]) => (
          <div key={k} className="rounded-xl border border-white/10 bg-black/40 p-3"><p className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37]">{k}</p><p className="font-display text-2xl font-black tabular-nums">{v}<span className="text-sm text-white/40">/{n}</span></p></div>
        ))}
      </div>
    </section>
  );
}

function WordCard({ w }: { w: Word }) {
  const d = useData();
  const saved = d.words[w.id];
  const r = RAR[w.level] ?? RAR.A0;
  return (
    <Card className="relative !p-4" >
      <span className="absolute right-4 top-3 text-[10px] font-black uppercase tracking-widest" style={{ color: r.color }}>{r.name}</span>
      <div className="flex items-start gap-2">
        <Say text={w.en} />
        <div className="min-w-0 flex-1">
          <p className="text-lg font-bold">{w.en} <span className="text-sm font-normal text-slate-500">[{w.ipa}]</span></p>
          <p className="text-slate-700 dark:text-slate-200">{w.uk}</p>
        </div>
        <button onClick={() => toggleWord(w.id)} aria-label={saved ? t('dictionary.prybraty_z_kolektsii') : t('dictionary.dodaty_v_kolektsiiu')}
          className={cx('mt-5 grid h-11 w-11 shrink-0 place-items-center rounded-xl text-lg font-bold transition', saved ? 'bg-gradient-to-b from-[#F5D77A] to-[#D4AF37] text-black' : 'border border-[#D4AF37]/40 text-[#F5D77A] hover:bg-[#D4AF37]/10')}>{saved ? '✓' : '+'}</button>
      </div>
      <div className="mt-2 rounded-xl bg-slate-50 p-2.5 text-sm dark:bg-white/5">
        <div className="flex items-center gap-1"><p className="font-semibold">{w.ex[0]}</p><Say text={w.ex[0]} className="!min-h-8 !min-w-8" /></div>
        {w.ex[1] && <p className="text-slate-600 dark:text-slate-400">{w.ex[1]}</p>}
      </div>
      {(w.syn.length > 0 || w.ant.length > 0) && (
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {w.syn.length > 0 && <p><span className="text-slate-500">{t('dictionary.synonimy')}</span> <b>{w.syn.join(', ')}</b></p>}
          {w.ant.length > 0 && <p><span className="text-slate-500">{t('dictionary.antonimy')}</span> <b>{w.ant.join(', ')}</b></p>}
        </div>
      )}
      {saved && <div className="mt-2 flex items-center gap-2 text-xs"><span className="flex gap-0.5">{[1, 2, 3].map(i => <span key={i} className={i <= saved.box ? 'text-[#F5D77A]' : 'text-white/15'}>◆</span>)}</span><span className="text-white/50">{isLearned(saved.box) ? t('dictionary.vyvcheno') : t('dictionary.zapam_iatovuvannia_3', { box: saved.box })}</span></div>}
    </Card>
  );
}

function AllWords() {
  const d = useData();
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const list = WORDS.filter(w => (cat === 'all' || w.cat === cat) &&
    (!q || w.en.toLowerCase().includes(q.toLowerCase()) || w.uk.toLowerCase().includes(q.toLowerCase())));
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-3">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder={t('dictionary.poshuk_anhliiskoiu_abo_ukrainskoiu')} aria-label={t('dictionary.poshuk_slova')}
          className="min-h-11 min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white px-4 text-base outline-none focus:border-violet-500 dark:border-white/10 dark:bg-white/5" />
      </div>
      <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5" role="group" aria-label={t('dictionary.kolektsii_2')}>
        <Chip on={cat === 'all'} onClick={() => setCat('all')}><span className="text-2xl">✦</span><span className="block font-bold">{t('dictionary.usi_kartky')}</span><span className="text-[11px] text-white/50">{Object.keys(d.words).length}/{WORDS.length}</span></Chip>
        {CATEGORIES.map(c => {
          const ws = WORDS.filter(w => w.cat === c.id);
          const got = ws.filter(w => d.words[w.id]).length;
          return (
            <Chip key={c.id} on={cat === c.id} onClick={() => setCat(c.id)}>
              <span className="text-2xl">{c.icon}</span><span className="block truncate font-bold">{c.title}</span>
              <span className="mt-1 block h-1 overflow-hidden rounded-full bg-white/10"><span className="block h-full bg-[#D4AF37]" style={{ width: `${(got / ws.length) * 100}%` }} /></span>
              <span className="text-[11px] text-white/50">{c.level} · {got}/{ws.length}{got === ws.length ? ' ✓' : ''}</span>
            </Chip>
          );
        })}
      </div>
      {list.length === 0 ? <Empty title={t('dictionary.nichoho_ne_znaideno')} text={t('dictionary.sprobui_inshe_slovo')} /> :
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{list.map(w => <WordCard key={w.id} w={w} />)}</div>}
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return <button onClick={onClick} aria-pressed={on} className={cx('min-h-20 rounded-2xl border p-2.5 text-left text-sm transition', on ? 'border-[#F5D77A] bg-[#D4AF37]/15' : 'border-white/10 bg-[#141414] hover:border-[#D4AF37]/50')}>{children}</button>;
}

function MyWords({ goReview }: { goReview: () => void }) {
  const d = useData();
  const ids = Object.keys(d.words);
  if (!ids.length) return <Empty title={t('dictionary.tvii_slovnyk_porozhnii')} text={t('dictionary.natyskai_bilia_sliv_u')} />;
  const learned = ids.filter(id => isLearned(d.words[id].box)).length;
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Pill tone="green">{t('dictionary.vyvcheno_2')} {learned}</Pill><Pill tone="violet">{t('dictionary.vyvchaiutsia')} {ids.length - learned}</Pill>
        <Btn kind="soft" onClick={goReview}>{t('dictionary.povtoryty_zaraz')}</Btn>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{ids.map(id => wordById(id)).filter(Boolean).map(w => <WordCard key={w!.id} w={w!} />)}</div>
    </div>
  );
}

function Review() {
  const d = useData();
  const queue = useMemo(() => Object.entries(d.words).filter(([, w]) => w.due <= today()).map(([id]) => id), []); // фіксуємо чергу на сесію
  const [i, setI] = useState(0);
  const [show, setShow] = useState(false);
  const [dir, setDir] = useState<'en' | 'uk'>('en');
  const [stats, setStats] = useState({ ok: 0, bad: 0 });

  if (!Object.keys(d.words).length) return <Empty title={t('dictionary.nemaie_sliv_dlia_povtorennia')} text={t('dictionary.spochatku_dodai_slova_v')} />;
  if (!queue.length || i >= queue.length) {
    return <Empty title={queue.length ? t('dictionary.povtorennia_zaversheno') : t('dictionary.na_sohodni_vse_povtoreno')}
      text={queue.length ? t('dictionary.znaiu_shche_vchu_slova', { ok: stats.ok, bad: stats.bad }) : t('dictionary.novi_slova_dlia_povtorennia')} />;
  }
  const w = wordById(queue[i])!;
  const answer = (ok: boolean) => { reviewWord(w.id, ok); setStats(s => ({ ok: s.ok + +ok, bad: s.bad + +!ok })); setShow(false); setI(i + 1); };

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-3 flex items-center justify-between text-sm text-slate-500">
        <span>{i + 1}  {t('dictionary.z')} {queue.length}</span>
        <button className="min-h-10 font-semibold text-violet-700 dark:text-cyan-300" onClick={() => setDir(x => (x === 'en' ? 'uk' : 'en'))}>{t('dictionary.napriam')} {dir === 'en' ? 'EN → UA' : 'UA → EN'} ⇄</button>
      </div>
      <button onClick={() => setShow(true)} className="block min-h-64 w-full rounded-[2rem] bg-gradient-to-br from-[#231a06] to-[#080808] border border-[#D4AF37]/40 p-8 text-center text-white shadow-xl">
        <p className="text-4xl font-black">{dir === 'en' ? w.en : w.uk}</p>
        {dir === 'en' && <p className="mt-1 text-white/70">[{w.ipa}]</p>}
        {show ? (
          <div className="mt-6 border-t border-white/20 pt-5">
            <p className="text-2xl font-bold text-[#F5D77A]">{dir === 'en' ? w.uk : w.en}</p>
            <p className="mt-3 italic text-white/85">{w.ex[0]}</p>
            {w.ex[1] && <p className="text-sm text-white/65">{w.ex[1]}</p>}
          </div>
        ) : <p className="mt-8 text-white/70">{t('dictionary.zhadai_pereklad_i_torknys')}</p>}
      </button>
      <div className="mt-3 flex justify-center"><Say text={w.en} label={t('dictionary.vymova')} /></div>
      {show && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Btn kind="bad" onClick={() => answer(false)}>{t('dictionary.shche_vchu')}</Btn>
          <Btn kind="ok" onClick={() => answer(true)}>{t('dictionary.znaiu')}</Btn>
        </div>
      )}
    </div>
  );
}
