import { useState } from 'react';
import { GRAMMAR } from '../data/grammar';
import { LESSONS } from '../data/course';
import { WORDS } from '../data/vocab';
import type { Exercise, Level } from '../types';
import { Card, Btn, PageHead, Pill } from '../components/ui';
import { Runner, type Item } from '../components/Exercises';
import { markDone, useData, finishTest } from '../lib/store';
import { shuffle, sample } from '../lib/util';
import { t } from '../i18n';

/** Усі вправи платформи з прив'язкою до теми та рівня. */
export function allExercises(level?: Level): (Item & { level: Level })[] {
  const g = GRAMMAR.filter(tx => !level || tx.level === level).flatMap(tx => tx.ex.map(e => ({ ...e, topic: tx.id, level: tx.level })));
  const l = LESSONS.filter(x => !level || x.level === level).flatMap(x => x.ex.map(e => ({ ...e, topic: x.grammar[0], level: x.level })));
  return [...g, ...l];
}

/** Вправа «обери переклад слова», згенерована зі словника. */
export function vocabQuiz(n: number, level?: Level): Item[] {
  const pool = WORDS.filter(w => !level || w.level === level);
  return sample(pool, n).map(w => {
    const same = WORDS.filter(x => x.cat === w.cat && x.id !== w.id);
    const wrong = sample(same.length >= 3 ? same : WORDS.filter(x => x.id !== w.id), 3).map(x => x.en);
    const o = shuffle([w.en, ...wrong]);
    return { t: 'choice', q: t('practice.anhliiskoiu', { uk: w.uk }), o, a: o.indexOf(w.en), why: `${w.en} [${w.ipa}] — ${w.uk}. ${w.ex[0]}` } as Exercise;
  });
}

type Mode = { id: string; title: string; desc: string; make: () => Item[]; timed?: number };

const byType = (tx: Exercise['t']) => () => sample(allExercises().filter(e => e.t === tx), 10);

const MODES: Mode[] = [
  { id: 'translate', title: t('practice.pereklad_rechen'), desc: t('practice.pereklady_z_ukrainskoi_na'), make: byType('translate') },
  { id: 'order', title: t('practice.skladannia_rechen'), desc: t('practice.rozstav_slova_v_pravylnomu'), make: byType('order') },
  { id: 'choice', title: t('practice.vybir_vidpovidi'), desc: t('practice.obery_iedynyi_pravylnyi_variant'), make: byType('choice') },
  { id: 'gap', title: t('practice.zapovnennia_propuskiv'), desc: t('practice.vpyshy_propushchene_slovo_abo'), make: byType('gap') },
  { id: 'fix', title: t('practice.vypravlennia_pomylok'), desc: t('practice.znaidy_pomylku_i_napyshy'), make: byType('fix') },
  { id: 'mix', title: t('practice.zmishane_trenuvannia'), desc: t('practice.15_vprav_usikh_typiv'), make: () => sample(allExercises(), 15) },
  { id: 'words', title: t('practice.slova_pereklad'), desc: t('practice.15_sliv_zi_slovnyka'), make: () => vocabQuiz(15) },
  { id: 'speed', title: t('practice.na_shvydkist'), desc: t('practice.60_sekund_vidpovidai_na'), make: () => shuffle([...vocabQuiz(25), ...sample(allExercises().filter(e => e.t === 'choice'), 25)]), timed: 60 },
];

export function Practice() {
  const d = useData();
  const [mode, setMode] = useState<Mode | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [run, setRun] = useState(0);
  const [topic, setTopic] = useState(GRAMMAR[0].id);

  const start = (m: Mode) => { setMode(m); setItems(m.make()); setRun(r => r + 1); scrollTo({ top: 0 }); };

  if (mode) {
    return (
      <div>
        <button onClick={() => setMode(null)} className="mb-4 inline-flex min-h-11 items-center gap-1.5 font-semibold text-violet-700 dark:text-violet-300">{t('practice.usi_trenuvannia')}</button>
        <h1 className="mb-1 text-3xl font-extrabold">{mode.title}</h1>
        <p className="mb-5 text-slate-600 dark:text-slate-300">{mode.desc}</p>
        <Card className="max-w-3xl">
          <Runner key={run} items={items} timed={mode.timed}
            onFinish={(s, n) => mode.timed ? finishTest('speed', t('practice.trenuvannia_na_shvydkist'), s, n) : markDone(`p-${mode.id}`, t('practice.praktyka', { title: mode.title }), Math.round((s / Math.max(1, n)) * 100))}
            onExit={() => start(mode)} finishLabel={t('practice.shche_raz')} />
        </Card>
      </div>
    );
  }

  const best = d.tests.filter(tx => tx.id === 'speed').reduce((a, tx) => Math.max(a, tx.score), 0);
  return (
    <div>
      <PageHead title={t('practice.praktyka_2')} sub={t('practice.kozhne_trenuvannia_zbyraie_novi')} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {MODES.map(m => (
          <Card key={m.id} onClick={() => start(m)}>
            <p className="text-lg font-bold">{m.title}</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{m.desc}</p>
            {d.done[`p-${m.id}`] != null && <div className="mt-2"><Pill tone="green">{t('practice.naikrashche')} {d.done[`p-${m.id}`]}%</Pill></div>}
            {m.id === 'speed' && best > 0 && <div className="mt-2"><Pill tone="cyan">{t('practice.rekord')} {best} ✓</Pill></div>}
          </Card>
        ))}
      </div>
      <Card className="mt-6">
        <h2 className="text-xl font-bold">{t('practice.hramatychni_vpravy_za_temoiu')}</h2>
        <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">{t('practice.usi_vpravy_obranoi_temy')}</p>
        <div className="flex flex-wrap gap-3">
          <select value={topic} onChange={e => setTopic(e.target.value)} aria-label={t('practice.tema')}
            className="min-h-11 min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white px-3 text-base dark:border-white/10 dark:bg-[#141414]">
            {GRAMMAR.map(tx => <option key={tx.id} value={tx.id}>{tx.level} · {tx.title}</option>)}
          </select>
          <Btn onClick={() => {
            const tx = GRAMMAR.find(x => x.id === topic)!;
            start({ id: `g-${topic}`, title: tx.title, desc: t('practice.trenuvannia_temy'), make: () => shuffle(allExercises().filter(e => e.topic === topic)) });
          }}>{t('practice.pochaty')}</Btn>
        </div>
      </Card>
    </div>
  );
}

