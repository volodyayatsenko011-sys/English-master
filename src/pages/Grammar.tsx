import { useState } from 'react';
import { go } from '../lib/nav';
import { useData, markDone } from '../lib/store';
import { topicAccuracy } from '../lib/progress';
import { GRAMMAR, PLANNED, GROUPS, topicById } from '../data/grammar';
import { LEVELS, type Example } from '../types';
import { Card, Btn, Pill, PageHead, Back, Prose, Say, Empty, Tabs } from '../components/ui';
import { Runner } from '../components/Exercises';
import { cx } from '../lib/util';

export function Grammar() {
  const d = useData();
  const [q, setQ] = useState('');
  const [lvl, setLvl] = useState<string>('all');
  const match = (title: string, level: string) =>
    (lvl === 'all' || level === lvl) && title.toLowerCase().includes(q.toLowerCase());

  return (
    <div>
      <PageHead title="Академія граматики" sub={`Кожна тема: детальне пояснення, формули, три форми речень, приклади з розбором, правила, винятки, типові помилки, порівняння і вправи. Готово тем: ${GRAMMAR.length}, у плані ще ${PLANNED.length}.`} />
      <div className="mb-4 flex flex-wrap gap-3">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Пошук теми…" aria-label="Пошук теми"
          className="min-h-11 min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white px-4 text-base outline-none focus:border-violet-500 dark:border-white/10 dark:bg-white/5" />
        <select value={lvl} onChange={e => setLvl(e.target.value)} aria-label="Рівень"
          className="min-h-11 rounded-2xl border border-slate-200 bg-white px-3 text-base dark:border-white/10 dark:bg-[#171717]">
          <option value="all">Усі рівні</option>{LEVELS.map(l => <option key={l}>{l}</option>)}
        </select>
      </div>
      <div className="space-y-8">
        {GROUPS.map(g => {
          const ready = GRAMMAR.filter(t => t.group === g && match(t.title, t.level));
          const plan = PLANNED.filter(t => t.group === g && match(t.title, t.level));
          if (!ready.length && !plan.length) return null;
          return (
            <section key={g}>
              <h2 className="mb-3 text-xl font-bold">{g}</h2>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {ready.map(t => {
                  const acc = topicAccuracy(d, t.id);
                  const done = d.done[`g-${t.id}`];
                  return (
                    <Card key={t.id} onClick={() => go(`topic-${t.id}`)}>
                      <div className="flex flex-wrap gap-1.5"><Pill>{t.level}</Pill>{done != null && <Pill tone={done >= 70 ? 'green' : 'amber'}>Вправи {done}%</Pill>}{acc != null && done == null && <Pill tone="slate">Точність {acc}%</Pill>}</div>
                      <p className="mt-2 font-bold leading-snug">{t.title}</p>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t.summary}</p>
                    </Card>
                  );
                })}
                {plan.map(t => (
                  <div key={t.id} className="rounded-3xl border border-dashed border-slate-300 p-5 dark:border-white/15">
                    <div className="flex gap-1.5"><Pill tone="slate">{t.level}</Pill><Pill tone="slate">Наступний етап</Pill></div>
                    <p className="mt-2 font-bold text-slate-500 dark:text-slate-400">{t.title}</p>
                  </div>
                ))}
              </div>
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
        <p className="text-slate-600 dark:text-slate-400">{e.uk}</p>
        {e.note && <p className="mt-1 rounded-xl bg-cyan-50 px-3 py-1.5 text-sm text-cyan-900 dark:bg-cyan-400/10 dark:text-cyan-100"><b>Розбір:</b> {e.note}</p>}
      </div>
    </li>
  );
}

export function TopicPage({ id }: { id: string }) {
  const t = topicById(id);
  const [tab, setTab] = useState<'theory' | 'practice'>('theory');
  const [run, setRun] = useState(0);
  if (!t) return <Empty title="Тему не знайдено" text="Можливо, вона ще в розробці." action={<a href="/grammar"><Btn>До академії</Btn></a>} />;
  const all = [...GRAMMAR];
  const i = all.indexOf(t);
  const sections: [string, string][] = [['explain', 'Пояснення'], ['simple', 'Простими словами'], ['formulas', 'Формули'], ['forms', 'Форми'], ['examples', 'Приклади'], ['rules', 'Правила'], ['exceptions', 'Винятки'], ['mistakes', 'Помилки'], ...(t.compare ? [['compare', 'Порівняння'] as [string, string]] : [])];

  return (
    <div>
      <Back to="grammar" label="Академія граматики" />
      <div className="mb-5">
        <div className="flex gap-2"><Pill>{t.level}</Pill><Pill tone="slate">{t.group}</Pill></div>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{t.title}</h1>
        <p className="mt-1 text-lg text-slate-600 dark:text-slate-300">{t.summary}</p>
      </div>
      <Tabs value={tab} onChange={setTab} items={[['theory', 'Теорія'], ['practice', `Вправи (${t.ex.length})`]]} />

      {tab === 'theory' ? (
        <div className="grid gap-6 xl:grid-cols-[200px_minmax(0,1fr)]">
          <nav className="hidden xl:block" aria-label="Розділи теми">
            <div className="sticky top-6 space-y-1">{sections.map(([k, l]) => <a key={k} href={`/topic-${t.id}`} onClick={ev => { ev.preventDefault(); document.getElementById(`s-${k}`)?.scrollIntoView({ behavior: 'smooth' }); }} className="block rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-white/5">{l}</a>)}</div>
          </nav>
          <div className="space-y-5">
            <Card><h2 id="s-explain" className="mb-3 text-xl font-bold">Детальне пояснення</h2><Prose text={t.explain} /></Card>
            <div id="s-simple" className="rounded-3xl border border-[#D4AF37]/50 bg-gradient-to-br from-[#1f1808] to-[#080808] p-6 text-white">
              <p className="text-sm font-semibold uppercase opacity-80">Простими словами</p>
              <p className="mt-1 text-lg font-semibold leading-relaxed">{t.simple}</p>
            </div>
            <Card>
              <h2 id="s-formulas" className="mb-3 text-xl font-bold">Формули побудови</h2>
              <div className="space-y-2">{t.formulas.map(f => (
                <div key={f.label + f.f} className="rounded-2xl bg-slate-50 p-3 dark:bg-white/5"><p className="text-sm font-semibold text-violet-700 dark:text-violet-300">{f.label}</p><p className="font-mono text-[15px] font-semibold">{f.f}</p></div>
              ))}</div>
            </Card>
            {t.forms && (
              <Card>
                <h2 id="s-forms" className="mb-3 text-xl font-bold">Стверджувальна, заперечна і питальна форми</h2>
                <div className="grid gap-4 md:grid-cols-3">
                  {([['aff', 'Ствердження', 'text-emerald-600'], ['neg', 'Заперечення', 'text-rose-600'], ['q', 'Питання', 'text-cyan-600']] as const).map(([k, l, c]) => (
                    <div key={k}><p className={cx('mb-1 font-bold', c)}>{l}</p><ul className="divide-y divide-slate-100 dark:divide-white/10">{t.forms![k].map(e => <ExampleRow key={e.en} e={e} />)}</ul></div>
                  ))}
                </div>
              </Card>
            )}
            {!t.forms && <span id="s-forms" />}
            <Card>
              <h2 id="s-examples" className="mb-1 text-xl font-bold">Приклади з розбором</h2>
              <ul className="divide-y divide-slate-100 dark:divide-white/10">{t.examples.map(e => <ExampleRow key={e.en} e={e} />)}</ul>
            </Card>
            <div className="grid gap-5 md:grid-cols-2">
              <Card><h2 id="s-rules" className="mb-3 text-xl font-bold">Правила використання</h2><ol className="space-y-2">{t.rules.map((r, k) => <li key={k} className="flex gap-2.5"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-violet-100 text-xs font-bold text-violet-800 dark:bg-white/10 dark:text-white">{k + 1}</span><span>{r}</span></li>)}</ol></Card>
              <Card><h2 id="s-exceptions" className="mb-3 text-xl font-bold">Винятки та нюанси</h2><ul className="space-y-2">{t.exceptions.map((r, k) => <li key={k} className="flex gap-2.5"><span className="text-amber-500">◆</span><span>{r}</span></li>)}</ul></Card>
            </div>
            <Card>
              <h2 id="s-mistakes" className="mb-3 text-xl font-bold">Типові помилки</h2>
              <div className="space-y-3">{t.mistakes.map(m => (
                <div key={m.wrong} className="rounded-2xl border border-slate-200 p-3 dark:border-white/10">
                  <p><span className="font-semibold text-rose-600 line-through dark:text-rose-300">{m.wrong}</span> → <span className="font-semibold text-emerald-700 dark:text-emerald-300">{m.right}</span></p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{m.why}</p>
                </div>
              ))}</div>
            </Card>
            {t.compare && (
              <Card>
                <h2 id="s-compare" className="mb-1 text-xl font-bold">{t.compare.title}</h2>
                <p className="mb-3 text-slate-600 dark:text-slate-300">{t.compare.text}</p>
                {t.compare.rows && (
                  <div className="overflow-x-auto"><table className="w-full text-left text-sm">
                    <tbody>{t.compare.rows.map(r => (
                      <tr key={r[0]} className="border-t border-slate-100 dark:border-white/10"><td className="py-2 pr-3 font-semibold">{r[0]}</td><td className="py-2 pr-3">{r[1]}</td><td className="py-2 text-slate-500">{r[2]}</td></tr>
                    ))}</tbody>
                  </table></div>
                )}
              </Card>
            )}
            <div className="flex flex-wrap gap-3">
              <Btn onClick={() => { setTab('practice'); scrollTo({ top: 0 }); }}>Перейти до вправ →</Btn>
              {all[i + 1] && <a href={`/topic-${all[i + 1].id}`}><Btn kind="soft">Наступна тема: {all[i + 1].title}</Btn></a>}
            </div>
          </div>
        </div>
      ) : (
        <Card className="max-w-3xl">
          <Runner key={run} items={t.ex.map(e => ({ ...e, topic: t.id }))}
            onFinish={(s, n) => markDone(`g-${t.id}`, `Граматика: ${t.title}`, Math.round((s / n) * 100))}
            onExit={() => { setRun(r => r + 1); setTab('theory'); }} finishLabel="Повернутися до теорії" />
        </Card>
      )}
    </div>
  );
}
