import { useState } from 'react';
import { go } from '../lib/nav';
import { useData, finishLesson, toggleWord } from '../lib/store';
import { lessonPassed, levelStats } from '../lib/progress';
import { LESSONS, MODULES, ROADMAP, lessonById } from '../data/course';
import { topicById } from '../data/grammar';
import { WORDS, catById } from '../data/vocab';
import { LEVELS, type Level } from '../types';
import { Card, Btn, Pill, Bar, PageHead, Back, Tabs, Prose, Say, Empty } from '../components/ui';
import { Runner } from '../components/Exercises';
import { cx, speak } from '../lib/util';
import { t } from '../i18n';

const LEVEL_DESC: Record<Level, string> = {
  A0: t('course.absoliutnyi_nul_zvuky_pershi'),
  A1: t('course.pochatkovyi_prosti_rechennia_pro'),
  A2: t('course.elementarnyi_dosvid_porivniannia_plany'),
  B1: t('course.serednii_vilna_pobutova_rozmova'),
  B2: t('course.vyshche_serednoho_skladna_hramatyka'),
  C1: t('course.prosunutyi_akademichna_ta_profesiina'),
  C2: t('course.maisternist_riven_osvichenoho_nosiia'),
};

export function Course() {
  const d = useData();
  const [lvl, setLvl] = useState<Level>(() => (levelStats(d, 'A0').passed === levelStats(d, 'A0').total ? 'A1' : 'A0'));
  const ls = levelStats(d, lvl);
  const mods = MODULES.filter(m => m.level === lvl);
  // наступна місія в цьому етапі — підсвічується як «поточна»
  const nextId = LESSONS.find(l => l.level === lvl && !lessonPassed(d, l.id))?.id;
  let n = 0;

  return (
    <div>
      <section className="clip-hud hud-grid relative mb-5 overflow-hidden border border-[#D4AF37]/40 bg-gradient-to-br from-[#1c1505] to-[#080808] p-6">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#D4AF37]/20 blur-3xl" />
        <p className="text-xs font-bold uppercase tracking-[.3em] text-[#D4AF37]">{t('course.kampaniia')}</p>
        <h1 className="font-display text-4xl font-black">{t('course.shliakh_do_c2')}</h1>
        <p className="mt-1 max-w-2xl text-white/65">{t('course.sim_etapiv_vid_a0')}</p>
        <div className="relative mt-5 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label={t('course.etap')}>
          {LEVELS.map(l => {
            const st = levelStats(d, l);
            const done = st.total > 0 && st.passed === st.total;
            return (
              <button key={l} role="tab" aria-selected={lvl === l} onClick={() => setLvl(l)}
                className={cx('min-h-14 min-w-16 shrink-0 rounded-xl border px-3 text-left transition', lvl === l ? 'border-[#F5D77A] bg-[#D4AF37]/20' : 'border-white/10 bg-black/30 hover:border-[#D4AF37]/50')}>
                <span className={cx('block font-display text-lg font-black', done ? 'text-[#F5D77A]' : st.total ? 'text-white' : 'text-white/35')}>{l}{done && ' ✓'}</span>
                <span className="block text-[10px] font-bold text-white/45">{st.total ? `${st.passed}/${st.total}` : t('course.skoro')}</span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#141414] p-4">
        <div><p className="font-display text-2xl font-black">{t('course.etap')} {lvl}</p><p className="text-sm text-white/60">{LEVEL_DESC[lvl]}</p></div>
        {ls.total > 0 && <div className="w-full max-w-xs"><div className="mb-1 flex justify-between text-xs font-bold"><span className="text-white/55">{t('course.prohres_etapu')}</span><span className="text-[#F5D77A]">{ls.pct}%</span></div><div className="h-2.5 overflow-hidden rounded-full bg-white/10"><div className="fx-bar h-full rounded-full bg-gradient-to-r from-[#8C6D1A] to-[#F5D77A]" style={{ width: `${Math.max(2, ls.pct)}%` }} /></div></div>}
      </div>

      {mods.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/15 p-6">
          <p className="font-display text-xl font-black">{t('course.etap')} {lvl}  {t('course.vidkryietsia_zhodom')}</p>
          <p className="mt-1 text-white/60">{t('course.zatverdzhena_prohrama_rozdiliv_vony')}</p>
          <ol className="mt-4 grid gap-2 sm:grid-cols-2">
            {ROADMAP[lvl as keyof typeof ROADMAP].map((tx, i) => (
              <li key={tx} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#141414] p-3 opacity-80">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/5 text-sm">🔒</span><span><span className="block text-[10px] font-bold uppercase tracking-widest text-white/40">{t('course.rozdil')} {i + 1}</span><span className="font-semibold">{tx}</span></span>
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <div className="space-y-8">
          {mods.map((m, mi) => {
            const lessons = LESSONS.filter(l => l.module === m.id);
            const done = lessons.filter(l => lessonPassed(d, l.id)).length;
            const clear = done === lessons.length;
            return (
              <section key={m.id} aria-label={t('course.rozdil_2', { v0: mi + 1, title: m.title })}>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className={cx('grid h-12 w-12 place-items-center font-display text-lg font-black', clear ? 'bg-gradient-to-b from-[#F5D77A] to-[#B8962B] text-black' : 'border border-[#D4AF37]/40 text-[#F5D77A]')} style={{ clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)' }}>{mi + 1}</span>
                    <div><p className="text-[11px] font-black uppercase tracking-[.25em] text-[#D4AF37]">{t('course.rozdil')} {mi + 1} · {done}/{lessons.length}</p><h2 className="font-display text-2xl font-black">{m.title}</h2><p className="text-sm text-white/55">{m.desc}</p></div>
                  </div>
                  <a href={`/test-module-${m.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#D4AF37]/50 px-4 text-sm font-bold text-[#F5D77A] hover:bg-[#D4AF37]/10">{t('course.vyprobuvannia_rozdilu')}</a>
                </div>
                {/* Шлях місій: зигзаг на телефоні, сітка на комп'ютері */}
                <ol className="relative grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {lessons.map(l => {
                    n++;
                    const r = d.lessons[l.id];
                    const ok = lessonPassed(d, l.id);
                    const cur = l.id === nextId;
                    const stars = r ? (r.score / r.total >= 1 ? 3 : r.score / r.total >= 0.85 ? 2 : r.score / r.total >= 0.7 ? 1 : 0) : 0;
                    return (
                      <li key={l.id}>
                        <a href={`/lesson-${l.id}`} className={cx('group relative flex h-full items-start gap-3 rounded-2xl border p-4 transition hover:-translate-y-0.5',
                          ok ? 'border-[#D4AF37]/50 bg-gradient-to-br from-[#1f1808] to-[#141414]' : cur ? 'fx-glow border-[#F5D77A] bg-[#141414]' : 'border-white/10 bg-[#141414] hover:border-[#D4AF37]/50')}>
                          <span className={cx('grid h-11 w-11 shrink-0 place-items-center rounded-xl font-display font-black', ok ? 'bg-gradient-to-b from-[#F5D77A] to-[#D4AF37] text-black' : cur ? 'bg-[#D4AF37]/20 text-[#F5D77A]' : 'bg-white/5 text-white/50')}>{ok ? '✓' : cur ? '▶' : n}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[10px] font-black uppercase tracking-[.2em] text-[#D4AF37]">{cur ? t('course.potochna_misiia') : t('course.misiia', { n: n })}</span>
                            <span className="block font-bold leading-snug">{l.title}</span>
                            <span className="mt-0.5 block text-xs text-white/50">{l.goal}</span>
                            <span className="mt-2 flex items-center gap-2">
                              <span className="flex gap-0.5" aria-label={t('course.z_3_zirok', { stars: stars })}>{[1, 2, 3].map(i => <span key={i} className={i <= stars ? 'text-[#F5D77A]' : 'text-white/15'}>★</span>)}</span>
                              {r && <span className="text-[11px] tabular-nums text-white/50">{r.score}/{r.total}</span>}
                              <span className="ml-auto text-[11px] font-bold text-[#D4AF37]">+10 XP</span>
                            </span>
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </section>
            );
          })}
          <div className="clip-hud flex flex-wrap items-center justify-between gap-4 border border-[#D4AF37]/50 bg-gradient-to-r from-[#1f1808] to-[#141414] p-5">
            <div><p className="text-[11px] font-black uppercase tracking-[.25em] text-[#D4AF37]">{t('course.finalne_vyprobuvannia')}</p><h2 className="font-display text-2xl font-black">{t('course.ispyt_etapu')} {lvl}</h2><p className="text-sm text-white/60">{t('course.25_zavdan_z_usikh')}</p></div>
            <a href={`/test-final-${lvl}`}><Btn>{t('course.kynuty_vyklyk')}</Btn></a>
          </div>
        </div>
      )}
    </div>
  );
}

export function LessonPage({ id }: { id: string }) {
  const l = lessonById(id);
  const d = useData();
  const [stage, setStage] = useState<'learn' | 'practice'>('learn');
  const [run, setRun] = useState(0);
  if (!l) return <Empty title={t('course.urok_ne_znaideno')} text={t('course.mozhlyvo_posylannia_zastarilo')} action={<a href="/course"><Btn>{t('course.do_kursu')}</Btn></a>} />;
  const idx = LESSONS.indexOf(l);
  const next = LESSONS[idx + 1];
  const words = WORDS.filter(w => l.vocab.includes(w.cat)).slice(0, 12);
  const r = d.lessons[l.id];
  const isLetters = l.id === 'a0-1';

  return (
    <div>
      <Back to="course" label={t('course.do_kampanii')} />
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2"><Pill>{l.level}</Pill><span className="text-sm text-slate-500">{MODULES.find(m => m.id === l.module)?.title}  {t('course.urok')} {idx + 1}  {t('course.z')} {LESSONS.length}</span>{r && <Pill tone={lessonPassed(d, l.id) ? 'green' : 'amber'}>{t('course.naikrashchyi_rezultat')} {r.score}/{r.total}</Pill>}</div>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{l.title}</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-300"><b>{t('course.meta')}</b> {l.goal}</p>
      </div>
      <Tabs value={stage} onChange={setStage} items={[['learn', t('course.1_bryfinh')], ['practice', t('course.2_misiia_zavdan', { count: l.ex.length })]]} />

      {stage === 'learn' ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="space-y-6">
            <Card><h2 className="mb-3 text-xl font-bold">{t('course.poiasnennia')}</h2><Prose text={l.theory} /></Card>
            {isLetters && <Alphabet />}
            {l.phrases && (
              <Card>
                <h2 className="mb-3 text-xl font-bold">{t('course.kliuchovi_frazy')}</h2>
                <ul className="divide-y divide-slate-100 dark:divide-white/10">
                  {l.phrases.map(p => (
                    <li key={p.en} className="flex items-center gap-3 py-2.5">
                      <Say text={p.en} />
                      <div><p className="font-semibold">{p.en}</p>{p.uk && <p className="text-sm text-slate-500 dark:text-slate-400">{p.uk}</p>}</div>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
            <Btn onClick={() => { setStage('practice'); scrollTo({ top: 0 }); }}>{t('course.pochaty_misiiu')}</Btn>
          </div>
          <div className="space-y-6">
            {l.grammar.length > 0 && (
              <Card>
                <h2 className="mb-3 text-lg font-bold">{t('course.hramatyka_uroku')}</h2>
                <div className="space-y-2">
                  {l.grammar.map(g => { const tx = topicById(g)!; return (
                    <a key={g} href={`/topic-${g}`} className="block rounded-2xl bg-violet-50 p-3 hover:bg-violet-100 dark:bg-white/5 dark:hover:bg-white/10">
                      <p className="font-semibold">{tx.title}</p><p className="text-sm text-slate-600 dark:text-slate-400">{tx.summary}</p>
                    </a>); })}
                </div>
                <p className="mt-2 text-xs text-slate-500">{t('course.povne_poiasnennia_z_formulamy')}</p>
              </Card>
            )}
            {words.length > 0 && (
              <Card>
                <h2 className="mb-1 text-lg font-bold">{t('course.slova_uroku')}</h2>
                <p className="mb-3 text-sm text-slate-500">{l.vocab.map(c => catById(c)?.title).join(', ')}{t('course.dodaty_u_svii_slovnyk')}</p>
                <ul className="space-y-1">
                  {words.map(w => (
                    <li key={w.id} className="flex items-center gap-2">
                      <Say text={w.en} />
                      <div className="min-w-0 flex-1"><b>{w.en}</b> <span className="text-xs text-slate-500">[{w.ipa}]</span><p className="text-sm text-slate-600 dark:text-slate-400">{w.uk}</p></div>
                      <button onClick={() => toggleWord(w.id)} aria-label={d.words[w.id] ? t('course.prybraty_zi_slovnyka') : t('course.dodaty_u_slovnyk')}
                        className={cx('grid h-10 w-10 place-items-center rounded-full text-lg font-bold', d.words[w.id] ? 'bg-emerald-500 text-white' : 'bg-slate-100 dark:bg-white/10')}>{d.words[w.id] ? '✓' : '+'}</button>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </div>
        </div>
      ) : (
        <Card className="max-w-3xl">
          <Runner key={run} items={l.ex.map(e => ({ ...e, topic: l.grammar[0] }))}
            onFinish={(s, tx) => finishLesson(l.id, l.title, s, tx)}
            onExit={() => { if (next) go(`lesson-${next.id}`); else go('course'); }}
            finishLabel={next ? t('course.nastupna_misiia', { title: next.title }) : t('course.do_kampanii')} />
          <button className="mt-4 text-sm font-semibold text-violet-700 dark:text-cyan-300" onClick={() => setRun(r => r + 1)}>{t('course.pochaty_praktyku_zanovo')}</button>
        </Card>
      )}
    </div>
  );
}

const LETTERS: [string, string][] = [['A', 'eɪ'], ['B', 'biː'], ['C', 'siː'], ['D', 'diː'], ['E', 'iː'], ['F', 'ef'], ['G', 'dʒiː'], ['H', 'eɪtʃ'], ['I', 'aɪ'], ['J', 'dʒeɪ'], ['K', 'keɪ'], ['L', 'el'], ['M', 'em'], ['N', 'en'], ['O', 'əʊ'], ['P', 'piː'], ['Q', 'kjuː'], ['R', 'ɑː'], ['S', 'es'], ['T', 'tiː'], ['U', 'juː'], ['V', 'viː'], ['W', 'ˈdʌbljuː'], ['X', 'eks'], ['Y', 'waɪ'], ['Z', 'zed']];

function Alphabet() {
  return (
    <Card>
      <h2 className="mb-3 text-xl font-bold">{t('course.alfavit')}</h2>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
        {LETTERS.map(([l, ipa]) => (
          <button key={l} onClick={() => speak(l)}
            className="min-h-16 rounded-2xl border border-slate-200 bg-slate-50 transition hover:border-violet-400 dark:border-white/10 dark:bg-white/5">
            <span className="block text-2xl font-black">{l}{l.toLowerCase()}</span>
            <span className="text-xs text-slate-500">[{ipa}]</span>
          </button>
        ))}
      </div>
    </Card>
  );
}
