import { useEffect, useState } from 'react';
import { DIALOGUES, DICTATION, SOUNDS, UK_US, PRON_DIFF, SITUATIONS } from '../data/skills';
import { useData, markDone, setSettings } from '../lib/store';
import { Card, Btn, Pill, PageHead, Say, Tabs } from '../components/ui';
import { Runner } from '../components/Exercises';
import { speak, speakLines, stopSpeak, canSpeak, same, cx } from '../lib/util';
import { t } from '../i18n';

function NoAudio() {
  if (canSpeak()) return null;
  return <p className="mb-4 rounded-2xl bg-amber-100 p-3 text-amber-900 dark:bg-amber-400/15 dark:text-amber-100">{t('audioSkills.tvii_brauzer_ne_pidtrymuie')}</p>;
}

function AccentSwitch() {
  const d = useData();
  return (
    <div className="flex items-center gap-1 rounded-2xl bg-white p-1 ring-1 ring-slate-200 dark:bg-white/5 dark:ring-white/10" role="group" aria-label={t('audioSkills.aktsent_ozvuchennia')}>
      {(['en-GB', 'en-US'] as const).map(a => (
        <button key={a} onClick={() => setSettings({ accent: a })} className={cx('min-h-10 rounded-xl px-3 text-sm font-bold', d.settings.accent === a ? 'bg-violet-500 text-black' : '')}>{a === 'en-GB' ? 'British' : 'American'}</button>
      ))}
    </div>
  );
}

// ============================ LISTENING ============================
export function Listening() {
  const d = useData();
  const [tab, setTab] = useState<'dialogs' | 'dictation'>('dialogs');
  const [open, setOpen] = useState<string | null>(null);
  const dlg = DIALOGUES.find(x => x.id === open);
  useEffect(() => () => stopSpeak(), []);

  if (dlg) return <DialogueView id={dlg.id} onBack={() => { stopSpeak(); setOpen(null); }} />;
  return (
    <div>
      <PageHead title="Listening" sub={t('audioSkills.dialohy_z_realnykh_sytuatsii')}><AccentSwitch /></PageHead>
      <NoAudio />
      <Tabs value={tab} onChange={setTab} items={[['dialogs', t('audioSkills.dialohy')], ['dictation', t('audioSkills.dyktant')]]} />
      {tab === 'dialogs' ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {DIALOGUES.map(x => (
            <Card key={x.id} onClick={() => setOpen(x.id)}>
              <div className="flex gap-1.5"><Pill>{x.level}</Pill>{d.done[x.id] != null && <Pill tone="green">{d.done[x.id]}%</Pill>}</div>
              <p className="mt-2 text-lg font-bold">{x.title}</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">{x.situation}</p>
              <p className="mt-2 text-xs text-slate-500">{x.lines.length}  {t('audioSkills.replik')} {x.questions.length}  {t('audioSkills.pytannia')}</p>
            </Card>
          ))}
        </div>
      ) : <Dictation />}
    </div>
  );
}

