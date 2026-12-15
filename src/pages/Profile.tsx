import { useState } from 'react';
import { useData, setSettings, store, isLearned } from '../lib/store';
import { courseStats, currentLevel, levelStats, weakTopics, streak, wordStats, totalXp, totalEx, nextLessons, topicAccuracy } from '../lib/progress';
import { LESSONS } from '../data/course';
import { GRAMMAR } from '../data/grammar';
import { wordById } from '../data/vocab';
import { Card, Btn, Pill, Bar, Ring, Empty } from '../components/ui';
import { Avatar, AVATARS, useRankedMe } from '../components/Player';
import { TierEmblem, TierName } from '../components/RankBadge';
import { TIERS, TITLES, kindLabel, winRate } from '../lib/ranked';
import { LEAGUES, currentLeague } from '../lib/league';
import { levelInfo, levelTitle, TROPHIES, RARITY } from '../lib/game';
import { useCloud } from '../lib/cloud';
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
      <ProfileBanner />
      <AvatarPicker />
      <AccountCard />
      <RankedCard />
      <TrophyShowcase />
      <MatchHistory />

      <div className="grid gap-4 md:grid-cols-[auto_minmax(0,1fr)]">
        <Card className="flex items-center gap-5">
          <Ring value={cs.pct} size={120} label="курсу" />
          <div>
            <p className="text-sm text-slate-500">Поточний рівень</p>
            <p className="font-display text-4xl font-black text-[#F5D77A]">{currentLevel(d)}</p>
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
        <button key={k} onClick={() => onChange(k)} className={cx('min-h-10 rounded-xl px-3 text-sm font-semibold', value === k ? 'bg-[#D4AF37] text-black' : 'bg-white/10')}>{l}</button>
      ))}</div>
    </div>
  );
}

function Rec({ href, tag, text, tone = 'violet' }: { href: string; tag: string; text: string; tone?: 'violet' | 'amber' | 'cyan' }) {
  return <li><a href={href} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 hover:bg-violet-50 dark:bg-white/5 dark:hover:bg-white/10"><Pill tone={tone}>{tag}</Pill><span className="min-w-0 font-semibold">{text}</span></a></li>;
}

/** Банер кіберспортивного профілю: аватар з рамкою пікового рангу, рівень, ранг, ліга. */
function ProfileBanner() {
  const d = useData();
  const c = useCloud();
  const me = useRankedMe();
  const l = levelInfo(totalXp(d));
  const name = d.settings.name || me?.player.name || c.user?.email?.split('@')[0] || 'Гравець';
  const lg = currentLeague();
  const title = me?.position && me.position <= 3 ? TITLES.find(t => t.pos === me.position) : undefined;
  const got = Object.keys(d.trophies ?? {}).length;
  return (
    <section className="clip-hud hud-grid relative overflow-hidden border border-[#D4AF37]/40 bg-gradient-to-br from-[#241a05] via-[#0f0c05] to-[#080808] p-6 sm:p-8">
      <div className="pointer-events-none absolute -left-10 -top-20 h-72 w-72 rounded-full bg-[#D4AF37]/15 blur-3xl" />
      <div className="relative flex flex-wrap items-center gap-5 sm:gap-7">
        <Avatar name={name} level={l.level} size={112} frame={me ? TIERS[me.peak_tier].color : undefined} />
        <div className="min-w-[12rem] flex-1">
          <p className="text-xs font-bold uppercase tracking-[.3em] text-[#D4AF37]">Профіль гравця · {levelTitle(l.level)}</p>
          <h1 className="font-display text-4xl font-black break-words">{name}</h1>
          {title && <p className="mt-1 font-display font-black tracking-wider" style={{ color: title.color }}>★ {title.name}</p>}
          <div className="mt-3 h-2 max-w-sm overflow-hidden rounded-full bg-white/10"><div className="fx-bar h-full rounded-full bg-gradient-to-r from-[#8C6D1A] to-[#F5D77A]" style={{ width: `${Math.max(2, l.pct)}%` }} /></div>
          <p className="mt-1 text-xs text-white/55">Рівень {l.level} · {l.into}/{l.need} XP · з {new Date(d.createdAt).toLocaleDateString('uk-UA')}</p>
        </div>
      </div>
      <div className="relative mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-black/40 p-3">
          <p className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37]">Ранг</p>
          {me ? <div className="flex items-center gap-2"><TierEmblem tier={me.tier} title={title?.pos} size={34} /><div><p className="text-sm font-black"><TierName tier={me.tier} /></p><p className="text-xs text-white/55">{me.player.elo} ELO{me.position ? ` · #${me.position}` : ''}</p></div></div>
            : <p className="text-sm text-white/55"><a href="/ranked" className="text-[#F5D77A] underline">Ranked Арена</a></p>}
        </div>
        <div className="rounded-xl border border-white/10 bg-black/40 p-3"><p className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37]">Ліга</p><p className="font-black">{lg != null ? `${LEAGUES[lg].name}` : '—'}</p><p className="text-xs text-white/55">{lg != null ? 'цього тижня' : 'увійди, щоб змагатися'}</p></div>
        <div className="rounded-xl border border-white/10 bg-black/40 p-3"><p className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37]">Перемоги</p><p className="font-black">{me && me.player.games ? `${winRate(me.player)}%` : '—'}</p><p className="text-xs text-white/55">{me ? `${me.player.games} матчів` : 'ще без матчів'}</p></div>
        <div className="rounded-xl border border-white/10 bg-black/40 p-3"><p className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37]">Трофеї</p><p className="font-black">{got}/{TROPHIES.length}</p><p className="text-xs text-white/55">серія {streak(d)} дн.</p></div>
      </div>
    </section>
  );
}

