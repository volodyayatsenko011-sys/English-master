import { useState } from 'react';
import { GRAMMAR } from '../data/grammar';
import { LESSONS } from '../data/course';
import { WORDS } from '../data/vocab';
import type { Exercise, Level } from '../types';
import { Card, Btn, PageHead, Pill } from '../components/ui';
import { Runner, type Item } from '../components/Exercises';
import { markDone, useData, finishTest } from '../lib/store';
import { shuffle, sample } from '../lib/util';

/** Усі вправи платформи з прив'язкою до теми та рівня. */
export function allExercises(level?: Level): (Item & { level: Level })[] {
  const g = GRAMMAR.filter(t => !level || t.level === level).flatMap(t => t.ex.map(e => ({ ...e, topic: t.id, level: t.level })));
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
    return { t: 'choice', q: `«${w.uk}» англійською:`, o, a: o.indexOf(w.en), why: `${w.en} [${w.ipa}] — ${w.uk}. ${w.ex[0]}` } as Exercise;
  });
}

type Mode = { id: string; title: string; desc: string; make: () => Item[]; timed?: number };

const byType = (t: Exercise['t']) => () => sample(allExercises().filter(e => e.t === t), 10);

const MODES: Mode[] = [
  { id: 'translate', title: 'Переклад речень', desc: 'Переклади з української на англійську. Скорочення (I\'m = I am) зараховуються.', make: byType('translate') },
  { id: 'order', title: 'Складання речень', desc: 'Розстав слова в правильному порядку.', make: byType('order') },
  { id: 'choice', title: 'Вибір відповіді', desc: 'Обери єдиний правильний варіант.', make: byType('choice') },
  { id: 'gap', title: 'Заповнення пропусків', desc: 'Впиши пропущене слово або форму.', make: byType('gap') },
  { id: 'fix', title: 'Виправлення помилок', desc: 'Знайди помилку і напиши правильне речення.', make: byType('fix') },
  { id: 'mix', title: 'Змішане тренування', desc: '15 вправ усіх типів з усіх тем.', make: () => sample(allExercises(), 15) },
  { id: 'words', title: 'Слова: переклад', desc: '15 слів зі словника — обери правильний переклад.', make: () => vocabQuiz(15) },
  { id: 'speed', title: 'На швидкість', desc: '60 секунд: відповідай на якомога більше питань.', make: () => shuffle([...vocabQuiz(25), ...sample(allExercises().filter(e => e.t === 'choice'), 25)]), timed: 60 },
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
        <button onClick={() => setMode(null)} className="mb-4 inline-flex min-h-11 items-center gap-1.5 font-semibold text-violet-700 dark:text-violet-300">← Усі тренування</button>
        <h1 className="mb-1 text-3xl font-extrabold">{mode.title}</h1>
        <p className="mb-5 text-slate-600 dark:text-slate-300">{mode.desc}</p>
        <Card className="max-w-3xl">
          <Runner key={run} items={items} timed={mode.timed}
            onFinish={(s, n) => mode.timed ? finishTest('speed', 'Тренування на швидкість', s, n) : markDone(`p-${mode.id}`, `Практика: ${mode.title}`, Math.round((s / Math.max(1, n)) * 100))}
            onExit={() => start(mode)} finishLabel="Ще раз" />
        </Card>
      </div>
    );
  }

  const best = d.tests.filter(t => t.id === 'speed').reduce((a, t) => Math.max(a, t.score), 0);
  return (
    <div>
      <PageHead title="Практика" sub="Кожне тренування збирає нові випадкові завдання з усіх уроків, граматичних тем і словника. Помилки впливають на список слабких тем." />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {MODES.map(m => (
          <Card key={m.id} onClick={() => start(m)}>
            <p className="text-lg font-bold">{m.title}</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{m.desc}</p>
            {d.done[`p-${m.id}`] != null && <div className="mt-2"><Pill tone="green">Найкраще: {d.done[`p-${m.id}`]}%</Pill></div>}
            {m.id === 'speed' && best > 0 && <div className="mt-2"><Pill tone="cyan">Рекорд: {best} ✓</Pill></div>}
          </Card>
        ))}
      </div>
      <Card className="mt-6">
        <h2 className="text-xl font-bold">Граматичні вправи за темою</h2>
        <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">Усі вправи обраної теми та уроків, де вона вивчається.</p>
        <div className="flex flex-wrap gap-3">
          <select value={topic} onChange={e => setTopic(e.target.value)} aria-label="Тема"
            className="min-h-11 min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white px-3 text-base dark:border-white/10 dark:bg-[#171717]">
            {GRAMMAR.map(t => <option key={t.id} value={t.id}>{t.level} · {t.title}</option>)}
          </select>
          <Btn onClick={() => {
            const t = GRAMMAR.find(x => x.id === topic)!;
            start({ id: `g-${topic}`, title: t.title, desc: 'Тренування теми', make: () => shuffle(allExercises().filter(e => e.topic === topic)) });
          }}>Почати</Btn>
        </div>
      </Card>
    </div>
  );
}

