import { useMemo, useState, type ReactNode } from 'react';
import { useData, toggleWord, reviewWord, isLearned, today } from '../lib/store';
import { WORDS, CATEGORIES, wordById } from '../data/vocab';
import type { Word } from '../types';
import { Card, Btn, Pill, PageHead, Say, Tabs, Empty } from '../components/ui';
import { cx } from '../lib/util';

export function Dictionary() {
  const d = useData();
  const due = Object.entries(d.words).filter(([, w]) => w.due <= today()).length;
  const [tab, setTab] = useState<'all' | 'mine' | 'review'>(due ? 'review' : 'all');
  return (
    <div>
      <PageHead title="Словник" sub={`${WORDS.length} слів рівнів A0–A1 у ${CATEGORIES.length} тематичних категоріях: переклад, транскрипція, вимова, приклад, синоніми й антоніми.`} />
      <Tabs value={tab} onChange={setTab} items={[['all', 'Усі слова'], ['mine', `Мій словник (${Object.keys(d.words).length})`], ['review', `Повторення${due ? ` · ${due}` : ''}`]]} />
      {tab === 'all' && <AllWords />}
      {tab === 'mine' && <MyWords goReview={() => setTab('review')} />}
      {tab === 'review' && <Review />}
    </div>
  );
}

function WordCard({ w }: { w: Word }) {
  const d = useData();
  const saved = d.words[w.id];
  return (
    <Card className="!p-4">
      <div className="flex items-start gap-2">
        <Say text={w.en} />
        <div className="min-w-0 flex-1">
          <p className="text-lg font-bold">{w.en} <span className="text-sm font-normal text-slate-500">[{w.ipa}]</span></p>
          <p className="text-slate-700 dark:text-slate-200">{w.uk}</p>
        </div>
        <button onClick={() => toggleWord(w.id)} aria-label={saved ? 'Прибрати з мого словника' : 'Додати в мій словник'}
          className={cx('grid h-11 w-11 shrink-0 place-items-center rounded-full text-lg font-bold transition', saved ? 'bg-emerald-500 text-white' : 'bg-violet-100 text-violet-800 hover:bg-violet-200 dark:bg-white/10 dark:text-white')}>{saved ? '✓' : '+'}</button>
      </div>
      <div className="mt-2 rounded-xl bg-slate-50 p-2.5 text-sm dark:bg-white/5">
        <div className="flex items-center gap-1"><p className="font-semibold">{w.ex[0]}</p><Say text={w.ex[0]} className="!min-h-8 !min-w-8" /></div>
        <p className="text-slate-600 dark:text-slate-400">{w.ex[1]}</p>
      </div>
      {(w.syn.length > 0 || w.ant.length > 0) && (
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {w.syn.length > 0 && <p><span className="text-slate-500">Синоніми:</span> <b>{w.syn.join(', ')}</b></p>}
          {w.ant.length > 0 && <p><span className="text-slate-500">Антоніми:</span> <b>{w.ant.join(', ')}</b></p>}
        </div>
      )}
      {saved && <p className="mt-2 text-xs text-slate-500">{isLearned(saved.box) ? 'Вивчено ✓' : `Етап запам'ятовування ${saved.box}/3`}</p>}
    </Card>
  );
}

function AllWords() {
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const list = WORDS.filter(w => (cat === 'all' || w.cat === cat) &&
    (!q || w.en.toLowerCase().includes(q.toLowerCase()) || w.uk.toLowerCase().includes(q.toLowerCase())));
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-3">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Пошук англійською або українською…" aria-label="Пошук слова"
          className="min-h-11 min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white px-4 text-base outline-none focus:border-violet-500 dark:border-white/10 dark:bg-white/5" />
      </div>
      <div className="-mx-1 mb-5 flex gap-2 overflow-x-auto px-1 pb-1">
        <Chip on={cat === 'all'} onClick={() => setCat('all')}>Усі</Chip>
        {CATEGORIES.map(c => <Chip key={c.id} on={cat === c.id} onClick={() => setCat(c.id)}>{c.icon} {c.title} <span className="opacity-60">{c.level}</span></Chip>)}
      </div>
      {list.length === 0 ? <Empty title="Нічого не знайдено" text="Спробуй інше слово." /> :
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{list.map(w => <WordCard key={w.id} w={w} />)}</div>}
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return <button onClick={onClick} className={cx('min-h-10 shrink-0 rounded-full px-4 text-sm font-semibold', on ? 'bg-cyan-500 text-white' : 'bg-white ring-1 ring-slate-200 dark:bg-white/5 dark:ring-white/10')}>{children}</button>;
}

