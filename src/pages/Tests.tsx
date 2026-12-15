import { useMemo, useState } from 'react';
import { go } from '../lib/nav';
import { PLACEMENT } from '../data/skills';
import { MODULES, LESSONS } from '../data/course';
import { GRAMMAR } from '../data/grammar';
import { LEVELS, type Level } from '../types';
import { useData, finishTest, setPlacement } from '../lib/store';
import { Card, Btn, Pill, PageHead, Back, Empty } from '../components/ui';
import { Runner, type Item, type Result } from '../components/Exercises';
import { vocabQuiz } from './Practice';
import { sample, shuffle, fmtDate, pct, cx } from '../lib/util';
import { t } from '../i18n';

export function Tests() {
  const d = useData();
  return (
    <div>
      <section className="clip-hud hud-grid relative mb-5 overflow-hidden border border-[#D4AF37]/40 bg-gradient-to-br from-[#1c1505] to-[#080808] p-6">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#D4AF37]/20 blur-3xl" />
        <p className="text-xs font-bold uppercase tracking-[.3em] text-[#D4AF37]">{t('tests.arena_znan')}</p>
        <h1 className="font-display text-4xl font-black">{t('tests.vyprobuvannia')}</h1>
        <p className="mt-1 max-w-2xl text-white/65">{t('tests.bez_pidkazok_iak_na')}</p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
          <span className="rounded-full border border-white/10 bg-black/40 px-3 py-1.5">{t('tests.proideno')} <span className="text-[#F5D77A]">{d.tests.length}</span></span>
          <span className="rounded-full border border-white/10 bg-black/40 px-3 py-1.5">{t('tests.skladeno_na_70')} <span className="text-[#F5D77A]">{d.tests.filter(tx => pct(tx.score, tx.total) >= 70).length}</span></span>
        </div>
      </section>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="!border-[#D4AF37]/50 !bg-gradient-to-br from-[#1f1808] to-[#080808] !text-white lg:col-span-1">
          <p className="text-[10px] font-black uppercase tracking-[.25em] text-[#D4AF37]">{t('tests.rozvidka_vyznachennia_rivnia')}</p>
          <p className="mt-1 text-2xl font-extrabold">{t('tests.30_pytan_a1_c2')}</p>
          <p className="mt-1 text-white/85">{d.placement ? t('tests.tvii_rezultat', { level: d.placement.level, v1: fmtDate(d.placement.at) }) : t('tests.blyzko_10_khvylyn_pokazhe')}</p>
          <a href="/test-placement"><Btn className="mt-4">{d.placement ? t('tests.proity_shche_raz') : t('tests.pochaty_test')}</Btn></a>
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="mb-3 font-display text-xl font-black">{t('tests.bos_vyprobuvannia_etapiv')}</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {(['A0', 'A1'] as Level[]).map(l => {
              const best = d.tests.filter(tx => tx.id === `final-${l}`).reduce((a, tx) => Math.max(a, pct(tx.score, tx.total)), -1);
              return (
                <a key={l} href={`/test-final-${l}`} className={cx('rounded-2xl border p-4 transition hover:-translate-y-0.5', best >= 70 ? 'border-[#D4AF37]/60 bg-[#D4AF37]/10' : 'border-white/10 bg-white/5 hover:border-[#D4AF37]/50')}>
                  <p className="font-display text-lg font-black">{t('tests.ispyt_etapu')} {l}{best >= 70 && <span className="text-[#F5D77A]"> ✓</span>}</p>
                  <p className="text-sm text-slate-500">{t('tests.25_zavdan_prokhidnyi_bal')}</p>
                  {best >= 0 && <div className="mt-1"><Pill tone={best >= 70 ? 'green' : 'amber'}>{t('tests.naikrashche')} {best}%</Pill></div>}
                </a>
              );
            })}
          </div>
          <p className="mt-3 text-sm text-slate-500">{t('tests.ispyty_a2_c2_z')}</p>
        </Card>
      </div>

      <h2 className="mb-3 mt-8 font-display text-xl font-black">{t('tests.vyprobuvannia_rozdiliv')}</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {MODULES.map(m => {
          const best = d.tests.filter(tx => tx.id === `module-${m.id}`).reduce((a, tx) => Math.max(a, pct(tx.score, tx.total)), -1);
          return (
            <Card key={m.id} onClick={() => go(`test-module-${m.id}`)}>
              <div className="flex gap-1.5"><Pill>{m.level}</Pill>{best >= 0 && <Pill tone={best >= 70 ? 'green' : 'amber'}>{best}%</Pill>}</div>
              <p className="mt-2 font-bold">{m.title}</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">{m.desc}</p>
            </Card>
          );
        })}
      </div>

      <h2 className="mb-3 mt-8 font-display text-xl font-black">{t('tests.zhurnal_vyprobuvan')}</h2>
      {d.tests.length === 0 ? <Empty title={t('tests.shche_nemaie_rezultativ')} text={t('tests.tut_z_iavliatsia_vsi')} /> : (
        <Card className="!p-0">
          <ul className="divide-y divide-slate-100 dark:divide-white/10">{d.tests.slice(0, 20).map((tx, i) => (
            <li key={i} className="flex items-center justify-between gap-3 px-5 py-3">
              <div className="min-w-0"><p className="font-semibold">{tx.title}</p><p className="text-xs text-slate-500">{fmtDate(tx.at)}{tx.level ? t('tests.riven', { level: tx.level }) : ''}</p></div>
              <Pill tone={pct(tx.score, tx.total) >= 70 ? 'green' : 'amber'}>{tx.score}/{tx.total}</Pill>
            </li>
          ))}</ul>
        </Card>
      )}
    </div>
  );
}

