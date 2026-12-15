import { useEffect, useState } from 'react';
import { useCloud } from '../lib/cloud';
import { useData, setSettings } from '../lib/store';
import { LEAGUES, PROMOTE, DEMOTE, MIN_FOR_DEMOTE, weekEnd, weekXp, displayName, loadLeague, loadAllTime, publishStats, type Row, type PlayerRow } from '../lib/league';
import { Card, Btn, PageHead, Tabs, Empty } from '../components/ui';
import { cx } from '../lib/util';

function useCountdown() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(t); }, []);
  const ms = Math.max(0, weekEnd().getTime() - now);
  const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60;
  return d > 0 ? `${d} дн ${h} год` : `${h} год ${m} хв`;
}

function Shield({ i, size = 56 }: { i: number; size?: number }) {
  const L = LEAGUES[i];
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <path d="M24 3 42 9v13c0 11-7.6 19.2-18 23C13.6 41.2 6 33 6 22V9z" fill={L.color} />
      <path d="M24 3 42 9v13c0 11-7.6 19.2-18 23z" fill="#000" opacity=".15" />
      <path d="m24 14 3 6.2 6.8.9-5 4.7 1.3 6.7L24 29.3l-6.1 3.2 1.3-6.7-5-4.7 6.8-.9z" fill="#fff" opacity=".92" />
    </svg>
  );
}

