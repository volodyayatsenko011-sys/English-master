import { useState } from 'react';
import { go } from '../lib/nav';
import { useData, markDone } from '../lib/store';
import { topicAccuracy } from '../lib/progress';
import { GRAMMAR, PLANNED, GROUPS, topicById } from '../data/grammar';
import { LEVELS, type Example } from '../types';
import { Card, Btn, Pill, PageHead, Back, Prose, Say, Empty, Tabs } from '../components/ui';
import { Runner } from '../components/Exercises';
import { cx } from '../lib/util';
import { t } from '../i18n';

/** Рівень опанування теми: 0 — не почато, 1 — вправи пройдено, 2 — ≥70%, 3 — ≥90%. */
function mastery(done: number | undefined, acc: number | null) {
  const v = done ?? -1;
  if (v >= 90) return 3;
  if (v >= 70) return 2;
  if (v >= 0 || acc != null) return 1;
  return 0;
}
const fold = (s: string) => s.toLowerCase().replace(/[’'ʼ`]/g, '').replace(/ё/g, 'е');
const HAY = new Map(GRAMMAR.map(g => [g.id, fold([g.title, g.summary, g.group, g.simple, ...g.rules, ...g.formulas.map(f => `${f.label} ${f.f}`), ...g.examples.map(e => `${e.en} ${e.uk}`), ...g.mistakes.map(m => `${m.wrong} ${m.right}`)].join(' '))]));
const M_LABEL = [t('grammar.ne_vidkryto'), t('grammar.rozpochato'), t('grammar.opanovano'), t('grammar.maisternist')];

export function Grammar() {
  const d = useData();
  const [q, setQ] = useState('');
  const [lvl, setLvl] = useState<string>('all');
  // Пошук по всьому змісту теми: назва, опис, група, правила, формули, приклади, типові помилки
  const terms = fold(q).split(/\s+/).filter(Boolean);
  const hay = (id: string) => HAY.get(id) ?? '';
  const match = (title: string, level: string, id?: string) =>
    (lvl === 'all' || level === lvl) && terms.every(x => fold(title).includes(x) || (!!id && hay(id).includes(x)));
  const mastered = GRAMMAR.filter(tx => mastery(d.done[`g-${tx.id}`], topicAccuracy(d, tx.id)) >= 2).length;

  return (
    <div>
      <section className="clip-hud hud-grid relative mb-5 overflow-hidden border border-[#D4AF37]/40 bg-gradient-to-br from-[#1c1505] to-[#080808] p-6">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#D4AF37]/20 blur-3xl" />
        <p className="text-xs font-bold uppercase tracking-[.3em] text-[#D4AF37]">{t('grammar.akademiia_hramatyky')}</p>
        <h1 className="font-display text-4xl font-black">{t('grammar.derevo_navychok')}</h1>
        <p className="mt-1 max-w-2xl text-white/65">{t('grammar.kozhna_tema_navychka_poiasnennia')}</p>
        <div className="mt-4 flex flex-wrap items-center gap-5">
          <p className="font-display text-4xl font-black text-[#F5D77A] tabular-nums">{mastered}<span className="text-xl text-white/40">/{GRAMMAR.length}</span></p>
          <p className="text-sm text-white/60">{t('grammar.navychok_opanovano_shche')} {PLANNED.length}  {t('grammar.vidkryiutsia_v_nastupnykh_etapakh')}</p>
        </div>
      </section>

      <div className="mb-5 flex flex-wrap gap-3">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder={t('grammar.search_ph')} type="search" aria-label={t('grammar.poshuk_temy')}
          className="min-h-11 min-w-0 flex-1 rounded-xl border border-white/10 bg-[#141414] px-4 text-base outline-none focus:border-[#D4AF37]" />
        <select value={lvl} onChange={e => setLvl(e.target.value)} aria-label={t('grammar.riven')} className="min-h-11 rounded-xl border border-white/10 bg-[#141414] px-3 text-base">
          <option value="all">{t('grammar.usi_rivni')}</option>{LEVELS.map(l => <option key={l}>{l}</option>)}
        </select>
      </div>

      {terms.length > 0 && !GRAMMAR.some(tx => match(tx.title, tx.level, tx.id)) && <Empty title={t('grammar.no_results')} text={t('grammar.no_results_hint')} />}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {GROUPS.map(g => {
          const ready = GRAMMAR.filter(tx => tx.group === g && match(tx.title, tx.level, tx.id));
          const plan = PLANNED.filter(tx => tx.group === g && match(tx.title, tx.level));
          if (!ready.length && !plan.length) return null;
          const got = ready.filter(tx => mastery(d.done[`g-${tx.id}`], topicAccuracy(d, tx.id)) >= 2).length;
          return (
            <section key={g} className="rounded-3xl border border-white/10 bg-[#111] p-4" aria-label={t('grammar.hilka', { g: g })}>
              <div className="mb-3 flex items-center justify-between"><h2 className="font-display text-lg font-black">{g}</h2><span className="text-xs font-bold text-[#D4AF37]">{got}/{ready.length + plan.length}</span></div>
              <ol className="relative space-y-2 pl-6">
                <span className="absolute bottom-3 left-[11px] top-3 w-0.5 bg-gradient-to-b from-[#D4AF37]/70 via-[#D4AF37]/25 to-white/5" aria-hidden />
                {ready.map(tx => {
                  const acc = topicAccuracy(d, tx.id);
                  const m = mastery(d.done[`g-${tx.id}`], acc);
                  return (
                    <li key={tx.id} className="relative">
                      <span className={cx('absolute -left-6 top-3.5 grid h-6 w-6 place-items-center rounded-full border-2 text-[10px] font-black', m >= 2 ? 'border-[#F5D77A] bg-[#D4AF37] text-black' : m === 1 ? 'border-[#D4AF37] bg-[#080808] text-[#F5D77A]' : 'border-white/25 bg-[#080808] text-white/40')} aria-hidden>{m >= 2 ? '✓' : tx.level.slice(1)}</span>
                      <a href={`/topic-${tx.id}`} className={cx('block rounded-2xl border p-3 transition hover:-translate-y-0.5', m === 3 ? 'border-[#F5D77A] bg-gradient-to-br from-[#2a2008] to-[#141414]' : m === 2 ? 'border-[#D4AF37]/50 bg-[#141414]' : 'border-white/10 bg-[#141414] hover:border-[#D4AF37]/50')}>
                        <span className="flex items-center justify-between gap-2"><span className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37]">{tx.level} · {M_LABEL[m]}</span><span className="flex gap-0.5 text-xs">{[1, 2, 3].map(i => <span key={i} className={i <= m ? 'text-[#F5D77A]' : 'text-white/15'}>◆</span>)}</span></span>
                        <span className="mt-0.5 block font-bold leading-snug">{tx.title}</span>
                        <span className="block text-xs text-white/50">{acc != null ? t('grammar.tochnist', { acc: acc }) : ''}{tx.summary}</span>
                      </a>
                    </li>
                  );
                })}
                {plan.map(tx => (
                  <li key={tx.id} className="relative opacity-55">
                    <span className="absolute -left-6 top-3 grid h-6 w-6 place-items-center rounded-full border-2 border-white/15 bg-[#080808] text-[10px]" aria-hidden>🔒</span>
                    <div className="rounded-2xl border border-dashed border-white/10 p-3"><span className="text-[10px] font-black uppercase tracking-widest text-white/40">{tx.level}  {t('grammar.nastupnyi_etap')}</span><span className="block font-semibold text-white/60">{tx.title}</span></div>
                  </li>
                ))}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function ExampleRow({ e }: { e: Example }) {
  return (
    <li className="flex gap-2 py-2.5">
      <Say text={e.en} />
      <div className="min-w-0">
        <p className="font-semibold">{e.en}</p>
        {e.uk && <p className="text-slate-600 dark:text-slate-400">{e.uk}</p>}
        {e.note && <p className="mt-1 rounded-xl bg-cyan-50 px-3 py-1.5 text-sm text-cyan-900 dark:bg-cyan-400/10 dark:text-cyan-100"><b>{t('grammar.rozbir')}</b> {e.note}</p>}
      </div>
    </li>
  );
}

export function TopicPage({ id }: { id: string }) {
  const tx = topicById(id);
  const [tab, setTab] = useState<'theory' | 'practice'>('theory');
  const [run, setRun] = useState(0);
  if (!tx) return <Empty title={t('grammar.temu_ne_znaideno')} text={t('grammar.mozhlyvo_vona_shche_v')} action={<a href="/grammar"><Btn>{t('grammar.do_akademii')}</Btn></a>} />;
  const all = [...GRAMMAR];
  const i = all.indexOf(tx);
  const sections: [string, string][] = [['explain', t('grammar.poiasnennia')], ['simple', t('grammar.prostymy_slovamy')], ['formulas', t('grammar.formuly')], ['forms', t('grammar.formy')], ['examples', t('grammar.pryklady')], ['rules', t('grammar.pravyla')], ['exceptions', t('grammar.vyniatky')], ['mistakes', t('grammar.pomylky')], ...(tx.compare ? [['compare', t('grammar.porivniannia')] as [string, string]] : []), ...(tx.related?.length ? [['related', t('grammar.related')] as [string, string]] : [])];

  return (
    <div>
      <Back to="grammar" label={t('grammar.derevo_navychok')} />
      <div className="mb-5">
        <div className="flex gap-2"><Pill>{tx.level}</Pill><Pill tone="slate">{tx.group}</Pill></div>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{tx.title}</h1>
        <p className="mt-1 text-lg text-slate-600 dark:text-slate-300">{tx.summary}</p>
      </div>
      <Tabs value={tab} onChange={setTab} items={[['theory', t('grammar.teoriia')], ['practice', t('grammar.vpravy', { length: tx.ex.length })]]} />

      {tab === 'theory' ? (
        <div className="grid gap-6 xl:grid-cols-[200px_minmax(0,1fr)]">
          <nav className="hidden xl:block" aria-label={t('grammar.rozdily_temy')}>
            <div className="sticky top-6 space-y-1">{sections.map(([k, l]) => <a key={k} href={`/topic-${tx.id}`} onClick={ev => { ev.preventDefault(); document.getElementById(`s-${k}`)?.scrollIntoView({ behavior: 'smooth' }); }} className="block rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-white/5">{l}</a>)}</div>
          </nav>
          <div className="space-y-5">
            <Card><h2 id="s-explain" className="mb-3 text-xl font-bold">{t('grammar.detalne_poiasnennia')}</h2><Prose text={tx.explain} /></Card>
            <div id="s-simple" className="rounded-3xl border border-[#D4AF37]/50 bg-gradient-to-br from-[#1f1808] to-[#080808] p-6 text-white">
              <p className="text-sm font-semibold uppercase opacity-80">{t('grammar.prostymy_slovamy')}</p>
              <p className="mt-1 text-lg font-semibold leading-relaxed">{tx.simple}</p>
            </div>
            <Card>
              <h2 id="s-formulas" className="mb-3 text-xl font-bold">{t('grammar.formuly_pobudovy')}</h2>
              <div className="space-y-2">{tx.formulas.map(f => (
                <div key={f.label + f.f} className="rounded-2xl bg-slate-50 p-3 dark:bg-white/5"><p className="text-sm font-semibold text-violet-700 dark:text-violet-300">{f.label}</p><p className="font-mono text-[15px] font-semibold">{f.f}</p></div>
              ))}</div>
            </Card>
            {tx.forms && (
              <Card>
                <h2 id="s-forms" className="mb-3 text-xl font-bold">{t('grammar.stverdzhuvalna_zaperechna_i_pytalna')}</h2>
                <div className="grid gap-4 md:grid-cols-3">
                  {([['aff', t('grammar.stverdzhennia'), 'text-emerald-600'], ['neg', t('grammar.zaperechennia'), 'text-rose-600'], ['q', t('grammar.pytannia'), 'text-cyan-600']] as const).map(([k, l, c]) => (
                    <div key={k}><p className={cx('mb-1 font-bold', c)}>{l}</p><ul className="divide-y divide-slate-100 dark:divide-white/10">{tx.forms![k].map(e => <ExampleRow key={e.en} e={e} />)}</ul></div>
                  ))}
                </div>
              </Card>
            )}
            {!tx.forms && <span id="s-forms" />}
            <Card>
              <h2 id="s-examples" className="mb-1 text-xl font-bold">{t('grammar.pryklady_z_rozborom')}</h2>
              <ul className="divide-y divide-slate-100 dark:divide-white/10">{tx.examples.map(e => <ExampleRow key={e.en} e={e} />)}</ul>
            </Card>
            <div className="grid gap-5 md:grid-cols-2">
              <Card><h2 id="s-rules" className="mb-3 text-xl font-bold">{t('grammar.pravyla_vykorystannia')}</h2><ol className="space-y-2">{tx.rules.map((r, k) => <li key={k} className="flex gap-2.5"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-violet-100 text-xs font-bold text-violet-800 dark:bg-white/10 dark:text-white">{k + 1}</span><span>{r}</span></li>)}</ol></Card>
              <Card><h2 id="s-exceptions" className="mb-3 text-xl font-bold">{t('grammar.vyniatky_ta_niuansy')}</h2><ul className="space-y-2">{tx.exceptions.map((r, k) => <li key={k} className="flex gap-2.5"><span className="text-amber-500">◆</span><span>{r}</span></li>)}</ul></Card>
            </div>
            <Card>
              <h2 id="s-mistakes" className="mb-3 text-xl font-bold">{t('grammar.typovi_pomylky')}</h2>
              <div className="space-y-3">{tx.mistakes.map(m => (
                <div key={m.wrong} className="rounded-2xl border border-slate-200 p-3 dark:border-white/10">
                  <p><span className="font-semibold text-rose-600 line-through dark:text-rose-300">{m.wrong}</span> → <span className="font-semibold text-emerald-700 dark:text-emerald-300">{m.right}</span></p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{m.why}</p>
                </div>
              ))}</div>
            </Card>
            {tx.compare && (
              <Card>
                <h2 id="s-compare" className="mb-1 text-xl font-bold">{tx.compare.title}</h2>
                <p className="mb-3 text-slate-600 dark:text-slate-300">{tx.compare.text}</p>
                {tx.compare.rows && (
                  <div className="overflow-x-auto"><table className="w-full text-left text-sm">
                    <tbody>{tx.compare.rows.map(r => (
                      <tr key={r[0]} className="border-t border-slate-100 dark:border-white/10"><td className="py-2 pr-3 font-semibold">{r[0]}</td><td className="py-2 pr-3">{r[1]}</td><td className="py-2 text-slate-500">{r[2]}</td></tr>
                    ))}</tbody>
                  </table></div>
                )}
              </Card>
            )}
            {(tx.related ?? []).length > 0 && (
              <Card>
                <h2 id="s-related" className="mb-3 text-xl font-bold">{t('grammar.related')}</h2>
                <div className="flex flex-wrap gap-2">{tx.related!.map(r => topicById(r)).filter(Boolean).map(r => (
                  <a key={r!.id} href={`/topic-${r!.id}`} className="min-h-11 rounded-2xl border border-[#D4AF37]/40 px-3 py-2 text-sm font-semibold text-[#F5D77A] hover:bg-[#D4AF37]/10"><span className="mr-1.5 text-[10px] font-black">{r!.level}</span>{r!.title}</a>
                ))}</div>
              </Card>
            )}
            <div className="flex flex-wrap gap-3">
              <Btn onClick={() => { setTab('practice'); scrollTo({ top: 0 }); }}>{t('grammar.pereity_do_vprav')}</Btn>
              {all[i + 1] && <a href={`/topic-${all[i + 1].id}`}><Btn kind="soft">{t('grammar.nastupna_tema')} {all[i + 1].title}</Btn></a>}
            </div>
          </div>
        </div>
      ) : (
        <Card className="max-w-3xl">
          <Runner key={run} items={tx.ex.map(e => ({ ...e, topic: tx.id }))}
            onFinish={(s, n) => markDone(`g-${tx.id}`, t('grammar.hramatyka', { title: tx.title }), Math.round((s / n) * 100))}
            onExit={() => { setRun(r => r + 1); setTab('theory'); }} finishLabel={t('grammar.povernutysia_do_teorii')} />
        </Card>
      )}
    </div>
  );
}