function MyWords({ goReview }: { goReview: () => void }) {
  const d = useData();
  const ids = Object.keys(d.words);
  if (!ids.length) return <Empty title="Твій словник порожній" text="Натискай «+» біля слів у словнику або в уроках — вони з'являться тут і потраплять у повторення." />;
  const learned = ids.filter(id => isLearned(d.words[id].box)).length;
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Pill tone="green">Вивчено: {learned}</Pill><Pill tone="violet">Вивчаються: {ids.length - learned}</Pill>
        <Btn kind="soft" onClick={goReview}>Повторити зараз</Btn>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{ids.map(id => wordById(id)).filter(Boolean).map(w => <WordCard key={w!.id} w={w!} />)}</div>
    </div>
  );
}

function Review() {
  const d = useData();
  const queue = useMemo(() => Object.entries(d.words).filter(([, w]) => w.due <= today()).map(([id]) => id), []); // фіксуємо чергу на сесію
  const [i, setI] = useState(0);
  const [show, setShow] = useState(false);
  const [dir, setDir] = useState<'en' | 'uk'>('en');
  const [stats, setStats] = useState({ ok: 0, bad: 0 });

  if (!Object.keys(d.words).length) return <Empty title="Немає слів для повторення" text="Спочатку додай слова в «Мій словник»." />;
  if (!queue.length || i >= queue.length) {
    return <Empty title={queue.length ? 'Повторення завершено!' : 'На сьогодні все повторено'}
      text={queue.length ? `Знаю: ${stats.ok}, ще вчу: ${stats.bad}. Слова, які ти знаєш, повернуться пізніше (через 1, 3, 7, 14, 30 днів).` : 'Нові слова для повторення з\'являться завтра. Додай ще слова, щоб тренуватися більше.'} />;
  }
  const w = wordById(queue[i])!;
  const answer = (ok: boolean) => { reviewWord(w.id, ok); setStats(s => ({ ok: s.ok + +ok, bad: s.bad + +!ok })); setShow(false); setI(i + 1); };

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-3 flex items-center justify-between text-sm text-slate-500">
        <span>{i + 1} з {queue.length}</span>
        <button className="min-h-10 font-semibold text-violet-700 dark:text-cyan-300" onClick={() => setDir(x => (x === 'en' ? 'uk' : 'en'))}>Напрям: {dir === 'en' ? 'EN → UA' : 'UA → EN'} ⇄</button>
      </div>
      <button onClick={() => setShow(true)} className="block min-h-64 w-full rounded-[2rem] bg-gradient-to-br from-[#231a06] to-[#080808] border border-[#D4AF37]/40 p-8 text-center text-white shadow-xl">
        <p className="text-4xl font-black">{dir === 'en' ? w.en : w.uk}</p>
        {dir === 'en' && <p className="mt-1 text-white/70">[{w.ipa}]</p>}
        {show ? (
          <div className="mt-6 border-t border-white/20 pt-5">
            <p className="text-2xl font-bold text-[#F5D77A]">{dir === 'en' ? w.uk : w.en}</p>
            <p className="mt-3 italic text-white/85">{w.ex[0]}</p>
            <p className="text-sm text-white/65">{w.ex[1]}</p>
          </div>
        ) : <p className="mt-8 text-white/70">Згадай переклад і торкнись картки</p>}
      </button>
      <div className="mt-3 flex justify-center"><Say text={w.en} label="Вимова" /></div>
      {show && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Btn kind="bad" onClick={() => answer(false)}>Ще вчу</Btn>
          <Btn kind="ok" onClick={() => answer(true)}>Знаю</Btn>
        </div>
      )}
    </div>
  );
}
