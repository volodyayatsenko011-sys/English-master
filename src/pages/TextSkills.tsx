import { useState, type ReactNode } from 'react';
import { go } from '../lib/nav';
import { READING, WRITING, WRITING_RULES } from '../data/skills';
import { useData, markDone } from '../lib/store';
import { Card, Btn, Pill, PageHead, Back, Say, Tabs, Empty } from '../components/ui';
import { Runner } from '../components/Exercises';
import { allExercises } from './Practice';
import { cx, sample } from '../lib/util';
import { t } from '../i18n';

// ============================ READING ============================
export function Reading() {
  const d = useData();
  return (
    <div>
      <PageHead title="Reading" sub={t('textSkills.teksty_riznoi_skladnosti_z')} />
      <div className="grid gap-3 sm:grid-cols-2">
        {READING.map(tx => (
          <Card key={tx.id} onClick={() => go(`text-${tx.id}`)}>
            <div className="flex gap-1.5"><Pill>{tx.level}</Pill>{d.done[tx.id] != null && <Pill tone="green">{d.done[tx.id]}%</Pill>}</div>
            <p className="mt-2 text-xl font-bold">{tx.title}</p>
            <p className="mt-1 line-clamp-2 text-slate-600 dark:text-slate-400">{tx.paras[0][0]}</p>
            <p className="mt-2 text-xs text-slate-500">{tx.paras.reduce((a, p) => a + p[0].split(' ').length, 0)}  {t('textSkills.sliv')} {tx.questions.length}  {t('textSkills.pytan')}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function TextPage({ id }: { id: string }) {
  const tx = READING.find(x => x.id === id);
  const [open, setOpen] = useState<Record<number, boolean>>({});
  const [all, setAll] = useState(false);
  const [quiz, setQuiz] = useState(false);
  if (!tx) return <Empty title={t('textSkills.tekst_ne_znaideno')} text="" action={<a href="/reading"><Btn>{t('textSkills.do_tekstiv')}</Btn></a>} />;
  return (
    <div>
      <Back to="reading" label={t('textSkills.usi_teksty')} />
      <Pill>{tx.level}</Pill>
      <h1 className="mb-5 mt-2 text-3xl font-extrabold sm:text-4xl">{tx.title}</h1>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card>
          <div className="mb-4 flex flex-wrap gap-2">
            {tx.paras[0][1] && <Btn kind="soft" onClick={() => setAll(a => !a)}>{all ? t('textSkills.skhovaty_pereklad') : t('textSkills.pokazaty_ves_pereklad')}</Btn>}
            <Say text={tx.paras.map(p => p[0]).join(' ')} label={t('textSkills.proslukhaty_tekst')} className="!px-3" />
          </div>
          <div className="space-y-4">
            {tx.paras.map(([en, uk], i) => (
              <div key={i}>
                <p className="text-lg leading-relaxed">{en}</p>
                {!uk ? null : (all || open[i]) ? <p className="mt-1 rounded-xl bg-violet-50 p-2.5 text-slate-700 dark:bg-white/5 dark:text-slate-300">{uk}</p>
                  : <button onClick={() => setOpen(o => ({ ...o, [i]: true }))} className="mt-1 min-h-9 text-sm font-semibold text-violet-700 dark:text-cyan-300">{t('textSkills.pereklad_abzatsu')}</button>}
              </div>
            ))}
          </div>
        </Card>
        <div className="space-y-6">
          <Card>
            <h2 className="mb-2 text-xl font-bold">{t('textSkills.novi_slova')}</h2>
            <ul className="space-y-1.5">{tx.glossary.map(([en, uk]) => <li key={en} className="flex items-center gap-2"><Say text={en} /><span><b>{en}</b> — {uk}</span></li>)}</ul>
          </Card>
          <Card>
            <h2 className="mb-3 text-xl font-bold">{t('textSkills.perevirka_rozuminnia')}</h2>
            {quiz ? <Runner items={tx.questions} onFinish={(s, n) => markDone(tx.id, `Reading: ${tx.title}`, Math.round((s / n) * 100))} onExit={() => setQuiz(false)} finishLabel={t('textSkills.zakryty')} />
              : <Btn onClick={() => setQuiz(true)}>{t('textSkills.vidpovisty_na_pytannia')}{tx.questions.length})</Btn>}
          </Card>
        </div>
      </div>
    </div>
  );
}

// ============================ WRITING ============================
export function Writing() {
  const d = useData();
  const [tab, setTab] = useState<'tasks' | 'build'>('tasks');
  const [run, setRun] = useState(0);
  return (
    <div>
      <PageHead title="Writing" sub={t('textSkills.vid_pobudovy_rechen_do')} />
      <Tabs value={tab} onChange={setTab} items={[['tasks', t('textSkills.pysmovi_zavdannia')], ['build', t('textSkills.pobudova_rechen')]]} />
      {tab === 'tasks' ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {WRITING.map(w => (
            <Card key={w.id} onClick={() => go(`write-${w.id}`)}>
              <div className="flex gap-1.5"><Pill>{w.level}</Pill><Pill tone="slate">{t('textSkills.vid')} {w.minWords}  {t('textSkills.sliv_2')}</Pill>{d.done[w.id] != null && <Pill tone="green">{d.done[w.id]}%</Pill>}</div>
              <p className="mt-2 text-xl font-bold">{w.title}</p>
              <p className="mt-1 text-slate-600 dark:text-slate-400">{w.task}</p>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="max-w-3xl">
          <p className="mb-4 text-slate-600 dark:text-slate-400">{t('textSkills.10_zavdan_sklady_rechennia')}</p>
          <Runner key={run} items={sample(allExercises().filter(e => e.t === 'order' || e.t === 'translate'), 10)}
            onFinish={(s, n) => markDone('w-build', t('textSkills.pobudova_rechen'), Math.round((s / n) * 100))} onExit={() => setRun(r => r + 1)} finishLabel={t('textSkills.novi_rechennia')} />
        </Card>
      )}
    </div>
  );
}

const DRAFT = (id: string) => `em-draft-${id}`;

export function WritePage({ id }: { id: string }) {
  const w = WRITING.find(x => x.id === id);
  const [text, setText] = useState(() => { try { return localStorage.getItem(DRAFT(id)) ?? ''; } catch { return ''; } });
  const [checked, setChecked] = useState(false);
  const [model, setModel] = useState(false);
  if (!w) return <Empty title={t('textSkills.zavdannia_ne_znaideno')} text="" action={<a href="/writing"><Btn>{t('textSkills.do_zavdan')}</Btn></a>} />;

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const lower = text.toLowerCase();
  const must = w.must.map(m => ({ ...m, ok: new RegExp(m.re, 'i').test(lower) }));
  const errors = WRITING_RULES.flatMap(r => {
    const found = text.match(new RegExp(r.re.source, r.re.flags.includes('g') ? r.re.flags : r.re.flags + 'g'));
    return found ? [{ msg: r.msg, hits: [...new Set(found.map(f => f.trim()))].slice(0, 3) }] : [];
  });
  const sentencesOk = /[.!?]\s*$/.test(text.trim());
  const capOk = /^[A-Z]/.test(text.trim());
  const checks = [words >= w.minWords, ...must.map(m => m.ok), errors.length === 0, sentencesOk, capOk];
  const score = Math.round((checks.filter(Boolean).length / checks.length) * 100);

  const save = (v: string) => { setText(v); setChecked(false); try { localStorage.setItem(DRAFT(id), v); } catch { /* */ } };

  return (
    <div>
      <Back to="writing" label={t('textSkills.usi_zavdannia')} />
      <div className="flex gap-1.5"><Pill>{w.level}</Pill><Pill tone="slate">{t('textSkills.vid')} {w.minWords}  {t('textSkills.sliv_2')}</Pill></div>
      <h1 className="mb-1 mt-2 text-3xl font-extrabold">{w.title}</h1>
      <p className="mb-5 text-lg text-slate-700 dark:text-slate-300">{w.task}</p>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card>
          <textarea value={text} onChange={e => save(e.target.value)} rows={10} placeholder={t('textSkills.pyshy_anhliiskoiu_tut_chernetka')}
            autoCapitalize="sentences" spellCheck={false} aria-label={t('textSkills.tvii_tekst')}
            className="w-full resize-y rounded-2xl border-2 border-slate-200 bg-white p-4 text-base leading-relaxed outline-none focus:border-violet-500 dark:border-white/10 dark:bg-white/5" />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <span className={cx('text-sm font-semibold', words >= w.minWords ? 'text-emerald-600' : 'text-slate-500')}>{t('textSkills.sliv_3')} {words} / {w.minWords}</span>
            <Btn disabled={!words} onClick={() => { setChecked(true); markDone(w.id, `Writing: ${w.title}`, score); }}>{t('textSkills.pereviryty_tekst')}</Btn>
          </div>
        </Card>
        <div className="space-y-6">
          <Card>
            <h2 className="mb-3 text-xl font-bold">{t('textSkills.vymohy_do_tekstu')}</h2>
            <ul className="space-y-2">
              <Check ok={words >= w.minWords} show={checked}>{t('textSkills.obsiah_shchonaimenshe')} {w.minWords}  {t('textSkills.sliv_2')}</Check>
              {must.map(m => <Check key={m.re} ok={m.ok} show={checked}>{m.hint}</Check>)}
              <Check ok={capOk} show={checked}>{t('textSkills.tekst_pochynaietsia_z_velykoi')}</Check>
              <Check ok={sentencesOk} show={checked}>{t('textSkills.rechennia_zakinchuiutsia_krapkoiu_abo')}</Check>
            </ul>
          </Card>
          {checked && (
            <Card>
              <div className="flex items-center justify-between"><h2 className="text-xl font-bold">{t('textSkills.hramatychna_perevirka')}</h2><Pill tone={score >= 80 ? 'green' : score >= 50 ? 'amber' : 'rose'}>{score}%</Pill></div>
              {errors.length === 0 ? <p className="mt-2 text-emerald-700 dark:text-emerald-300">{t('textSkills.typovykh_pomylok_ne_znaideno')}</p> : (
                <ul className="mt-3 space-y-2">{errors.map(e => (
                  <li key={e.msg} className="rounded-xl bg-rose-50 p-3 text-sm dark:bg-rose-500/15"><p className="font-semibold">{e.msg}</p><p className="text-rose-700 dark:text-rose-200">{t('textSkills.znaideno')}{e.hits.join('», «')}»</p></li>
                ))}</ul>
              )}
              <p className="mt-3 text-xs text-slate-500">{t('textSkills.avtomatyka_lovyt_poshyreni_pomylky')}</p>
            </Card>
          )}
          <Card>
            <button className="flex min-h-10 w-full items-center justify-between text-left text-xl font-bold" onClick={() => setModel(m => !m)}>{t('textSkills.zrazok_vidpovidi')} <span>{model ? '−' : '+'}</span></button>
            {model && <div className="mt-2"><p className="leading-relaxed">{w.model}</p><Say text={w.model} label={t('textSkills.proslukhaty')} className="mt-2 !px-3" /></div>}
          </Card>
        </div>
      </div>
    </div>
  );
}

function Check({ ok, show, children }: { ok: boolean; show: boolean; children: ReactNode }) {
  return (
    <li className="flex gap-2.5">
      <span className={cx('grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold', !show ? 'bg-slate-200 text-slate-500 dark:bg-white/10' : ok ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white')}>{!show ? '•' : ok ? '✓' : '✗'}</span>
      <span>{children}</span>
    </li>
  );
}