function DialogueView({ id, onBack }: { id: string; onBack: () => void }) {
  const x = DIALOGUES.find(q => q.id === id)!;
  const [cur, setCur] = useState(-1);
  const [text, setText] = useState(false);
  const [tr, setTr] = useState(false);
  const [rate, setRate] = useState(0.9);
  const [quiz, setQuiz] = useState(false);
  const speakers = [...new Set(x.lines.map(l => l.s))];
  return (
    <div>
      <button onClick={onBack} className="mb-4 inline-flex min-h-11 items-center gap-1.5 font-semibold text-violet-700 dark:text-violet-300">{t('audioSkills.usi_dialohy')}</button>
      <div className="mb-5"><Pill>{x.level}</Pill><h1 className="mt-2 text-3xl font-extrabold">{x.title}</h1><p className="text-slate-600 dark:text-slate-300">{x.situation}</p></div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Card>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Btn onClick={() => (cur >= 0 ? (stopSpeak(), setCur(-1)) : speakLines(x.lines, setCur, rate))}>{cur >= 0 ? t('audioSkills.stop') : t('audioSkills.slukhaty_dialoh')}</Btn>
            <label className="flex items-center gap-2 text-sm font-semibold">{t('audioSkills.shvydkist')}<select value={rate} onChange={e => setRate(+e.target.value)} className="min-h-10 rounded-xl border border-slate-200 bg-white px-2 text-base dark:border-white/10 dark:bg-[#141414]">
                <option value={0.7}>{t('audioSkills.povilno')}</option><option value={0.9}>{t('audioSkills.normalno')}</option><option value={1.05}>{t('audioSkills.shvydko')}</option>
              </select>
            </label>
          </div>
          <div className="mb-4 flex flex-wrap gap-2">
            <Btn kind="soft" onClick={() => setText(tx => !tx)}>{text ? t('audioSkills.skhovaty_tekst') : t('audioSkills.pokazaty_tekst')}</Btn>
            {text && x.lines[0]?.uk && <Btn kind="soft" onClick={() => setTr(tx => !tx)}>{tr ? t('audioSkills.bez_perekladu') : t('audioSkills.z_perekladom')}</Btn>}
          </div>
          {!text && <p className="text-slate-500">{t('audioSkills.spershu_sprobui_zrozumity_na')}</p>}
          {text && (
            <ul className="space-y-2">
              {x.lines.map((l, i) => (
                <li key={i} className={cx('flex gap-2 rounded-2xl p-2.5 transition', cur === i && 'bg-cyan-50 ring-2 ring-[#D4AF37] dark:bg-cyan-400/10')}>
                  <span className={cx('h-fit shrink-0 rounded-lg px-2 py-0.5 text-xs font-bold', speakers.indexOf(l.s) % 2 ? 'bg-cyan-100 text-cyan-800 dark:bg-cyan-400/20 dark:text-cyan-100' : 'bg-violet-100 text-violet-800 dark:bg-violet-500/25 dark:text-violet-100')}>{l.s}</span>
                  <div className="min-w-0 flex-1"><p className="font-semibold">{l.en}</p>{tr && l.uk && <p className="text-sm text-slate-600 dark:text-slate-400">{l.uk}</p>}</div>
                  <Say text={l.en} />
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <h2 className="mb-3 text-xl font-bold">{t('audioSkills.perevir_rozuminnia')}</h2>
          {quiz ? <Runner items={x.questions} onFinish={(s, n) => markDone(x.id, `Listening: ${x.title}`, Math.round((s / n) * 100))} onExit={() => setQuiz(false)} finishLabel={t('audioSkills.zakryty')} />
            : <><p className="mb-3 text-slate-600 dark:text-slate-400">{x.questions.length}  {t('audioSkills.pytannia_za_dialohom_mozhna')}</p><Btn onClick={() => setQuiz(true)}>{t('audioSkills.pochaty')}</Btn></>}
        </Card>
      </div>
    </div>
  );
}

function Dictation() {
  const [lvl, setLvl] = useState<'A0' | 'A1'>('A0');
  const list = DICTATION.filter(x => x.level === lvl);
  const [i, setI] = useState(0);
  const [val, setVal] = useState('');
  const [res, setRes] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const item = list[i];
  const done = i >= list.length;
  const reset = (l: 'A0' | 'A1') => { setLvl(l); setI(0); setVal(''); setRes(null); setScore(0); };
  return (
    <Card className="max-w-2xl">
      <div className="mb-4 flex gap-2">{(['A0', 'A1'] as const).map(l => <button key={l} onClick={() => reset(l)} className={cx('min-h-10 rounded-xl px-4 font-bold', l === lvl ? 'bg-violet-500 text-black' : 'bg-slate-100 dark:bg-white/10')}>{l}</button>)}</div>
      {done ? (
        <div><p className="text-2xl font-bold">{t('audioSkills.rezultat')} {score} / {list.length}</p><Btn className="mt-4" onClick={() => reset(lvl)}>{t('audioSkills.shche_raz')}</Btn></div>
      ) : (
        <div>
          <p className="mb-3 text-sm text-slate-500">{t('audioSkills.rechennia')} {i + 1}  {t('audioSkills.z')} {list.length}{t('audioSkills.proslukhai_i_zapyshy_rozdilovi')}</p>
          <div className="mb-4 flex flex-wrap gap-2">
            <Btn onClick={() => speak(item.en)}>{t('audioSkills.proslukhaty')}</Btn>
            <Btn kind="soft" onClick={() => speak(item.en, { rate: 0.6 })}>{t('audioSkills.povilno_2')}</Btn>
          </div>
          <form onSubmit={e => { e.preventDefault(); if (res != null || !val.trim()) return; const ok = same(val, [item.en]); setRes(ok); if (ok) setScore(s => s + 1); }}>
            <input value={val} onChange={e => setVal(e.target.value)} disabled={res != null} autoCapitalize="off" autoCorrect="off" spellCheck={false}
              placeholder={t('audioSkills.pyshy_shcho_chuiesh')} className="min-h-12 w-full rounded-2xl border-2 border-slate-200 bg-white px-4 text-base outline-none focus:border-violet-500 dark:border-white/10 dark:bg-white/5" />
            {res == null && <Btn type="submit" className="mt-3" disabled={!val.trim()}>{t('audioSkills.pereviryty')}</Btn>}
          </form>
          {res != null && (
            <div className={cx('mt-4 rounded-2xl p-4', res ? 'bg-emerald-50 dark:bg-emerald-500/15' : 'bg-rose-50 dark:bg-rose-500/15')}>
              <p className="font-bold">{res ? t('audioSkills.pravylno') : t('audioSkills.ne_zovsim')}</p>
              <p>{t('audioSkills.rechennia_2')} <b>{item.en}</b></p>
              <Btn className="mt-3" onClick={() => { setI(i + 1); setVal(''); setRes(null); if (i + 1 >= list.length) markDone(`dictation-${lvl}`, t('audioSkills.dyktant_2', { lvl: lvl }), Math.round(((score) / list.length) * 100)); }}>{t('audioSkills.dali')}</Btn>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

// ============================ SPEAKING ============================
export function Speaking() {
  const [tab, setTab] = useState<'sit' | 'sounds' | 'ukus'>('sit');
  return (
    <div>
      <PageHead title="Speaking" sub={t('audioSkills.rozmovni_sytuatsii_fonetyka_ta')}><AccentSwitch /></PageHead>
      <NoAudio />
      <p className="mb-4 rounded-2xl bg-violet-50 p-3 text-sm text-violet-900 dark:bg-white/5 dark:text-violet-100">{t('audioSkills.metod_tin_shadowing_proslukhai')}</p>
      <Tabs value={tab} onChange={setTab} items={[['sit', t('audioSkills.rozmovni_sytuatsii')], ['sounds', t('audioSkills.fonetyka')], ['ukus', 'British vs American']]} />
      {tab === 'sit' && <Situations />}
      {tab === 'sounds' && (
        <div className="grid gap-3 md:grid-cols-2">
          {SOUNDS.map(s => (
            <Card key={s.ipa}>
              <div className="flex items-center gap-3"><span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#F5D77A] to-[#B8962B] text-xl font-black text-black">/{s.ipa}/</span><div><p className="text-lg font-bold">{s.title}</p><p className="text-sm text-slate-600 dark:text-slate-400">{s.tip}</p></div></div>
              <div className="mt-3 flex flex-wrap gap-2">{s.words.map(w => (
                <button key={w} onClick={() => speak(w, { rate: 0.75 })} className="min-h-10 rounded-xl bg-slate-100 px-3 font-semibold hover:bg-violet-100 dark:bg-white/10 dark:hover:bg-white/15">🔊 {w}</button>
              ))}</div>
            </Card>
          ))}
        </div>
      )}
      {tab === 'ukus' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <h2 className="mb-3 text-xl font-bold">{t('audioSkills.rizni_slova')}</h2>
            <div className="overflow-x-auto"><table className="w-full text-left">
              <thead><tr className="text-sm text-slate-500"><th className="pb-2 font-semibold">{t('audioSkills.ukrainskoiu')}</th><th className="pb-2 font-semibold">🇬🇧 British</th><th className="pb-2 font-semibold">🇺🇸 American</th></tr></thead>
              <tbody>{UK_US.map(r => (
                <tr key={r.uk} className="border-t border-slate-100 align-top dark:border-white/10"><td className="py-2 pr-2">{r.uk}{r.note && <p className="text-xs text-amber-700 dark:text-amber-300">{r.note}</p>}</td>
                  <td className="py-2 pr-2"><button className="font-semibold hover:underline" onClick={() => speak(r.gb, { accent: 'en-GB' })}>{r.gb}</button></td>
                  <td className="py-2"><button className="font-semibold hover:underline" onClick={() => speak(r.us, { accent: 'en-US' })}>{r.us}</button></td></tr>
              ))}</tbody>
            </table></div>
          </Card>
          <Card>
            <h2 className="mb-3 text-xl font-bold">{t('audioSkills.rizna_vymova')}</h2>
            <ul className="space-y-3">{PRON_DIFF.map(p => (
              <li key={p.word} className="rounded-2xl bg-slate-50 p-3 dark:bg-white/5">
                <div className="flex flex-wrap items-center gap-2"><b className="text-lg">{p.word}</b>
                  <button onClick={() => speak(p.word, { accent: 'en-GB', rate: 0.8 })} className="min-h-9 rounded-lg bg-white px-2.5 text-sm font-semibold ring-1 ring-slate-200 dark:bg-white/10 dark:ring-white/10">{t('audioSkills.slukhaty')}</button>
                  <button onClick={() => speak(p.word, { accent: 'en-US', rate: 0.8 })} className="min-h-9 rounded-lg bg-white px-2.5 text-sm font-semibold ring-1 ring-slate-200 dark:bg-white/10 dark:ring-white/10">{t('audioSkills.slukhaty_2')}</button></div>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{p.note}</p>
              </li>
            ))}</ul>
            <p className="mt-3 text-xs text-slate-500">{t('audioSkills.aktsent_ozvuchennia_zalezhyt_vid')}</p>
          </Card>
        </div>
      )}
    </div>
  );
}

function Situations() {
  const d = useData();
  const [open, setOpen] = useState(SITUATIONS[0].id);
  const s = SITUATIONS.find(x => x.id === open)!;
  const [shown, setShown] = useState<Record<number, boolean>>({});
  const [selfOk, setSelfOk] = useState<Record<number, boolean>>({});
  useEffect(() => { setShown({}); setSelfOk({}); }, [open]);
  const rated = Object.keys(selfOk).length;
  return (
    <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col">
        {SITUATIONS.map(x => (
          <button key={x.id} onClick={() => setOpen(x.id)} className={cx('min-h-12 shrink-0 rounded-2xl px-4 text-left font-semibold', x.id === open ? 'bg-violet-500 text-black' : 'bg-white ring-1 ring-slate-200 dark:bg-white/5 dark:ring-white/10')}>
            {x.title} <span className="text-xs opacity-70">{x.level}{d.done[x.id] != null ? ' · ✓' : ''}</span>
          </button>
        ))}
      </div>
      <div className="space-y-5">
        <Card>
          <h2 className="mb-2 text-xl font-bold">{t('audioSkills.korysni_frazy')} {s.title}</h2>
          <ul className="divide-y divide-slate-100 dark:divide-white/10">{s.lines.map(l => (
            <li key={l.en} className="flex items-center gap-3 py-2.5"><Say text={l.en} /><div><p className="font-semibold">{l.en}</p>{l.uk && <p className="text-sm text-slate-500 dark:text-slate-400">{l.uk}</p>}</div></li>
          ))}</ul>
        </Card>
        <Card>
          <h2 className="mb-1 text-xl font-bold">{t('audioSkills.praktyka_vidpovidei')}</h2>
          <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">{t('audioSkills.proslukhai_pytannia_vidpovidai_uholos')}</p>
          <div className="space-y-3">{s.prompts.map((p, i) => (
            <div key={i} className="rounded-2xl border border-slate-200 p-4 dark:border-white/10">
              <div className="flex items-center gap-2"><Say text={p.q} /><p className="font-bold">{p.q}</p></div>
              {p.uk && <p className="text-sm text-slate-500">{p.uk}</p>}
              {!shown[i] ? <Btn kind="soft" className="mt-3" onClick={() => setShown(x => ({ ...x, [i]: true }))}>{t('audioSkills.ia_vidpoviv_la_pokazaty')}</Btn> : (
                <div className="mt-3">
                  <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 dark:bg-emerald-500/15"><Say text={p.model} /><p className="font-semibold">{p.model}</p></div>
                  <div className="mt-2 flex gap-2">
                    <button onClick={() => setSelfOk(x => ({ ...x, [i]: true }))} className={cx('min-h-10 rounded-xl px-3 text-sm font-semibold', selfOk[i] === true ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-white/10')}>{t('audioSkills.skazav_la_skhozhe')}</button>
                    <button onClick={() => setSelfOk(x => ({ ...x, [i]: false }))} className={cx('min-h-10 rounded-xl px-3 text-sm font-semibold', selfOk[i] === false ? 'bg-rose-600 text-white' : 'bg-slate-100 dark:bg-white/10')}>{t('audioSkills.shche_potrenuiusia')}</button>
                  </div>
                </div>
              )}
            </div>
          ))}</div>
          {rated === s.prompts.length && (
            <Btn className="mt-4" onClick={() => markDone(s.id, `Speaking: ${s.title}`, Math.round((Object.values(selfOk).filter(Boolean).length / s.prompts.length) * 100))}>{t('audioSkills.zberehty_rezultat')}</Btn>
          )}
        </Card>
      </div>
    </div>
  );
}
