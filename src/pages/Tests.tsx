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
import { sample, shuffle, fmtDate, pct } from '../lib/util';

export function Tests() {
  const d = useData();
  return (
    <div>
      <PageHead title="Тести та іспити" sub="Автоматична перевірка, оцінка і пояснення кожної помилки після завершення. Під час тесту підказок немає — як на справжньому іспиті." />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="border-0 bg-gradient-to-br from-violet-600 to-indigo-700 !text-white lg:col-span-1">
          <p className="text-sm font-semibold opacity-80">Тест визначення рівня</p>
          <p className="mt-1 text-2xl font-extrabold">30 питань · A1–C2</p>
          <p className="mt-1 text-white/85">{d.placement ? `Твій результат: ${d.placement.level} (${fmtDate(d.placement.at)})` : 'Близько 10 хвилин. Покаже, з якого рівня почати.'}</p>
          <a href="/test-placement"><Btn className="mt-4 !bg-white !from-white !to-white !text-violet-800">{d.placement ? 'Пройти ще раз' : 'Почати тест'}</Btn></a>
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="mb-3 text-xl font-bold">Фінальні іспити рівнів</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {(['A0', 'A1'] as Level[]).map(l => {
              const best = d.tests.filter(t => t.id === `final-${l}`).reduce((a, t) => Math.max(a, pct(t.score, t.total)), -1);
              return (
                <a key={l} href={`/test-final-${l}`} className="rounded-2xl bg-slate-50 p-4 hover:bg-violet-50 dark:bg-white/5 dark:hover:bg-white/10">
                  <p className="text-lg font-bold">Іспит {l}</p>
                  <p className="text-sm text-slate-500">25 завдань · прохідний бал 70%</p>
                  {best >= 0 && <div className="mt-1"><Pill tone={best >= 70 ? 'green' : 'amber'}>Найкраще: {best}%</Pill></div>}
                </a>
              );
            })}
          </div>
          <p className="mt-3 text-sm text-slate-500">Іспити A2–C2 з'являться разом з уроками цих рівнів.</p>
        </Card>
      </div>

      <h2 className="mb-3 mt-8 text-xl font-bold">Контрольні роботи модулів</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {MODULES.map(m => {
          const best = d.tests.filter(t => t.id === `module-${m.id}`).reduce((a, t) => Math.max(a, pct(t.score, t.total)), -1);
          return (
            <Card key={m.id} onClick={() => go(`test-module-${m.id}`)}>
              <div className="flex gap-1.5"><Pill>{m.level}</Pill>{best >= 0 && <Pill tone={best >= 70 ? 'green' : 'amber'}>{best}%</Pill>}</div>
              <p className="mt-2 font-bold">{m.title}</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">{m.desc}</p>
            </Card>
          );
        })}
      </div>

      <h2 className="mb-3 mt-8 text-xl font-bold">Історія результатів</h2>
      {d.tests.length === 0 ? <Empty title="Ще немає результатів" text="Тут з'являться всі пройдені тести з оцінками." /> : (
        <Card className="!p-0">
          <ul className="divide-y divide-slate-100 dark:divide-white/10">{d.tests.slice(0, 20).map((t, i) => (
            <li key={i} className="flex items-center justify-between gap-3 px-5 py-3">
              <div className="min-w-0"><p className="font-semibold">{t.title}</p><p className="text-xs text-slate-500">{fmtDate(t.at)}{t.level ? ` · рівень ${t.level}` : ''}</p></div>
              <Pill tone={pct(t.score, t.total) >= 70 ? 'green' : 'amber'}>{t.score}/{t.total}</Pill>
            </li>
          ))}</ul>
        </Card>
      )}
    </div>
  );
}

function build(id: string): { title: string; items: Item[] } | null {
  if (id === 'placement') return { title: 'Тест визначення рівня', items: PLACEMENT };
  if (id.startsWith('module-')) {
    const m = MODULES.find(x => x.id === id.slice(7));
    if (!m) return null;
    const ls = LESSONS.filter(l => l.module === m.id);
    const topics = [...new Set(ls.flatMap(l => l.grammar))];
    const pool: Item[] = [...ls.flatMap(l => l.ex.map(e => ({ ...e, topic: l.grammar[0] }))), ...GRAMMAR.filter(g => topics.includes(g.id)).flatMap(g => g.ex.map(e => ({ ...e, topic: g.id })))];
    return { title: `Контрольна: ${m.title}`, items: sample(pool, 12) };
  }
  if (id.startsWith('final-')) {
    const l = id.slice(6) as Level;
    if (!['A0', 'A1'].includes(l)) return null;
    const pool: Item[] = [...LESSONS.filter(x => x.level === l).flatMap(x => x.ex.map(e => ({ ...e, topic: x.grammar[0] }))), ...GRAMMAR.filter(g => g.level === l).flatMap(g => g.ex.map(e => ({ ...e, topic: g.id })))];
    return { title: `Фінальний іспит ${l}`, items: shuffle([...sample(pool, 20), ...vocabQuiz(5, l)]) };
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
  const t = useMemo(() => build(id), [id]);
  const [run, setRun] = useState(0);
  const [started, setStarted] = useState(false);
  const [res, setRes] = useState<ReturnType<typeof placementLevel> | null>(null);
  const items = useMemo(() => (t ? (id === 'placement' ? t.items : build(id)!.items) : []), [t, run]);
  if (!t) return <Empty title="Тест не знайдено" text="" action={<a href="/tests"><Btn>До тестів</Btn></a>} />;

  return (
    <div>
      <Back to="tests" label="Усі тести" />
      <h1 className="mb-1 text-3xl font-extrabold">{t.title}</h1>
      <p className="mb-5 text-slate-600 dark:text-slate-300">{items.length} завдань. Відповіді перевіряються в кінці, з поясненням кожної помилки.</p>
      {!started ? (
        <Card className="max-w-xl">
          <ul className="mb-4 list-disc space-y-1 pl-5 text-slate-700 dark:text-slate-300">
            <li>Відповідай самостійно, без словника.</li>
            <li>Якщо не знаєш — обери найімовірніший варіант.</li>
            {id === 'placement' && <li>Питання поступово ускладнюються від A1 до C2. Це нормально, якщо останні здаються дуже складними.</li>}
          </ul>
          <Btn onClick={() => setStarted(true)}>Почати</Btn>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Card>
            <Runner key={run} items={items} exam
              onFinish={(s, n, r) => {
                if (id === 'placement') { const p = placementLevel(r); setRes(p); setPlacement(p.level); finishTest(id, t.title, s, n, p.level); }
                else finishTest(id, t.title, s, n);
              }}
              onExit={() => { setRun(x => x + 1); setRes(null); }} finishLabel="Пройти ще раз" />
          </Card>
          {res && (
            <Card>
              <p className="text-sm font-semibold text-slate-500">Твій рівень</p>
              <p className="text-5xl font-black text-violet-700 dark:text-cyan-300">{res.level}</p>
              <ul className="mt-3 space-y-1 text-sm">{res.per.map(p => <li key={p.l} className="flex justify-between"><span>{p.l}</span><span className="font-semibold">{p.ok}/{p.n}</span></li>)}</ul>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">Рівень зараховується, якщо правильно ≥60% питань цього і всіх попередніх рівнів.</p>
              <a href="/course"><Btn className="mt-3 w-full">До курсу</Btn></a>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
