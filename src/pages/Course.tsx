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