export function League() {
  const c = useCloud();
  const d = useData();
  const [tab, setTab] = useState<'week' | 'all'>('week');
  const [data, setData] = useState<{ league: number; rows: Row[] } | null>(null);
  const [all, setAll] = useState<PlayerRow[] | null>(null);
  const [err, setErr] = useState('');
  const [name, setName] = useState(d.settings.name);
  const left = useCountdown();

  const refresh = () => {
    setErr('');
    loadLeague().then(setData).catch(e => setErr(e instanceof Error ? e.message : 'Не вдалося завантажити рейтинг.'));
    loadAllTime().then(setAll).catch(() => undefined);
  };
  useEffect(() => { if (c.user?.id) refresh(); }, [c.user?.id]);

  if (!c.enabled) return <Empty title="Рейтинг недоступний" text="Хмару ще не підключено." />;
  if (!c.user) {
    return (
      <div>
        <PageHead title="Ліга" sub="Змагайся з іншими учнями: заробляй XP за тиждень, піднімайся з Бронзової до Діамантової ліги." />
        <div className="mb-6 flex flex-wrap justify-center gap-3">{LEAGUES.map((_, i) => <Shield key={i} i={i} />)}</div>
        <Empty title="Увійди, щоб змагатися" text="Рейтинг доступний для зареєстрованих учнів. Це безкоштовно і займає хвилину." action={<a href="/progress"><Btn>Увійти або зареєструватися</Btn></a>} />
      </div>
    );
  }

  const myId = c.user.id;
  const rows = data?.rows ?? [];
  const n = rows.length;
  const L = data ? LEAGUES[data.league] : LEAGUES[0];
  const myRank = rows.findIndex(r => r.user_id === myId) + 1;
  const zone = (rank: number, xp: number) =>
    data && rank <= PROMOTE && xp > 0 && data.league < LEAGUES.length - 1 ? 'up' :
    data && n >= MIN_FOR_DEMOTE && rank > n - DEMOTE && data.league > 0 ? 'down' : '';

  return (
    <div>
      <section className={cx('relative mb-6 overflow-hidden rounded-[2rem] bg-gradient-to-br p-6 text-white shadow-xl sm:p-8', data ? L.bg : 'from-[#231a06] to-[#080808]')}>
        <div className="flex flex-wrap items-center gap-5">
          {data && <Shield i={data.league} size={84} />}
          <div className="min-w-[11rem] flex-1">
            <p className="font-semibold text-white/80">Ліга тижня</p>
            <h1 className="text-3xl font-extrabold sm:text-4xl">{data ? `${L.name} ліга` : 'Завантаження…'}</h1>
            <p className="mt-1 text-white/85">До кінця тижня: <b>{left}</b></p>
          </div>
          <div className="flex w-full items-center justify-between gap-4 rounded-2xl bg-white/15 px-5 py-3 backdrop-blur sm:block sm:w-auto sm:text-center">
            <p className="text-xs uppercase text-white/75">Твоє місце<span className="block text-sm normal-case text-white/85">{weekXp(d)} XP за тиждень</span></p>
            <p className="text-4xl font-black">{myRank ? `#${myRank}` : '—'}</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">{LEAGUES.map((x, i) => (
          <span key={i} className={cx('rounded-full px-3 py-1 text-xs font-bold', data?.league === i ? 'bg-white text-slate-900' : 'bg-white/15 text-white/85')}>{x.name}</span>
        ))}</div>
      </section>

      <Tabs value={tab} onChange={setTab} items={[['week', 'Моя ліга'], ['all', 'За весь час']]} />
      {err && <p className="mb-4 rounded-2xl bg-rose-50 p-3 text-rose-900 dark:bg-rose-500/15 dark:text-rose-100">{err} <button className="font-bold underline" onClick={refresh}>Спробувати ще</button></p>}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card className="!p-0 overflow-hidden">
          {tab === 'week' ? (
            !data ? <p className="p-6 text-slate-500">Завантаження рейтингу…</p> :
            n === 0 ? <p className="p-6 text-slate-500">У лізі поки нікого. Виконай кілька вправ — і ти будеш першим!</p> : (
              <ol>
                {rows.map((r, i) => {
                  const rank = i + 1, z = zone(rank, r.xp), me = r.user_id === myId;
                  return (
                    <li key={r.user_id}>
                      {z === 'down' && rank === n - DEMOTE + 1 && <Divider tone="down" text="Зона пониження" />}
                      <div className={cx('flex items-center gap-3 px-5 py-3', me && 'bg-violet-50 dark:bg-violet-500/15')}>
                        <span className={cx('w-8 shrink-0 text-center text-lg font-black', rank === 1 ? 'text-amber-500' : rank === 2 ? 'text-slate-400' : rank === 3 ? 'text-orange-700' : 'text-slate-500')}>{rank}</span>
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#F5D77A] to-[#B8962B] font-bold text-black">{r.name.slice(0, 1).toUpperCase()}</span>
                        <span className="min-w-0 flex-1 truncate font-semibold">{r.name}{me && <span className="text-violet-700 dark:text-cyan-300"> (ти)</span>}</span>
                        <span className="shrink-0 font-bold tabular-nums">{r.xp} XP</span>
                      </div>
                      {z === 'up' && rank === Math.min(PROMOTE, n) && <Divider tone="up" text={`Зона підвищення → ${LEAGUES[data.league + 1].name}`} />}
                    </li>
                  );
                })}
              </ol>
            )
          ) : (
            !all ? <p className="p-6 text-slate-500">Завантаження…</p> : (
              <ol>{all.map((p, i) => (
                <li key={p.user_id} className={cx('flex items-center gap-3 border-b border-slate-100 px-5 py-3 last:border-0 dark:border-white/10', p.user_id === myId && 'bg-violet-50 dark:bg-violet-500/15')}>
                  <span className="w-8 shrink-0 text-center text-lg font-black text-slate-500">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate font-semibold">{p.name}{p.user_id === myId && <span className="text-violet-700 dark:text-cyan-300"> (ти)</span>}</span>
                  <span className="shrink-0 text-sm text-slate-500">🔥 {p.streak}</span>
                  <span className="w-24 shrink-0 text-right font-bold tabular-nums">{p.total_xp} XP</span>
                </li>
              ))}</ol>
            )
          )}
        </Card>

        <div className="space-y-6">
          <Card>
            <h2 className="mb-1 text-lg font-bold">Ім'я в рейтингу</h2>
            <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">Його бачать інші учні. Email не показується.</p>
            <form className="flex gap-2" onSubmit={e => { e.preventDefault(); setSettings({ name: name.trim().slice(0, 30) }); setTimeout(() => publishStats().then(refresh).catch(() => undefined), 300); }}>
              <input value={name} onChange={e => setName(e.target.value)} maxLength={30} placeholder={displayName(d, c.user.email)} aria-label="Ім'я в рейтингу"
                className="min-h-11 min-w-0 flex-1 rounded-2xl border-2 border-slate-200 bg-white px-4 text-base outline-none focus:border-violet-500 dark:border-white/10 dark:bg-white/5" />
              <Btn type="submit" disabled={!name.trim()}>Зберегти</Btn>
            </form>
          </Card>
          <Card>
            <h2 className="mb-2 text-lg font-bold">Як працює ліга</h2>
            <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
              <li>⭐ XP: 2 за правильну відповідь, 10 за урок, 15 за тест.</li>
              <li>📅 Тиждень триває з понеділка до неділі, потім рейтинг обнуляється.</li>
              <li>⬆️ Топ-{PROMOTE} переходять у вищу лігу.</li>
              <li>⬇️ Останні {DEMOTE} опускаються нижче (якщо в лізі від {MIN_FOR_DEMOTE} учнів).</li>
              <li>🏆 Ліги: {LEAGUES.map(l => l.name).join(' → ')}.</li>
            </ul>
            <Btn kind="soft" className="mt-4" onClick={refresh}>Оновити рейтинг</Btn>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Divider({ tone, text }: { tone: 'up' | 'down'; text: string }) {
  return <div className={cx('px-5 py-1.5 text-center text-xs font-bold uppercase', tone === 'up' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300')}>{text}</div>;
}
