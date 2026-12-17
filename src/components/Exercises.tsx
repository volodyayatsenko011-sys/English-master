import { useEffect, useMemo, useRef, useState } from 'react';
import type { Exercise } from '../types';
import { norm, same, shuffle, cx } from '../lib/util';
import { recordAnswer } from '../lib/store';
import { useExerciseFocus } from './GameFx';
import { Btn, Bar, Say } from './ui';
import { t } from '../i18n';

export type Item = Exercise & { topic?: string };
export interface Result { item: Item; ok: boolean; given: string }

export const TYPE_LABEL: Record<Exercise['t'], string> = {
  choice: t('exercises.obery_pravylnu_vidpovid'),
  gap: t('exercises.zapovny_propusk'),
  order: t('exercises.sklady_rechennia'),
  translate: t('exercises.pereklady_anhliiskoiu'),
  fix: t('exercises.vyprav_pomylku'),
};

export function rightAnswer(e: Exercise): string {
  switch (e.t) {
    case 'choice': return e.o[e.a];
    case 'gap': return e.a[0];
    case 'order': return e.a;
    case 'translate': return e.a[0];
    case 'fix': return e.a[0];
  }
}

function prompt(e: Exercise) {
  switch (e.t) {
    case 'choice': return e.q;
    case 'gap': return e.q;
    case 'order': return e.tr;
    case 'translate': return e.uk;
    case 'fix': return e.wrong;
  }
}

