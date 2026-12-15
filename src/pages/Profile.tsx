import { useState } from 'react';
import { useData, setSettings, store, isLearned } from '../lib/store';
import { courseStats, currentLevel, levelStats, weakTopics, streak, wordStats, totalXp, totalEx, nextLessons, topicAccuracy } from '../lib/progress';
import { LESSONS } from '../data/course';
import { GRAMMAR } from '../data/grammar';
import { wordById } from '../data/vocab';
import { Card, Btn, Pill, Bar, Ring, PageHead, Empty } from '../components/ui';
import { CalendarCard } from './Home';
import { AccountCard } from '../components/Account';
import { RankedCard } from '../components/RankedCard';
import { overwriteCloud } from '../lib/cloud';
import { cx, fmtDate, pct } from '../lib/util';

export function Profile() {
  const d = useData();
  const cs = courseStats(d);
  const ws = wordStats(d);
  const weak = weakTopics(d);
  const [confirm, setConfirm] = useState(false);
  const learned = Object.entries(d.words).filter(([, w]) => isLearned(w.box)).map(([id]) => wordById(id)).filter(Boolean);
  const practiced = GRAMMAR.map(t => ({ t, acc: topicAccuracy(d, t.id) })).filter(x => x.acc != null);

  return (
    <div className="space-y-6">
      <PageHead title="Особистий кабінет" sub="Уся статистика рахується з твоїх реальних відповідей. Увійди в акаунт, щоб прогрес був однаковий на всіх пристроях." />
      <AccountCard />
      <RankedCard />

      <div className="grid gap-4 md:grid-cols-[auto_minmax(0,1fr)]">
        <Card className="flex items-center gap-5">
          <Ring value={cs.pct} size={120} label="курсу" />
          <div>
            <p className="text-sm text-slate-500">Поточний рівень</p>
            <p className="text-4xl font-black text-violet-700 dark:text-cyan-300">{currentLevel(d)}</p>
            <p className="text-sm text-slate-500">з {new Date(d.createdAt).toLocaleDateString('uk-UA')}</p>
          </div>
        </Card>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {([['Уроків пройдено', `${cs.passed}/${cs.total}`], ['Вивчено слів', `${ws.learned}`], ['Серія днів', `${streak(d)}`], ['Усього XP', `${totalXp(d)}`], ['Відповідей дано', `${totalEx(d)}`], ['Тестів складено', `${d.tests.length}`]] as const).map(([l, v]) => (
            <Card key={l} className="!p-4"><p className="text-xs font-semibold text-slate-500">{l}</p><p className="text-2xl font-extrabold tabular-nums">{v}</p></Card>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 text-xl font-bold">Профіль і налаштування</h2>
          <label className="block text-sm font-semibold">Як до тебе звертатися?
            <input value={d.settings.name} onChange={e => setSettings({ name: e.target.value.slice(0, 30) })} placeholder="Ім'я"
              className="mt-1 min-h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base font-normal outline-none focus:border-violet-500 dark:border-white/10 dark:bg-white/5" />
          </label>
          <Setting label="Тема" value={d.settings.theme === 'light' ? 'light' : 'dark'} items={[['dark', 'Black & Gold (темна)'], ['light', 'Світла']]} onChange={v => setSettings({ theme: v as 'dark' })} />
          <Setting label="Вимова" value={d.settings.accent} items={[['en-GB', 'Британська'], ['en-US', 'Американська']]} onChange={v => setSettings({ accent: v as 'en-GB' })} />
          <Setting label="Ціль на день (XP)" value={String(d.settings.dailyGoal)} items={[['20', '20'], ['30', '30'], ['50', '50'], ['80', '80']]} onChange={v => setSettings({ dailyGoal: +v })} />
        </Card>

        <Card>
          <h2 className="mb-3 text-xl font-bold">Рекомендації</h2>
          <ul className="space-y-2.5">
            {nextLessons(d, 2).map(l => <Rec key={l.id} href={`/lesson-${l.id}`} tag="Урок" text={`${l.level} · ${l.title}`} />)}
            {weak.slice(0, 3).map(w => <Rec key={w.id} href={`/topic-${w.id}`} tag="Повторити" text={`${w.topic!.title} — точність ${Math.round(w.acc * 100)}%`} tone="amber" />)}
            {ws.due.length > 0 && <Rec href="/dict" tag="Слова" text={`${ws.due.length} слів на повторення`} tone="cyan" />}
            {!d.placement && <Rec href="/test-placement" tag="Тест" text="Визнач свій рівень" />}
          </ul>
        </Card>
      </div>

      <Card>
        <h2 className="mb-4 text-xl font-bold">Прогрес за рівнями</h2>
        <div className="space-y-3">{(['A0', 'A1'] as const).map(l => { const s = levelStats(d, l); return (
          <div key={l}><div className="mb-1 flex justify-between text-sm font-semibold"><span>{l}</span><span>{s.passed}/{s.total} уроків · {s.pct}%</span></div><Bar value={s.pct} /></div>); })}
          <p className="text-sm text-slate-500">A2–C2: уроки з'являться в наступних етапах.</p>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 text-xl font-bold">Пройдені уроки</h2>
          {Object.keys(d.lessons).length === 0 ? <p className="text-slate-500">Ще немає.</p> : (
            <ul className="divide-y divide-slate-100 dark:divide-white/10">{LESSONS.filter(l => d.lessons[l.id]).map(l => { const r = d.lessons[l.id]; return (
              <li key={l.id} className="flex items-center justify-between gap-2 py-2"><a href={`/lesson-${l.id}`} className="min-w-0 font-semibold hover:underline">{l.level} · {l.title}</a><Pill tone={pct(r.score, r.total) >= 70 ? 'green' : 'amber'}>{r.score}/{r.total}</Pill></li>); })}</ul>
          )}
        </Card>
        <Card>
          <h2 className="mb-1 text-xl font-bold">Точність за темами</h2>
          <p className="mb-3 text-sm text-slate-500">Слабкі теми — точність нижче 70% (від 3 відповідей).</p>
          {practiced.length === 0 ? <p className="text-slate-500">Почни виконувати вправи — тут з'явиться аналіз.</p> : (
            <ul className="space-y-2.5">{practiced.sort((a, b) => a.acc! - b.acc!).map(({ t, acc }) => (
              <li key={t.id}><div className="mb-1 flex justify-between gap-2 text-sm"><a href={`/topic-${t.id}`} className="min-w-0 font-semibold hover:underline">{t.title}</a><span className={cx('font-bold', acc! < 70 ? 'text-amber-600' : 'text-emerald-600')}>{acc}%</span></div><Bar value={acc!} /></li>
            ))}</ul>
          )}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <CalendarCard />
        <Card>
          <h2 className="mb-3 text-xl font-bold">Вивчені слова ({learned.length})</h2>
          {learned.length === 0 ? <p className="text-slate-500">Слово вважається вивченим після трьох успішних повторень у різні дні.</p>
            : <div className="flex flex-wrap gap-2">{learned.map(w => <Pill key={w!.id} tone="green">{w!.en}</Pill>)}</div>}
        </Card>
      </div>

      <Card>
        <h2 className="mb-3 text-xl font-bold">Історія навчання</h2>
        {d.history.length === 0 ? <Empty title="Порожньо" text="Твої дії з'являться тут." /> : (
          <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto dark:divide-white/10">{d.history.map((h, i) => (
            <li key={i} className="flex justify-between gap-3 py-2 text-sm"><span className="min-w-0">{h.text}</span><span className="shrink-0 text-slate-500">{fmtDate(h.at)}</span></li>
          ))}</ul>
        )}
      </Card>

      <Card>
        <h2 className="text-xl font-bold">Скинути прогрес</h2>
        <p className="mb-3 text-sm text-slate-500">Видаляє всі результати, словник і налаштування (і в акаунті, якщо ти увійшов). Цю дію не можна скасувати.</p>
        {!confirm ? <Btn kind="soft" onClick={() => setConfirm(true)}>Скинути прогрес…</Btn> : (
          <div className="flex flex-wrap gap-2"><Btn kind="bad" onClick={() => { store.reset(); overwriteCloud(); setConfirm(false); }}>Так, видалити все</Btn><Btn kind="ghost" onClick={() => setConfirm(false)}>Скасувати</Btn></div>
        )}
      </Card>
    </div>
  );
}

function Setting({ label, value, items, onChange }: { label: string; value: string; items: [string, string][]; onChange: (v: string) => void }) {
  return (
    <div className="mt-4">
      <p className="mb-1 text-sm font-semibold">{label}</p>
      <div className="flex flex-wrap gap-1.5">{items.map(([k, l]) => (
        <button key={k} onClick={() => onChange(k)} className={cx('min-h-10 rounded-xl px-3 text-sm font-semibold', value === k ? 'bg-violet-500 text-black' : 'bg-slate-100 dark:bg-white/10')}>{l}</button>
      ))}</div>
    </div>
  );
}

function Rec({ href, tag, text, tone = 'violet' }: { href: string; tag: string; text: string; tone?: 'violet' | 'amber' | 'cyan' }) {
  return <li><a href={href} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 hover:bg-violet-50 dark:bg-white/5 dark:hover:bg-white/10"><Pill tone={tone}>{tag}</Pill><span className="min-w-0 font-semibold">{text}</span></a></li>;
}