function build(id: string): { title: string; items: Item[] } | null {
  if (id === 'placement') return { title: t('tests.test_vyznachennia_rivnia'), items: PLACEMENT };
  if (id.startsWith('module-')) {
    const m = MODULES.find(x => x.id === id.slice(7));
    if (!m) return null;
    const ls = LESSONS.filter(l => l.module === m.id);
    const topics = [...new Set(ls.flatMap(l => l.grammar))];
    const pool: Item[] = [...ls.flatMap(l => l.ex.map(e => ({ ...e, topic: l.grammar[0] }))), ...GRAMMAR.filter(g => topics.includes(g.id)).flatMap(g => g.ex.map(e => ({ ...e, topic: g.id })))];
    return { title: t('tests.kontrolna', { title: m.title }), items: sample(pool, 12) };
  }
  if (id.startsWith('final-')) {
    const l = id.slice(6) as Level;
    if (!['A0', 'A1'].includes(l)) return null;
    const pool: Item[] = [...LESSONS.filter(x => x.level === l).flatMap(x => x.ex.map(e => ({ ...e, topic: x.grammar[0] }))), ...GRAMMAR.filter(g => g.level === l).flatMap(g => g.ex.map(e => ({ ...e, topic: g.id })))];
    return { title: t('tests.finalnyi_ispyt', { l: l }), items: shuffle([...sample(pool, 20), ...vocabQuiz(5, l)]) };
  }
  return null;
}

function placementLevel(results: Result[]) {
  const per = LEVELS.slice(1).map(l => {
    const r = results.filter(x => (x.item as Item & { level?: string }).level === l);
    return { l, ok: r.filter(x => x.ok).length, n: r.length };
  });
  let level = 'A0';
  for (const p of per) { if (p.n && p.ok / p.n >= 0.6) level = p.l; else break; }
  return { level, per };
}

export function TestPage({ id }: { id: string }) {
  const tx = useMemo(() => build(id), [id]);
  const [run, setRun] = useState(0);
  const [started, setStarted] = useState(false);
  const [res, setRes] = useState<ReturnType<typeof placementLevel> | null>(null);
  const items = useMemo(() => (tx ? (id === 'placement' ? tx.items : build(id)!.items) : []), [tx, run]);
  if (!tx) return <Empty title={t('tests.test_ne_znaideno')} text="" action={<a href="/tests"><Btn>{t('tests.do_testiv')}</Btn></a>} />;

  return (
    <div>
      <Back to="tests" label={t('tests.usi_testy')} />
      <h1 className="mb-1 text-3xl font-extrabold">{tx.title}</h1>
      <p className="mb-5 text-slate-600 dark:text-slate-300">{items.length}  {t('tests.zavdan_vidpovidi_pereviriaiutsia_v')}</p>
      {!started ? (
        <Card className="max-w-xl">
          <ul className="mb-4 list-disc space-y-1 pl-5 text-slate-700 dark:text-slate-300">
            <li>{t('tests.vidpovidai_samostiino_bez_slovnyka')}</li>
            <li>{t('tests.iakshcho_ne_znaiesh_obery')}</li>
            {id === 'placement' && <li>{t('tests.pytannia_postupovo_uskladniuiutsia_vid')}</li>}
          </ul>
          <Btn onClick={() => setStarted(true)}>{t('tests.pochaty')}</Btn>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Card>
            <Runner key={run} items={items} exam
              onFinish={(s, n, r) => {
                if (id === 'placement') { const p = placementLevel(r); setRes(p); setPlacement(p.level); finishTest(id, tx.title, s, n, p.level); }
                else finishTest(id, tx.title, s, n);
              }}
              onExit={() => { setRun(x => x + 1); setRes(null); }} finishLabel={t('tests.proity_shche_raz')} />
          </Card>
          {res && (
            <Card>
              <p className="text-sm font-semibold text-slate-500">{t('tests.tvii_riven')}</p>
              <p className="text-5xl font-black text-violet-700 dark:text-cyan-300">{res.level}</p>
              <ul className="mt-3 space-y-1 text-sm">{res.per.map(p => <li key={p.l} className="flex justify-between"><span>{p.l}</span><span className="font-semibold">{p.ok}/{p.n}</span></li>)}</ul>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">{t('tests.riven_zarakhovuietsia_iakshcho_pravylno')}</p>
              <a href="/course"><Btn className="mt-3 w-full">{t('tests.do_kursu')}</Btn></a>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