/** Одна вправа. Викликає onAnswer(ok, given) після перевірки. */
export function ExerciseView({ e, onAnswer, locked }: { e: Item; onAnswer: (ok: boolean, given: string) => void; locked?: boolean }) {
  const [val, setVal] = useState('');
  const [picked, setPicked] = useState<number[]>([]);
  const [choice, setChoice] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const words = useMemo(() => (e.t === 'order' ? shuffle(e.a.replace(/[.?!]$/, '').split(' ')) : []), [e]);
  useEffect(() => { setVal(''); setPicked([]); setChoice(null); setDone(false); }, [e]);
  useEffect(() => { if (e.t !== 'choice' && e.t !== 'order') setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 50); }, [e]);

  const submit = (given: string, ok: boolean) => {
    if (done || locked) return;
    setDone(true);
    recordAnswer(e.topic, ok);
    onAnswer(ok, given);
  };

  const check = () => {
    if (e.t === 'order') { const g = picked.map(i => words[i]).join(' '); submit(g, norm(g) === norm(e.a)); return; }
    if (e.t === 'gap' || e.t === 'translate' || e.t === 'fix') submit(val, same(val, e.a));
  };

  const ready = e.t === 'order' ? picked.length === words.length : val.trim().length > 0;

  return (
    <div>
      <p className="mb-1 text-sm font-semibold text-violet-700 dark:text-violet-300">{TYPE_LABEL[e.t]}</p>
      <div className="mb-4 flex items-start gap-2">
        <p className="text-xl font-bold leading-snug sm:text-2xl">{e.t === 'fix' ? <span className="text-rose-600 line-through decoration-2 dark:text-rose-300">{prompt(e)}</span> : prompt(e)}</p>
        {(e.t === 'choice' || e.t === 'gap') && /[a-z]/i.test(e.q) && !/[а-яіїєґ]/i.test(e.q.replace(/\(.*?\)/g, '')) && <Say text={e.q.replace(/_{2,}/g, 'blank')} />}
      </div>
      {'tr' in e && e.tr && e.t !== 'order' && <p className="-mt-2 mb-3 text-slate-500">{e.tr}</p>}

      {e.t === 'choice' && (
        <div className="grid gap-2 sm:grid-cols-2">
          {e.o.map((o, i) => (
            <button key={i} disabled={done || locked}
              onClick={() => { setChoice(i); submit(o, i === e.a); }}
              className={cx('min-h-12 rounded-2xl border-2 px-4 py-2 text-left font-semibold transition',
                !done && 'border-slate-200 bg-white hover:border-violet-400 dark:border-white/10 dark:bg-white/5 dark:hover:border-violet-400',
                done && i === e.a && 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-100',
                done && i === choice && i !== e.a && 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-500/15 dark:text-rose-100',
                done && i !== e.a && i !== choice && 'border-slate-200 opacity-60 dark:border-white/10')}>
              {o}
            </button>
          ))}
        </div>
      )}

      {e.t === 'order' && (
        <div>
          <div className="mb-3 flex min-h-14 flex-wrap gap-2 rounded-2xl border-2 border-dashed border-slate-300 p-2 dark:border-white/15">
            {picked.length === 0 && <span className="self-center px-2 text-slate-400">{t('exercises.torkaisia_sliv_nyzhche_v')}</span>}
            {picked.map((wi, i) => (
              <button key={i} disabled={done} onClick={() => setPicked(p => p.filter((_, j) => j !== i))}
                className="min-h-10 rounded-xl bg-violet-600 px-3 font-semibold text-white">{words[wi]}</button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {words.map((w, i) => (
              <button key={i} disabled={done || picked.includes(i)} onClick={() => setPicked(p => [...p, i])}
                className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 font-semibold transition hover:border-violet-400 disabled:opacity-25 dark:border-white/15 dark:bg-white/5">{w}</button>
            ))}
          </div>
        </div>
      )}

      {(e.t === 'gap' || e.t === 'translate' || e.t === 'fix') && (
        <form onSubmit={ev => { ev.preventDefault(); if (ready) check(); }}>
          <input ref={inputRef} value={val} disabled={done || locked} onChange={ev => setVal(ev.target.value)}
            autoCapitalize="off" autoCorrect="off" spellCheck={false} autoComplete="off"
            placeholder={e.t === 'gap' ? t('exercises.propushchene_slovo') : e.t === 'fix' ? t('exercises.napyshy_pravylne_rechennia') : t('exercises.tvii_pereklad')}
            className="min-h-12 w-full rounded-2xl border-2 border-slate-200 bg-white px-4 text-base outline-none focus:border-violet-500 dark:border-white/10 dark:bg-white/5" />
        </form>
      )}

      {e.t !== 'choice' && !done && (
        <Btn className="mt-4" disabled={!ready} onClick={check}>{t('exercises.pereviryty')}</Btn>
      )}
    </div>
  );
}

export function Feedback({ ok, e }: { ok: boolean; e: Item }) {
  return (
    <div className={cx('mt-4 rounded-2xl p-4', ok ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-100' : 'bg-rose-50 text-rose-900 dark:bg-rose-500/15 dark:text-rose-100')}>
      <p className="font-bold">{ok ? t('exercises.pravylno') : t('exercises.pomylka')}</p>
      {!ok && <p className="mt-1">{t('exercises.pravylna_vidpovid')} <b>{rightAnswer(e)}</b></p>}
      {e.why && <p className="mt-1 opacity-90">{e.why}</p>}
    </div>
  );
}

/** Послідовне проходження набору вправ із підсумком і розбором помилок. */
export function Runner({ items, onFinish, timed, exam, onExit, finishLabel = t('exercises.hotovo') }:
  { items: Item[]; onFinish?: (score: number, total: number, results: Result[]) => void; timed?: number; exam?: boolean; onExit?: () => void; finishLabel?: string }) {
  const [i, setI] = useState(0);
  const [results, setResults] = useState<Result[]>([]);
  const [last, setLast] = useState<boolean | null>(null);
  const [left, setLeft] = useState(timed ?? 0);
  const [over, setOver] = useState(false);
  const finished = useRef(false);
  useExerciseFocus(!over);

  const finish = (res: Result[]) => {
    if (finished.current) return;
    finished.current = true;
    setOver(true);
    onFinish?.(res.filter(r => r.ok).length, timed ? res.length : items.length, res);
  };

  useEffect(() => {
    if (!timed || over) return;
    const tx = setInterval(() => setLeft(s => { if (s <= 1) { clearInterval(tx); return 0; } return s - 1; }), 1000);
    return () => clearInterval(tx);
  }, [timed, over]);
  useEffect(() => { if (timed && left === 0 && !over) finish(results); }, [left]);

  const answer = (ok: boolean, given: string) => {
    const res = [...results, { item: items[i], ok, given }];
    setResults(res);
    setLast(ok);
    if (exam) setTimeout(() => next(res), 250);
    else if (timed) setTimeout(() => next(res), ok ? 350 : 900);
  };
  const next = (res = results) => {
    setLast(null);
    if (i + 1 >= items.length) finish(res); else setI(i + 1);
  };

  if (over) return <Summary results={results} total={timed ? results.length : items.length} onExit={onExit} finishLabel={finishLabel} />;

  const e = items[i];
  return (
    <div>
      <div className="mb-5 flex items-center gap-3">
        <Bar value={((i + (last != null ? 1 : 0)) / items.length) * 100} className="flex-1" />
        <span className="shrink-0 text-sm font-semibold tabular-nums text-slate-500">{timed ? t('exercises.s', { left: left, length: results.filter(r => r.ok).length }) : `${i + 1} / ${items.length}`}</span>
      </div>
      <ExerciseView e={e} onAnswer={answer} />
      {last != null && !timed && !exam && (
        <>
          <Feedback ok={last} e={e} />
          <Btn className="mt-4" onClick={() => next()}>{i + 1 >= items.length ? t('exercises.zavershyty') : t('exercises.dali')}</Btn>
        </>
      )}
    </div>
  );
}

export function Summary({ results, total, onExit, finishLabel }: { results: Result[]; total: number; onExit?: () => void; finishLabel: string }) {
  const score = results.filter(r => r.ok).length;
  const p = total ? Math.round((score / total) * 100) : 0;
  const wrong = results.filter(r => !r.ok);
  return (
    <div>
      <div className="rounded-3xl border border-[#D4AF37]/50 bg-gradient-to-br from-[#1f1808] to-[#080808] p-6 text-white">
        <p className="text-sm font-semibold opacity-80">{t('exercises.rezultat')}</p>
        <p className="text-4xl font-extrabold">{score} / {total} · {p}%</p>
        <p className="mt-1 opacity-90">{p >= 90 ? t('exercises.vidminno_tema_zasvoiena') : p >= 70 ? t('exercises.dobre_kilka_momentiv_varto') : p >= 50 ? t('exercises.nepohano_ale_temu_varto') : t('exercises.povernisia_do_poiasnennia_i')}</p>
      </div>
      {wrong.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-3 text-lg font-bold">{t('exercises.rozbir_pomylok')}</h3>
          <div className="space-y-3">
            {wrong.map((r, k) => (
              <div key={k} className="rounded-2xl border border-slate-200 p-4 dark:border-white/10">
                <p className="font-semibold">{prompt(r.item)}</p>
                <p className="mt-1 text-sm"><span className="text-rose-600 dark:text-rose-300">{t('exercises.tvoia_vidpovid')} {r.given || '—'}</span></p>
                <p className="text-sm"><span className="text-emerald-700 dark:text-emerald-300">{t('exercises.pravylno_2')} {rightAnswer(r.item)}</span></p>
                {r.item.why && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{r.item.why}</p>}
                <a href={`/teacher?q=${encodeURIComponent(t('ai.ask_why', { task: prompt(r.item), given: r.given || '—', right: rightAnswer(r.item) }))}`} className="mt-2 inline-block text-sm font-bold text-[#F5D77A] underline">{t('ai.ask_link')}</a>
              </div>
            ))}
          </div>
        </div>
      )}
      {onExit && <Btn className="mt-6" onClick={onExit}>{finishLabel}</Btn>}
    </div>
  );
}
