import { useMemo, useState } from 'react';
import { useData, markDone } from '../lib/store';
import { VERBS, VERB_LEVELS, PATTERNS, VERB_THEORY, type VerbLevel, type VerbPattern } from '../data/verbs';
import { makeSet, verbStat, masteredCount, meaning, exampleTr, type VerbMode } from '../lib/verbs';
import { Runner, type Item } from '../components/Exercises';
import { Card, Say, Tabs, Prose } from '../components/ui';
import { lang, t } from '../i18n';
import { cx } from '../lib/util';

const MODES: { id: VerbMode; icon: string }[] = [
  { id: 'forms', icon: 'V' }, { id: 'sentences', icon: '✎' }, { id: 'fix', icon: '✗' }, { id: 'mixed', icon: '⚡' }, { id: 'weak', icon: '↻' },
];
const PIP = ['bg-white/10', 'bg-[#8C6D1A]', 'bg-[#D4AF37]', 'bg-[#F5D77A]'];

/** Всесвіт дієслів: неправильні дієслова — теорія, таблиця, тренування з розбором помилок. */
export function Verbs() {
  const d = useData();
  const [tab, setTab] = useState<'train' | 'table' | 'theory'>('train');
  const [level, setLevel] = useState<VerbLevel | 'all'>('all');
  const [pattern, setPattern] = useState<VerbPattern | 'all'>('all');
  const [run, setRun] = useState<{ mode: VerbMode; items: Item[]; key: number } | null>(null);
  const mastered = masteredCount(d);
  const practised = VERBS.filter(v => verbStat(d, v).n > 0).length;
  const weak = VERBS.filter(v => { const s = verbStat(d, v); return s.n > 0 && s.m < 2; }).length;

  const start = (mode: VerbMode) => {
    const items = makeSet(d, mode, { level, pattern });
    setRun({ mode, items, key: Date.now() });
    scrollTo({ top: 0 });
  };

  if (run) {
    return (
      <div>
        <button onClick={() => setRun(null)} className="mb-4 inline-flex min-h-11 items-center gap-1.5 font-semibold text-[#F5D77A]">← {t('verbs.title')}</button>
        <p className="text-xs font-bold uppercase tracking-[.3em] text-[#D4AF37]">{t('verbs.training')} · {level === 'all' ? t('verbs.all_levels') : level}</p>
        <h1 className="mb-1 font-display text-3xl font-black">{t(`verbs.mode_${run.mode}`)}</h1>
        <p className="mb-5 text-white/60">{t(`verbs.mode_${run.mode}_desc`)}</p>
        <Card className="max-w-3xl">
          {run.items.length === 0 ? <p className="text-white/70">{t('verbs.nothing_to_train')}</p> : (
            <Runner key={run.key} items={run.items}
              onFinish={(s, n) => markDone(`verbs-${run.mode}`, t('verbs.history', { mode: t(`verbs.mode_${run.mode}`) }), Math.round((s / Math.max(1, n)) * 100))}
              onExit={() => start(run.mode)} finishLabel={t('verbs.again')} />
          )}
        </Card>
      </div>
    );
  }

  return (
    <div>
      <section className="clip-hud hud-grid relative mb-5 overflow-hidden border border-[#D4AF37]/40 bg-gradient-to-br from-[#1c1505] to-[#080808] p-6">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#D4AF37]/20 blur-3xl" />
        <p className="text-xs font-bold uppercase tracking-[.3em] text-[#D4AF37]">English Universe · {t('verbs.module')}</p>
        <h1 className="font-display text-4xl font-black">{t('verbs.title')}</h1>
        <p className="mt-1 max-w-2xl text-white/65">{t('verbs.intro', { n: VERBS.length })}</p>
        <div className="mt-4 grid max-w-xl grid-cols-3 gap-2">
          {([[t('verbs.stat_mastered'), mastered], [t('verbs.stat_practised'), practised], [t('verbs.stat_weak'), weak]] as const).map(([k, v]) => (
            <div key={k} className="rounded-xl border border-white/10 bg-black/40 p-3"><p className="truncate text-[10px] font-black uppercase tracking-widest text-[#D4AF37]">{k}</p><p className="font-display text-2xl font-black tabular-nums">{v}<span className="text-sm text-white/40">/{VERBS.length}</span></p></div>
          ))}
        </div>
        <div className="mt-3 h-2 max-w-xl overflow-hidden rounded-full bg-white/10"><div className="fx-bar h-full rounded-full bg-gradient-to-r from-[#8C6D1A] to-[#F5D77A]" style={{ width: `${Math.max(1, (mastered / VERBS.length) * 100)}%` }} /></div>
      </section>

      <Tabs value={tab} onChange={setTab} items={[['train', t('verbs.tab_train')], ['table', t('verbs.tab_table', { n: VERBS.length })], ['theory', t('verbs.tab_theory')]]} />

      {tab !== 'theory' && (
        <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label={t('verbs.filters')}>
          <select value={level} onChange={e => setLevel(e.target.value as VerbLevel | 'all')} aria-label={t('verbs.level')} className="min-h-11 rounded-xl border border-white/10 bg-[#141414] px-3 text-base">
            <option value="all">{t('verbs.all_levels')}</option>{VERB_LEVELS.map(l => <option key={l} value={l}>{l} · {VERBS.filter(v => v.level === l).length}</option>)}
          </select>
          <select value={pattern} onChange={e => setPattern(e.target.value as VerbPattern | 'all')} aria-label={t('verbs.group')} className="min-h-11 rounded-xl border border-white/10 bg-[#141414] px-3 text-base">
            <option value="all">{t('verbs.all_groups')}</option>{PATTERNS.map(p => <option key={p} value={p}>{p} — {t(`verbs.pattern_${p}`)}</option>)}
          </select>
        </div>
      )}

      {tab === 'train' && <Train start={start} weak={weak} />}
      {tab === 'table' && <Table level={level} pattern={pattern} />}
      {tab === 'theory' && <Theory />}
      <p className="mt-8 text-xs text-white/40">{t('verbs.source')}</p>
    </div>
  );
}

