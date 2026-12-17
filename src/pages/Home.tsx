import { useEffect, useState, type ReactNode } from 'react';
import { go } from '../lib/nav';
import { useData, today, setSettings } from '../lib/store';
import { courseStats, currentLevel, nextLessons, weakTopics, wordStats, levelStats } from '../lib/progress';
import { MODULES } from '../data/course';
import { cx, fmtDate } from '../lib/util';
import { Card } from '../components/ui';
import { SaveProgressBanner } from '../components/Account';
import { DailyMissions, useRankedMe } from '../components/Player';
import { nextNode, worldOfUnit, unitOf, unitMastery } from '../game/journey';
import { hearts, weeklies, weekClaims, claimWeekly, chestReady, openChest, CHEST_XP, MAX_HEARTS } from '../game/state';
import { fx } from '../game/fx';
import { JourneyPreview } from './Journey';
import { nodeTitle, GoldBtn } from './Play';
import { levelInfo, levelTitle } from '../lib/game';
import { totalXp, streak } from '../lib/progress';
import { LEAGUES, currentLeague, weekXp } from '../lib/league';
import { TROPHIES, RARITY } from '../lib/game';
import { TierEmblem } from '../components/RankBadge';
import { LEVELS } from '../types';
import { t, locale } from '../i18n';

