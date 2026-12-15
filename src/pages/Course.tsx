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

const LEVEL_DESC: Record<Level, string> = {
  A0: 'Абсолютний нуль: звуки, перші слова, базові фрази',
  A1: 'Початковий: прості речення про себе, звички, минуле',
  A2: 'Елементарний: досвід, порівняння, плани',
  B1: 'Середній: вільна побутова розмова, пасив, непряма мова',
  B2: 'Вище середнього: складна граматика, аргументація',
  C1: 'Просунутий: академічна та професійна мова',
  C2: 'Майстерність: рівень освіченого носія',
};

export function Course() {
  const d = useData();
  const [lvl, setLvl] = useState<Level>(() => (levelStats(d, 'A0').passed === levelStats(d, 'A0').total ? 'A1' : 'A0'));
  const ls = levelStats(d, lvl);
  const mods = MODULES.filter(m => m.level === lvl);

  return (
    <div>
      <PageHead title="Повний курс" sub="Сім рівнів від A0 до C2. Кожен рівень — модулі з послідовними уроками, практика після кожної теми, тест модуля і фінальний іспит." />
      <Tabs value={lvl} onChange={setLvl} items={LEVELS.map(l => [l, l] as [Level, string])} />
      <Card className="mb-6 !border-[#D4AF37]/50 !bg-gradient-to-br from-[#1f1808] to-[#080808] !text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-4xl font-black">{lvl}</p>
            <p className="text-white/85">{LEVEL_DESC[lvl]}</p>
          </div>
          {ls.total > 0 && (
            <div className="w-full max-w-xs">
              <p className="mb-1 text-sm font-semibold">Пройдено {ls.passed} з {ls.total} уроків</p>
              <Bar value={ls.pct} className="!bg-white/20" />
            </div>
          )}
        </div>
      </Card>

      {mods.length === 0 ? (
        <div>
          <Empty title={`Програма рівня ${lvl}`} text="Уроки цього рівня додаються наступним етапом. Ось затверджена програма модулів — вона відкриється по черзі після A1." />
          <ol className="mt-5 grid gap-3 sm:grid-cols-2">
            {ROADMAP[lvl as keyof typeof ROADMAP].map((t, i) => (
              <li key={t} className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-white/5">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-100 text-sm font-bold dark:bg-white/10">{i + 1}</span>
                <span className="font-semibold">{t}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <div className="space-y-8">
          {mods.map((m, mi) => {
            const lessons = LESSONS.filter(l => l.module === m.id);
            const done = lessons.filter(l => lessonPassed(d, l.id)).length;
            return (
              <section key={m.id}>
                <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-violet-700 dark:text-cyan-300">Модуль {mi + 1} · {done}/{lessons.length}</p>
                    <h2 className="text-2xl font-bold">{m.title}</h2>
                    <p className="text-slate-600 dark:text-slate-400">{m.desc}</p>
                  </div>
                  <a href={`/test-module-${m.id}`}><Btn kind="soft">Тест модуля</Btn></a>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {lessons.map((l, i) => {
                    const r = d.lessons[l.id];
                    const ok = lessonPassed(d, l.id);
                    return (
                      <Card key={l.id} onClick={() => go(`lesson-${l.id}`)} className={cx(ok && 'border-emerald-300 dark:border-emerald-400/30')}>
                        <div className="flex items-center justify-between">
                          <span className={cx('grid h-9 w-9 place-items-center rounded-full text-sm font-bold', ok ? 'bg-emerald-500 text-white' : 'bg-violet-100 text-violet-800 dark:bg-white/10 dark:text-white')}>{ok ? '✓' : i + 1}</span>
                          {r && <Pill tone={ok ? 'green' : 'amber'}>{r.score}/{r.total}</Pill>}
                        </div>
                        <p className="mt-3 text-lg font-bold leading-snug">{l.title}</p>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{l.goal}</p>
                      </Card>
                    );
                  })}
                </div>
              </section>
            );
          })}
          <Card className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">Фінальний іспит рівня {lvl}</h2>
              <p className="text-slate-600 dark:text-slate-400">25 завдань з усіх тем рівня. Зараховано від 70%.</p>
            </div>
            <a href={`/test-final-${lvl}`}><Btn>Скласти іспит</Btn></a>
          </Card>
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
  if (!l) return <Empty title="Урок не знайдено" text="Можливо, посилання застаріло." action={<a href="/course"><Btn>До курсу</Btn></a>} />;
  const idx = LESSONS.indexOf(l);
  const next = LESSONS[idx + 1];
  const words = WORDS.filter(w => l.vocab.includes(w.cat)).slice(0, 12);
  const r = d.lessons[l.id];
  const isLetters = l.id === 'a0-1';

  return (
    <div>
      <Back to="course" label="До курсу" />
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2"><Pill>{l.level}</Pill><span className="text-sm text-slate-500">{MODULES.find(m => m.id === l.module)?.title} · урок {idx + 1} з {LESSONS.length}</span>{r && <Pill tone={lessonPassed(d, l.id) ? 'green' : 'amber'}>Найкращий результат {r.score}/{r.total}</Pill>}</div>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{l.title}</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-300"><b>Мета:</b> {l.goal}</p>
      </div>
      <Tabs value={stage} onChange={setStage} items={[['learn', '1. Вивчення'], ['practice', `2. Практика (${l.ex.length})`]]} />

      {stage === 'learn' ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="space-y-6">
            <Card><h2 className="mb-3 text-xl font-bold">Пояснення</h2><Prose text={l.theory} /></Card>
            {isLetters && <Alphabet />}
            {l.phrases && (
              <Card>
                <h2 className="mb-3 text-xl font-bold">Ключові фрази</h2>
                <ul className="divide-y divide-slate-100 dark:divide-white/10">
                  {l.phrases.map(p => (
                    <li key={p.en} className="flex items-center gap-3 py-2.5">
                      <Say text={p.en} />
                      <div><p className="font-semibold">{p.en}</p><p className="text-sm text-slate-500 dark:text-slate-400">{p.uk}</p></div>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
            <Btn onClick={() => { setStage('practice'); scrollTo({ top: 0 }); }}>До практики →</Btn>
          </div>
          <div className="space-y-6">
            {l.grammar.length > 0 && (
              <Card>
                <h2 className="mb-3 text-lg font-bold">Граматика уроку</h2>
                <div className="space-y-2">
                  {l.grammar.map(g => { const t = topicById(g)!; return (
                    <a key={g} href={`/topic-${g}`} className="block rounded-2xl bg-violet-50 p-3 hover:bg-violet-100 dark:bg-white/5 dark:hover:bg-white/10">
                      <p className="font-semibold">{t.title}</p><p className="text-sm text-slate-600 dark:text-slate-400">{t.summary}</p>
                    </a>); })}
                </div>
                <p className="mt-2 text-xs text-slate-500">Повне пояснення з формулами, винятками і типовими помилками — в Академії граматики.</p>
              </Card>
            )}
            {words.length > 0 && (
              <Card>
                <h2 className="mb-1 text-lg font-bold">Слова уроку</h2>
                <p className="mb-3 text-sm text-slate-500">{l.vocab.map(c => catById(c)?.title).join(', ')}. «+» — додати у свій словник.</p>
                <ul className="space-y-1">
                  {words.map(w => (
                    <li key={w.id} className="flex items-center gap-2">
                      <Say text={w.en} />
                      <div className="min-w-0 flex-1"><b>{w.en}</b> <span className="text-xs text-slate-500">[{w.ipa}]</span><p className="text-sm text-slate-600 dark:text-slate-400">{w.uk}</p></div>
                      <button onClick={() => toggleWord(w.id)} aria-label={d.words[w.id] ? 'Прибрати зі словника' : 'Додати у словник'}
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
            onFinish={(s, t) => finishLesson(l.id, l.title, s, t)}
            onExit={() => { if (next) go(`lesson-${next.id}`); else go('course'); }}
            finishLabel={next ? `Наступний урок: ${next.title} →` : 'До курсу'} />
          <button className="mt-4 text-sm font-semibold text-violet-700 dark:text-cyan-300" onClick={() => setRun(r => r + 1)}>↻ Почати практику заново</button>
        </Card>
      )}
    </div>
  );
}

const LETTERS: [string, string][] = [['A', 'eɪ'], ['B', 'biː'], ['C', 'siː'], ['D', 'diː'], ['E', 'iː'], ['F', 'ef'], ['G', 'dʒiː'], ['H', 'eɪtʃ'], ['I', 'aɪ'], ['J', 'dʒeɪ'], ['K', 'keɪ'], ['L', 'el'], ['M', 'em'], ['N', 'en'], ['O', 'əʊ'], ['P', 'piː'], ['Q', 'kjuː'], ['R', 'ɑː'], ['S', 'es'], ['T', 'tiː'], ['U', 'juː'], ['V', 'viː'], ['W', 'ˈdʌbljuː'], ['X', 'eks'], ['Y', 'waɪ'], ['Z', 'zed']];

function Alphabet() {
  return (
    <Card>
      <h2 className="mb-3 text-xl font-bold">Алфавіт</h2>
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
