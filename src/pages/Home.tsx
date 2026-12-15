import { useState, type ReactNode } from 'react';
import { go } from '../lib/nav';
import { useData, today, setSettings } from '../lib/store';
import { courseStats, currentLevel, nextLessons, weakTopics, streak, wordStats, totalXp } from '../lib/progress';
import { Card, Btn, Bar, Ring, Pill } from '../components/ui';
import { MODULES } from '../data/course';
import { cx, fmtDate } from '../lib/util';
import { SaveProgressBanner } from '../components/Account';
import { weekXp } from '../lib/league';

export function Home() {
  const d = useData();
  const cs = courseStats(d);
  const lvl = currentLevel(d);
  const day = d.days[today()] ?? { xp: 0, ex: 0 };
  const goal = d.settings.dailyGoal;
  const st = streak(d);
  const ws = wordStats(d);
  const next = nextLessons(d, 3);
  const weak = weakTopics(d).slice(0, 3);
  const isNew = d.history.length === 0 && !d.placement;
  const hour = new Date().getHours();
  const hi = hour < 5 ? 'Доброї ночі' : hour < 12 ? 'Доброго ранку' : hour < 18 ? 'Доброго дня' : 'Доброго вечора';

  return (
    <div className="space-y-6">
      {/* Герой */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#231a06] via-[#0c0c0c] to-[#080808] border border-[#D4AF37]/40 p-6 text-white shadow-xl sm:p-9">
        <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-[#D4AF37]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-[#F5D77A]/10 blur-3xl" />
        <div className="relative grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <p className="font-semibold text-[#F5D77A]">{hi}{d.settings.name ? `, ${d.settings.name}` : ''}!</p>
            <h1 className="mt-1 text-3xl font-extrabold leading-tight sm:text-5xl">{isNew ? 'Англійська від нуля до C2' : 'Продовжимо навчання?'}</h1>
            <p className="mt-3 max-w-xl text-white/85">
              {isNew ? 'Пройди короткий тест рівня або починай з першого уроку A0. Увесь прогрес зберігається автоматично.' : `Твій поточний рівень — ${lvl}. ${next[0] ? `Наступний урок: «${next[0].title}».` : 'Усі доступні уроки пройдено!'}`}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              {next[0] && <a href={`/lesson-${next[0].id}`}><Btn>{isNew ? 'Почати з уроку 1' : 'Продовжити урок'} →</Btn></a>}
              {!d.placement && <a href="/test-placement"><Btn kind="soft" className="!border !border-[#D4AF37]/50 !bg-transparent !text-[#F5D77A]">Тест визначення рівня</Btn></a>}
            </div>
          </div>
          <div className="flex items-center gap-5 rounded-3xl bg-white/10 p-4 backdrop-blur">
            <div className="text-center"><p className="text-xs uppercase text-white/70">Рівень</p><p className="text-5xl font-black">{lvl}</p></div>
            <div className="text-white [&_.stroke-slate-200]:stroke-white/15 [&_.text-slate-500]:!text-white/75"><Ring value={cs.pct} label="курсу A0–A1" /></div>
          </div>
        </div>
      </section>

      <SaveProgressBanner />

      {/* Статистика */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Сьогодні" value={`${day.xp} / ${goal} XP`} sub={<Bar value={(day.xp / goal) * 100} className="mt-2" />} />
        <Stat label="Серія днів" value={`${st}`} sub={st ? 'днів поспіль' : 'почни сьогодні'} />
        <Stat label="Уроків пройдено" value={`${cs.passed} / ${cs.total}`} sub="зараховано від 70%" />
        <Stat label="Вивчено слів" value={`${ws.learned}`} sub={`у словнику: ${ws.saved}`} />
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          {/* Щоденна ціль */}
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">Щоденна ціль</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">XP: 2 за правильну відповідь, 10 за урок, 15 за тест.</p>
              </div>
              <div className="flex gap-1.5" role="group" aria-label="Ціль на день">
                {[20, 30, 50, 80].map(g => (
                  <button key={g} onClick={() => setSettings({ dailyGoal: g })}
                    className={cx('min-h-10 rounded-xl px-3 text-sm font-bold', g === goal ? 'bg-violet-500 text-black' : 'bg-slate-100 dark:bg-white/10')}>{g}</button>
                ))}
              </div>
            </div>
            <Bar value={(day.xp / goal) * 100} className="mt-4 h-3.5" />
            <p className="mt-2 text-sm font-semibold">{day.xp >= goal ? '🎉 Ціль на сьогодні виконано!' : `Ще ${goal - day.xp} XP до цілі · відповідей сьогодні: ${day.ex}`}</p>
          </Card>

          {/* Рекомендовані */}
          <section>
            <h2 className="mb-3 text-xl font-bold">Рекомендовано тобі</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {next.map((l, i) => (
                <Card key={l.id} onClick={() => go(`lesson-${l.id}`)}>
                  <div className="flex items-center gap-2"><Pill>{l.level}</Pill><span className="text-xs text-slate-500">{MODULES.find(m => m.id === l.module)?.title}</span></div>
                  <p className="mt-2 text-lg font-bold">{l.title}</p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{l.goal}</p>
                  {i === 0 && <p className="mt-2 text-sm font-semibold text-violet-700 dark:text-cyan-300">Наступний у програмі →</p>}
                </Card>
              ))}
              {weak.map(w => (
                <Card key={w.id} onClick={() => go(`topic-${w.id}`)} className="border-amber-300 dark:border-amber-400/30">
                  <Pill tone="amber">Слабка тема · {Math.round(w.acc * 100)}%</Pill>
                  <p className="mt-2 text-lg font-bold">{w.topic!.title}</p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Повтори пояснення і пройди вправи ще раз.</p>
                </Card>
              ))}
              {ws.due.length > 0 && (
                <Card onClick={() => go('dict')} className="border-cyan-300 dark:border-cyan-400/30">
                  <Pill tone="cyan">Повторення слів</Pill>
                  <p className="mt-2 text-lg font-bold">{ws.due.length} слів чекають на повторення</p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Інтервальне повторення допомагає запам'ятати надовго.</p>
                </Card>
              )}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <a href="/league" className="flex items-center gap-4 rounded-3xl bg-gradient-to-br from-[#8a4f24] via-[#a8741a] to-[#e0a72e] p-5 text-white shadow-md transition hover:-translate-y-0.5">
            <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden><path d="M24 3 42 9v13c0 11-7.6 19.2-18 23C13.6 41.2 6 33 6 22V9z" fill="#fff" opacity=".25" /><path d="m24 14 3 6.2 6.8.9-5 4.7 1.3 6.7L24 29.3l-6.1 3.2 1.3-6.7-5-4.7 6.8-.9z" fill="#fff" /></svg>
            <span className="min-w-0 flex-1"><b className="block text-lg">Ліга тижня</b><span className="text-sm text-white/85">{weekXp(d)} XP цього тижня · змагайся з іншими</span></span>
            <span className="text-xl font-bold">→</span>
          </a>
          <CalendarCard />
          <Card>
            <h2 className="mb-3 text-xl font-bold">Історія навчання</h2>
            {d.history.length === 0
              ? <p className="text-slate-500 dark:text-slate-400">Тут з'являться пройдені уроки, тести і вправи.</p>
              : <ul className="space-y-2.5">{d.history.slice(0, 6).map((h, i) => (
                  <li key={i} className="flex justify-between gap-3 text-sm"><span className="min-w-0">{h.text}</span><span className="shrink-0 text-slate-500">{fmtDate(h.at)}</span></li>
                ))}</ul>}
            {d.history.length > 0 && <a href="/progress" className="mt-3 inline-block text-sm font-semibold text-violet-700 dark:text-cyan-300">Уся статистика →</a>}
            <p className="mt-3 text-xs text-slate-500">Усього XP: {totalXp(d)}</p>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: ReactNode }) {
  return (
    <Card className="!p-4">
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-1 text-2xl font-extrabold tabular-nums">{value}</p>
      {typeof sub === 'string' ? <p className="text-xs text-slate-500 dark:text-slate-400">{sub}</p> : sub}
    </Card>
  );
}

const WD = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];

export function CalendarCard() {
  const d = useData();
  const [off, setOff] = useState(0);
  const base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + off);
  const y = base.getFullYear(), m = base.getMonth();
  const first = (new Date(y, m, 1).getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const goal = d.settings.dailyGoal;
  const active = Array.from({ length: days }, (_, i) => d.days[today(new Date(y, m, i + 1))]).filter(Boolean).length;
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xl font-bold">Календар навчання</h2>
        <div className="flex items-center gap-1">
          <button className="grid h-10 w-10 place-items-center rounded-full hover:bg-slate-100 dark:hover:bg-white/10" onClick={() => setOff(o => o - 1)} aria-label="Попередній місяць">‹</button>
          <span className="w-28 text-center text-sm font-semibold capitalize">{base.toLocaleDateString('uk-UA', { month: 'long', year: 'numeric' })}</span>
          <button className="grid h-10 w-10 place-items-center rounded-full hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-white/10" disabled={off >= 0} onClick={() => setOff(o => o + 1)} aria-label="Наступний місяць">›</button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {WD.map(w => <div key={w} className="py-1 font-semibold text-slate-500">{w}</div>)}
        {cells.map((n, i) => {
          if (!n) return <div key={i} />;
          const k = today(new Date(y, m, n));
          const info = d.days[k];
          const lvl = !info ? 0 : info.xp >= goal ? 3 : info.xp >= goal / 2 ? 2 : 1;
          return (
            <div key={i} title={info ? `${info.xp} XP, ${info.ex} відповідей` : ''}
              className={cx('grid aspect-square place-items-center rounded-lg text-[13px] font-semibold',
                lvl === 0 && 'text-slate-400', lvl === 1 && 'bg-violet-200 text-violet-900 dark:bg-violet-500/30 dark:text-violet-100',
                lvl === 2 && 'bg-violet-400 text-white dark:bg-violet-500/70', lvl === 3 && 'bg-gradient-to-br from-[#F5D77A] to-[#B8962B] text-black',
                k === today() && 'ring-2 ring-[#D4AF37]')}>{n}</div>
          );
        })}
      </div>
      <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Активних днів у цьому місяці: <b>{active}</b>. Яскравіший колір — ближче до денної цілі.</p>
    </Card>
  );
}