/** Ігровий екран: головне — шлях і кнопка «Продовжити», далі місії, виклики, нагороди, ліга. */
export function Home() {
  const d = useData();
  const me = useRankedMe();
  const cur = nextNode(d);
  const world = cur ? worldOfUnit(cur.unit) : undefined;
  const unit = cur ? unitOf(cur.unit) : undefined;
  const xp = totalXp(d);
  const l = levelInfo(xp);
  const day = d.days[today()] ?? { xp: 0, ex: 0 };
  const goal = d.settings.dailyGoal;
  const en = useHearts();
  const lg = currentLeague();
  const recent = TROPHIES.filter(tx => d.trophies?.[tx.id]).sort((a, b) => (d.trophies![b.id] > d.trophies![a.id] ? 1 : -1)).slice(0, 4);
  const goalPct = Math.min(100, Math.round((day.xp / goal) * 100));

  return (
    <div className="space-y-5">
      {/* Статус гравця */}
      <section className="grid grid-cols-3 gap-2 sm:grid-cols-4" aria-label={t('gm.status')}>
        <a href="/progress" className="col-span-3 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#141414] p-3 sm:col-span-1 sm:flex-col sm:items-start">
          <span className="grid h-10 w-10 shrink-0 place-items-center font-display font-black text-black" style={{ clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', background: 'linear-gradient(#F5D77A,#B8962B)' }}>{l.level}</span>
          <span className="min-w-0 flex-1 sm:w-full"><span className="block text-[10px] font-black uppercase tracking-widest text-[#D4AF37]">{levelTitle(l.level)}</span>
            <span className="mt-1 block h-2 overflow-hidden rounded-full bg-white/10"><span className="fx-bar block h-full rounded-full bg-[#D4AF37]" style={{ width: `${Math.max(3, l.pct)}%` }} /></span>
            <span className="mt-0.5 block text-[11px] text-white/50">{l.into}/{l.need} XP</span></span>
        </a>
        <Chip icon="🔥" v={streak(d)} k={t('gm.streak')} />
        <Chip icon="⚡" v={`${en.n}/${MAX_HEARTS}`} k={en.n < MAX_HEARTS ? t('gm.energy_next', { min: Math.ceil(en.nextIn / 60000) }) : t('gm.energy_full')} />
        <Chip icon="🎯" v={`${goalPct}%`} k={t('gm.goal_xp', { xp: day.xp, goal })} />
      </section>

      {/* Поточна зона і «Продовжити» */}
      <section className="clip-hud hud-grid relative overflow-hidden border border-[#D4AF37]/50 bg-gradient-to-br from-[#2a1f06] via-[#120e04] to-[#080808] p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#D4AF37]/20 blur-3xl" />
        <p className="relative text-[11px] font-black uppercase tracking-[.3em] text-[#D4AF37]">{world ? `${t('gm.world_n', { n: world.n })} · ${t(`gm.world_${world.level}`)}` : t('gm.all_done')}</p>
        <h1 className="relative font-display text-3xl font-black leading-tight sm:text-4xl">{unit ? `${t('gm.unit_n', { n: unit.n })}: ${unit.module.title}` : t('gm.map_title')}</h1>
        {unit && <p className="relative mt-1 text-sm text-white/60">{t('gm.unit_mastery', { pct: unitMastery(d, unit).pct })}</p>}
        <div className="relative mt-5"><JourneyPreview /></div>
        <div className="relative mt-5 flex flex-wrap items-center gap-3">
          {cur ? <GoldBtn onClick={() => go(`play-${cur.id.replace(':', '-')}`)}>▶ {t('gm.continue_learning')}</GoldBtn> : <GoldBtn onClick={() => go('course')}>{t('gm.to_map')}</GoldBtn>}
          <div className="min-w-0"><p className="truncate font-bold">{cur ? nodeTitle(cur) : ''}</p><a href="/course" className="text-sm font-bold text-[#F5D77A] underline">{t('gm.open_map')}</a></div>
        </div>
      </section>

      <SaveProgressBanner />

      <div className="grid gap-5 lg:grid-cols-2">
        <DailyMissions />
        <Weekly />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <a href="/league" className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#141414] p-4 hover:border-[#D4AF37]/50">
          <span className="text-3xl">🏆</span><span className="min-w-0 flex-1"><span className="block text-[10px] font-black uppercase tracking-widest text-[#D4AF37]">{t('gm.league_pos')}</span>
            <span className="block font-bold">{lg != null ? LEAGUES[lg].name : t('gm.league_signin')}</span><span className="text-xs text-white/50">{t('gm.week_xp_n', { xp: weekXp(d) })}</span></span>
        </a>
        <a href="/ranked" className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#141414] p-4 hover:border-[#D4AF37]/50">
          {me ? <TierEmblem tier={me.tier} size={44} /> : <span className="text-3xl">⚔</span>}
          <span className="min-w-0 flex-1"><span className="block text-[10px] font-black uppercase tracking-widest text-[#D4AF37]">Ranked</span>
            <span className="block font-bold">{me ? `${me.player.elo} ELO` : t('home.ai_boty_i_pvp')}</span><span className="text-xs text-white/50">{me ? t('home.peremoh_svit', { wins: me.player.wins, v1: me.position ? `#${me.position}` : '—' }) : t('home.reitynhovi_matchi')}</span></span>
        </a>
      </div>

      <section className="rounded-3xl border border-white/10 bg-[#141414] p-5">
        <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-black">{t('home.trofei')}</h2><a href="/trophies" className="text-sm font-bold text-[#F5D77A]">{t('gm.all')} →</a></div>
        {recent.length === 0 ? <p className="text-sm text-white/55">{t('home.proidy_pershu_misiiu_shchob')}</p> : (
          <div className="grid grid-cols-4 gap-2">{recent.map(tx => (
            <a key={tx.id} href="/trophies" className="flex flex-col items-center text-center"><span className="grid h-12 w-12 place-items-center font-display font-black text-black" style={{ background: `linear-gradient(180deg, ${RARITY[tx.rarity].color}, #8C6D1A)`, clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)' }}>{tx.icon}</span><span className="mt-1 line-clamp-2 text-[11px] font-bold leading-tight">{tx.title}</span></a>
          ))}</div>
        )}
      </section>
    </div>
  );
}

function Chip({ icon, v, k }: { icon: string; v: string | number; k: string }) {
  return <div className="flex min-w-0 items-center gap-1.5 rounded-2xl border border-white/10 bg-[#141414] p-2.5 sm:gap-2 sm:p-3"><span className="text-xl sm:text-2xl" aria-hidden>{icon}</span><span className="min-w-0"><span className="block font-display text-lg font-black tabular-nums sm:text-xl">{v}</span><span className="line-clamp-2 block text-[10px] leading-tight text-white/50 sm:text-[11px]">{k}</span></span></div>;
}

/** Енергія з таймером відновлення (оновлюється щохвилини). */
function useHearts() {
  const d = useData();
  const [, tick] = useState(0);
  useEffect(() => { const i = setInterval(() => tick(x => x + 1), 30000); return () => clearInterval(i); }, []);
  return hearts(d);
}

function Weekly() {
  const d = useData();
  const ws = weeklies(d);
  const got = weekClaims(d);
  const [opened, setOpened] = useState(false);
  const all = ws.every(w => got.includes(w.id));
  return (
    <section className="rounded-3xl border border-white/10 bg-[#141414] p-5">
      <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-black">{t('gm.weekly')}</h2><span className="text-xs text-white/45">{t('gm.weekly_reset')}</span></div>
      <ul className="space-y-3">{ws.map(w => {
        const done = w.value >= w.goal, claimed = got.includes(w.id);
        return (
          <li key={w.id} className="flex items-center gap-3">
            <span className="min-w-0 flex-1"><span className="flex justify-between gap-2 text-sm"><b className="truncate">{w.title}</b><span className="shrink-0 tabular-nums text-white/55">{Math.min(w.value, w.goal)}/{w.goal}</span></span>
              <span className="text-xs text-white/50">{w.desc}</span>
              <span className="mt-1 block h-2 overflow-hidden rounded-full bg-white/10"><span className="fx-bar block h-full rounded-full bg-[#D4AF37]" style={{ width: `${Math.min(100, (w.value / w.goal) * 100)}%` }} /></span></span>
            {claimed ? <span className="w-16 shrink-0 text-center text-sm font-black text-[#D4AF37]">✓</span>
              : <button disabled={!done} onClick={() => claimWeekly(w.id)} className="min-h-10 w-16 shrink-0 rounded-xl bg-[#D4AF37] text-sm font-black text-black disabled:bg-white/10 disabled:text-white/40">+{w.xp}</button>}
          </li>
        );
      })}</ul>
      <div className={cx('mt-4 flex items-center gap-3 rounded-2xl border p-3', chestReady(d) ? 'fx-glow border-[#F5D77A] bg-[#D4AF37]/10' : 'border-white/10')}>
        <span className={cx('text-4xl', opened && 'fx-levelup')} aria-hidden>{got.includes('chest') || opened ? '🔓' : '🎁'}</span>
        <span className="min-w-0 flex-1"><b className="block">{t('gm.chest')}</b><span className="text-xs text-white/55">{got.includes('chest') ? t('gm.chest_done') : all ? t('gm.chest_ready', { xp: CHEST_XP }) : t('gm.chest_hint', { xp: CHEST_XP })}</span></span>
        {chestReady(d) && <button onClick={() => { if (openChest()) { setOpened(true); fx.win(); } }} className="min-h-11 rounded-xl bg-gradient-to-b from-[#F5D77A] to-[#D4AF37] px-4 font-black text-black">{t('gm.open')}</button>}
      </div>
    </section>
  );
}

function PlayCard({ href, kicker, title, sub, icon, primary }: { href: string; kicker: string; title: string; sub: string; icon: ReactNode; primary?: boolean }) {
  return (
    <a href={href} onClick={e => { e.preventDefault(); go(href.slice(1)); }}
      className={cx('clip-hud group relative flex min-h-28 items-center gap-3 overflow-hidden border p-4 transition hover:-translate-y-0.5',
        primary ? 'border-[#F5D77A] bg-gradient-to-br from-[#F5D77A] to-[#B8962B] text-black shadow-[0_10px_40px_-12px_rgba(212,175,55,.8)]' : 'border-[#D4AF37]/30 bg-[#141414] hover:border-[#D4AF37]')}>
      <span className={cx('grid h-12 w-12 shrink-0 place-items-center rounded-xl font-display text-xl font-black', primary ? 'bg-black/85 text-[#F5D77A]' : 'bg-[#D4AF37]/15 text-[#F5D77A]')}>{icon}</span>
      <span className="min-w-0">
        <span className={cx('block text-[11px] font-black uppercase tracking-[.2em]', primary ? 'text-black/70' : 'text-[#D4AF37]')}>{kicker}</span>
        <span className="block truncate font-display text-lg font-black leading-tight">{title}</span>
        <span className={cx('block truncate text-xs', primary ? 'text-black/70' : 'text-white/55')}>{sub}</span>
      </span>
    </a>
  );
}

const WD = [t('home.pn'), t('home.vt'), t('home.sr'), t('home.cht'), t('home.pt'), t('home.sb'), t('home.nd')];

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
        <h2 className="text-xl font-bold">{t('home.kalendar_navchannia')}</h2>
        <div className="flex items-center gap-1">
          <button className="grid h-10 w-10 place-items-center rounded-full hover:bg-slate-100 dark:hover:bg-white/10" onClick={() => setOff(o => o - 1)} aria-label={t('home.poperednii_misiats')}>‹</button>
          <span className="w-28 text-center text-sm font-semibold capitalize">{base.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}</span>
          <button className="grid h-10 w-10 place-items-center rounded-full hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-white/10" disabled={off >= 0} onClick={() => setOff(o => o + 1)} aria-label={t('home.nastupnyi_misiats')}>›</button>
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
            <div key={i} title={info ? t('home.xp_vidpovidei', { xp: info.xp, ex: info.ex }) : ''}
              className={cx('grid aspect-square place-items-center rounded-lg text-[13px] font-semibold',
                lvl === 0 && 'text-slate-400', lvl === 1 && 'bg-violet-200 text-violet-900 dark:bg-violet-500/30 dark:text-violet-100',
                lvl === 2 && 'bg-violet-400 text-white dark:bg-violet-500/70', lvl === 3 && 'bg-gradient-to-br from-[#F5D77A] to-[#B8962B] text-black',
                k === today() && 'ring-2 ring-[#D4AF37]')}>{n}</div>
          );
        })}
      </div>
      <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{t('home.aktyvnykh_dniv_u_tsomu')} <b>{active}</b>{t('home.iaskravishyi_kolir_blyzhche_do')}</p>
    </Card>
  );
}