function Train({ start, weak }: { start: (m: VerbMode) => void; weak: number }) {
  const d = useData();
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {MODES.map(m => {
        const best = d.done[`verbs-${m.id}`];
        const off = m.id === 'weak' && weak === 0;
        return (
          <button key={m.id} disabled={off} onClick={() => start(m.id)}
            className={cx('flex min-h-28 items-start gap-3 rounded-2xl border p-4 text-left transition', off ? 'cursor-not-allowed border-white/5 bg-[#111] opacity-50' : 'border-white/10 bg-[#141414] hover:-translate-y-0.5 hover:border-[#D4AF37]/60')}>
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#D4AF37]/15 font-display text-lg font-black text-[#F5D77A]">{m.icon}</span>
            <span className="min-w-0">
              <span className="block font-bold">{t(`verbs.mode_${m.id}`)}</span>
              <span className="block text-sm text-white/55">{off ? t('verbs.no_weak') : t(`verbs.mode_${m.id}_desc`)}</span>
              {best != null && <span className="mt-1 block text-xs font-bold text-[#D4AF37]">{t('verbs.best', { pct: best })}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Table({ level, pattern }: { level: VerbLevel | 'all'; pattern: VerbPattern | 'all' }) {
  const d = useData();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return VERBS.filter(v => (level === 'all' || v.level === level) && (pattern === 'all' || v.pattern === pattern)
      && (!s || [v.base, v.past, v.pp, meaning(v)].some(x => x.toLowerCase().includes(s))));
  }, [q, level, pattern]);
  return (
    <div>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder={t('verbs.search')} aria-label={t('verbs.search')}
        className="mb-4 min-h-11 w-full rounded-xl border border-white/10 bg-[#141414] px-4 text-base outline-none focus:border-[#D4AF37]" />
      <p className="mb-2 text-xs text-white/45">{t('verbs.found', { n: list.length })} · {t('verbs.legend')}</p>
      <ul className="space-y-2">
        {list.map(v => {
          const s = verbStat(d, v);
          const isOpen = open === v.id;
          return (
            <li key={v.id} className={cx('rounded-2xl border bg-[#141414]', s.m >= 2 ? 'border-[#D4AF37]/40' : 'border-white/10')}>
              <button onClick={() => setOpen(isOpen ? null : v.id)} aria-expanded={isOpen} className="flex w-full items-center gap-3 p-3 text-left">
                <span className="grid min-w-0 flex-1 grid-cols-3 gap-2">
                  {[v.base, v.past, v.pp].map((f, i) => (
                    <span key={i} className="min-w-0"><span className="block truncate font-bold">{f}</span><span className="block truncate text-[11px] text-white/45">[{v.ipa[i]}]</span></span>
                  ))}
                </span>
                <span className="hidden w-40 shrink-0 truncate text-sm text-white/65 sm:block">{meaning(v)}</span>
                <span className="flex shrink-0 gap-0.5" aria-label={t(`verbs.m${s.m}`)} title={t(`verbs.m${s.m}`)}>{[1, 2, 3].map(i => <span key={i} className={cx('h-2 w-2 rounded-full', i <= s.m ? PIP[s.m] : 'bg-white/10')} />)}</span>
              </button>
              {isOpen && (
                <div className="border-t border-white/10 p-3 text-sm">
                  <p className="text-white/80 sm:hidden">{meaning(v)}</p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {[v.base, v.past, v.pp].map((f, i) => <Say key={i} text={f.replace('/', ', ')} label={['V1', 'V2', 'V3'][i] + ' ' + f} />)}
                  </div>
                  <p className="mt-3 font-semibold">{v.ex.en}</p>
                  {exampleTr(v) && <p className="text-white/55">{exampleTr(v)}</p>}
                  <p className="mt-2 text-xs text-white/45">{v.level} · {v.pattern} — {t(`verbs.pattern_${v.pattern}`)} · {t(`verbs.m${s.m}`)}{s.n ? ` · ${Math.round(s.acc * 100)}% (${s.right}/${s.n})` : ''}</p>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Theory() {
  return (
    <div className="max-w-3xl space-y-4">
      {VERB_THEORY.map((b, i) => (
        <Card key={i}>
          <h2 className="mb-2 font-display text-xl font-black">{b.title[lang]}</h2>
          <Prose text={b.body[lang]} />
          {b.examples && (
            <ul className="mt-3 space-y-2">{b.examples.map(e => (
              <li key={e.en} className="rounded-xl bg-black/30 p-3"><p className="font-semibold">{e.en}</p>{lang !== 'en' && <p className="text-sm text-white/55">{e[lang]}</p>}</li>
            ))}</ul>
          )}
        </Card>
      ))}
    </div>
  );
}