function AvatarPicker() {
  const d = useData();
  const me = useRankedMe();
  const cur = d.settings.avatar ?? 'letter';
  const l = levelInfo(totalXp(d));
  return (
    <Card>
      <h2 className="text-xl font-bold">Аватар</h2>
      <p className="mb-3 text-sm text-white/55">Рамка аватара — нагорода за піковий ранг у Ranked{me ? `: ${TIERS[me.peak_tier].name}` : ''}.</p>
      <div className="flex gap-3 overflow-x-auto pb-1" role="radiogroup" aria-label="Обрати аватар">
        {AVATARS.map(a => (
          <button key={a.id} role="radio" aria-checked={cur === a.id} aria-label={a.name} onClick={() => setSettings({ avatar: a.id })}
            className={cx('flex shrink-0 flex-col items-center gap-1 rounded-2xl border p-2 transition', cur === a.id ? 'border-[#F5D77A] bg-[#D4AF37]/15' : 'border-white/10 hover:border-[#D4AF37]/50')}>
            <Avatar name={d.settings.name || 'Г'} level={l.level} size={56} badge={false} avatar={a.id} frame={me ? TIERS[me.peak_tier].color : undefined} />
            <span className="text-[11px] font-semibold text-white/70">{a.name}</span>
          </button>
        ))}
      </div>
    </Card>
  );
}

function TrophyShowcase() {
  const d = useData();
  const order = ['legendary', 'epic', 'rare', 'common'];
  const got = TROPHIES.filter(t => d.trophies?.[t.id]).sort((a, b) => order.indexOf(a.rarity) - order.indexOf(b.rarity)).slice(0, 6);
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between"><h2 className="text-xl font-bold">Вітрина трофеїв</h2><a href="/trophies" className="text-sm font-bold text-[#F5D77A] underline">Усі трофеї</a></div>
      {got.length === 0 ? <p className="text-white/55">Перший трофей — за перший пройдений урок кампанії.</p> : (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">{got.map(t => (
          <a key={t.id} href="/trophies" className="flex flex-col items-center rounded-2xl border border-white/10 bg-black/30 p-2 text-center hover:border-[#D4AF37]/50">
            <span className="grid h-12 w-12 place-items-center font-display font-black text-black" style={{ background: `linear-gradient(180deg, ${RARITY[t.rarity].color}, #8C6D1A)`, clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)' }}>{t.icon}</span>
            <span className="mt-1 line-clamp-2 text-[11px] font-bold leading-tight">{t.title}</span>
          </a>
        ))}</div>
      )}
    </Card>
  );
}

function MatchHistory() {
  const me = useRankedMe();
  if (!me || me.history.length === 0) return null;
  return (
    <Card>
      <h2 className="mb-3 text-xl font-bold">Історія матчів</h2>
      <ul className="divide-y divide-white/10">{me.history.slice(0, 10).map(h => (
        <li key={h.id} className="flex items-center gap-3 py-2.5">
          <span className={cx('w-1 self-stretch rounded-full', h.result === 'win' ? 'bg-[#F5D77A]' : h.result === 'loss' ? 'bg-red-400' : 'bg-white/40')} />
          <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{h.result === 'win' ? 'Перемога' : h.result === 'loss' ? 'Поразка' : 'Нічия'} · {h.opponent}</span>
            <span className="block text-xs text-white/50">{h.mode === 'pvp' ? 'PvP' : 'AI'} · {kindLabel(h.kind)} · {h.correct}/{h.n} · {fmtDate(h.at)}</span></span>
          <span className={cx('shrink-0 font-black tabular-nums', h.delta > 0 ? 'text-[#F5D77A]' : h.delta < 0 ? 'text-red-300' : 'text-white/60')}>{h.delta > 0 ? '+' : ''}{h.delta}</span>
        </li>
      ))}</ul>
    </Card>
  );
}
