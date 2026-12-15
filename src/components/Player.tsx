import { useEffect, useState, useSyncExternalStore } from 'react';
import { useData, claimMission } from '../lib/store';
import { useCloud } from '../lib/cloud';
import { totalXp, streak } from '../lib/progress';
import { levelInfo, levelTitle, dailyMissions, missionState } from '../lib/game';
import { ranked, TIERS, type Me } from '../lib/ranked';
import { weekXp, LEAGUES, currentLeague } from '../lib/league';
import { TierEmblem, TierName } from './RankBadge';
import { cx } from '../lib/util';
import { t } from '../i18n';

// ---------- Кеш рейтингового профілю (один запит на сесію сторінки) ----------
let rkCache: Me | null = null;
let rkPending = false;
const rkSubs = new Set<() => void>();
export function refreshRanked() {
  if (rkPending) return;
  rkPending = true;
  ranked.me().then(m => { rkCache = m; }).catch(() => { /* Ranked не підключено або офлайн */ })
    .finally(() => { rkPending = false; rkSubs.forEach(f => f()); });
}
export function useRankedMe(): Me | null {
  const c = useCloud();
  const me = useSyncExternalStore(f => { rkSubs.add(f); return () => { rkSubs.delete(f); }; }, () => rkCache, () => rkCache);
  useEffect(() => { if (c.user?.id && !rkCache) refreshRanked(); if (!c.user) rkCache = null; }, [c.user?.id]);
  return c.user ? me : null;
}

/** Емблеми аватара (обираються в профілі). */
export const AVATARS: { id: string; name: string; path?: string }[] = [
  { id: 'letter', name: t('player.initsial') },
  { id: 'crown', name: t('player.korona'), path: 'M22 66 28 34l12 14 10-20 10 20 12-14 6 32z' },
  { id: 'sword', name: t('player.klynok'), path: 'M66 22l12 0 0 12-30 30 6 6-6 6-6-6-8 8-6-6 8-8-6-6 6-6 6 6z' },
  { id: 'star', name: t('player.zirka'), path: 'M50 20l8.8 18 19.8 2.9-14.3 14 3.4 19.7L50 65.3 32.3 74.6l3.4-19.7-14.3-14 19.8-2.9z' },
  { id: 'bolt', name: t('player.blyskavka'), path: 'M56 18 30 54h16l-6 28 28-38H52z' },
  { id: 'book', name: t('player.knyha'), path: 'M24 28c10-4 18-4 26 2 8-6 16-6 26-2v44c-10-4-18-4-26 2-8-6-16-6-26-2zM50 30v44' },
  { id: 'shield', name: t('player.shchyt'), path: 'M50 20 74 28v18c0 15-10 25-24 30-14-5-24-15-24-30V28z' },
  { id: 'flame', name: t('player.polum_ia'), path: 'M50 18c4 12 18 18 18 34a18 18 0 0 1-36 0c0-9 5-14 8-20 2 6 5 9 8 10-2-8 0-16 2-24z' },
];

/** Аватар: емблема або ініціал у гранчастій рамці; колір рамки — нагорода за пікову лігу Ranked. */
export function Avatar({ name, level, size = 88, badge = true, avatar, frame }: { name: string; level: number; size?: number; badge?: boolean; avatar?: string; frame?: string }) {
  const d = useData();
  const a = AVATARS.find(x => x.id === (avatar ?? d.settings.avatar)) ?? AVATARS[0];
  const fr = frame ?? '#D4AF37';
  const gid = `av-${size}-${fr.slice(1)}`;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
        <defs><linearGradient id={gid} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF3C4" /><stop offset=".5" stopColor={fr} /><stop offset="1" stopColor="#3a2d08" /></linearGradient></defs>
        <polygon points="50,3 91,26 91,74 50,97 9,74 9,26" fill={`url(#${gid})`} />
        <polygon points="50,10 85,30 85,70 50,90 15,70 15,30" fill="#0b0b0b" />
        {a.path ? <path d={a.path} fill="none" stroke="#F5D77A" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
          : <text x="50" y="63" textAnchor="middle" fontSize="38" fontWeight="900" fill="#F5D77A" fontFamily="'Exo 2', Manrope, sans-serif">{(name.trim()[0] ?? '?').toUpperCase()}</text>}
      </svg>
      {badge && <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-[#D4AF37] bg-[#080808] px-1.5 font-display text-xs font-black text-[#F5D77A]">LV {level}</span>}
    </div>
  );
}

export function XpBar({ xp, className = '' }: { xp: number; className?: string }) {
  const l = levelInfo(xp);
  return (
    <div className={className}>
      <div className="mb-1 flex justify-between text-[11px] font-bold uppercase tracking-wider text-white/55"><span>{t('player.riven')} {l.level} → {l.level + 1}</span><span className="tabular-nums text-[#F5D77A]">{l.into} / {l.need} XP</span></div>
      <div className="h-2.5 overflow-hidden rounded-full bg-white/10"><div className="fx-bar h-full rounded-full bg-gradient-to-r from-[#8C6D1A] via-[#D4AF37] to-[#F5D77A]" style={{ width: `${Math.max(2, l.pct)}%` }} /></div>
    </div>
  );
}

/** Головна картка гравця для дашборду і профілю. */
export function PlayerHero({ compact }: { compact?: boolean }) {
  const d = useData();
  const c = useCloud();
  const me = useRankedMe();
  const xp = totalXp(d);
  const l = levelInfo(xp);
  const name = d.settings.name || me?.player.name || c.user?.email?.split('@')[0] || t('player.hravets');
  const lg = currentLeague();
  const title = me?.position && me.position <= 3 ? me.position : null;
  const st = streak(d);
  return (
    <section className="clip-hud hud-grid relative overflow-hidden border border-[#D4AF37]/40 bg-gradient-to-br from-[#1c1505] via-[#0c0c0c] to-[#080808] p-5 text-white sm:p-7">
      <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#D4AF37]/20 blur-3xl" />
      <div className="relative flex flex-wrap items-center gap-5">
        <Avatar name={name} level={l.level} size={compact ? 76 : 96} frame={me ? TIERS[me.peak_tier].color : undefined} />
        <div className="min-w-[12rem] flex-1">
          <p className="text-xs font-bold uppercase tracking-[.3em] text-[#D4AF37]">{levelTitle(l.level)}</p>
          <p className="truncate font-display text-3xl font-black sm:text-4xl">{name}</p>
          <XpBar xp={xp} className="mt-2 max-w-md" />
        </div>
      </div>
      <div className="relative mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <a href="/ranked" className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/40 p-2.5 transition hover:border-[#D4AF37]/60">
          {me ? <TierEmblem tier={me.tier} title={title} size={34} /> : <span className="grid h-[34px] w-[34px] place-items-center rounded-lg border border-[#D4AF37]/40 text-xs font-black text-[#D4AF37]">RK</span>}
          <span className="min-w-0"><span className="block text-[10px] font-bold uppercase tracking-wider text-white/50">{t('player.ranh')}</span>
            {me ? <span className="block truncate text-sm"><TierName tier={me.tier} title={title} /> <span className="text-white/60">{me.player.elo}</span></span> : <span className="block text-sm font-bold text-white/70">{c.user ? t('player.arena') : t('player.uviidy')}</span>}</span>
        </a>
        <a href="/league" className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/40 p-2.5 transition hover:border-[#D4AF37]/60">
          <span className="grid h-[34px] w-[34px] place-items-center rounded-lg font-display text-sm font-black text-black" style={{ background: lg != null ? LEAGUES[lg].color : '#D4AF37' }}>{lg != null ? LEAGUES[lg].name[0] : 'L'}</span>
          <span className="min-w-0"><span className="block text-[10px] font-bold uppercase tracking-wider text-white/50">{t('player.liha_tyzhnia')}</span><span className="block truncate text-sm font-bold">{lg != null ? LEAGUES[lg].name : t('player.liha')} · {weekXp(d)} XP</span></span>
        </a>
        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/40 p-2.5">
          <span className={cx('grid h-[34px] w-[34px] place-items-center rounded-lg text-lg', st ? 'bg-gradient-to-b from-[#F5D77A] to-[#c2783f]' : 'bg-white/10')}>🔥</span>
          <span><span className="block text-[10px] font-bold uppercase tracking-wider text-white/50">{t('player.seriia')}</span><span className="block text-sm font-bold">{st} {st === 1 ? t('player.den') : t('player.dniv')}</span></span>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/40 p-2.5">
          <span className="grid h-[34px] w-[34px] place-items-center rounded-lg bg-[#D4AF37]/20 font-display text-xs font-black text-[#F5D77A]">XP</span>
          <span><span className="block text-[10px] font-bold uppercase tracking-wider text-white/50">{t('player.usoho')}</span><span className="block text-sm font-bold tabular-nums">{xp} XP</span></span>
        </div>
      </div>
    </section>
  );
}

/** Щоденні місії з прогресом і нагородами. */
export function DailyMissions() {
  const d = useData();
  const ms = dailyMissions();
  const done = ms.filter(m => missionState(d, m).claimed).length;
  const [left, setLeft] = useState('');
  useEffect(() => {
    const f = () => { const tx = new Date(); const end = new Date(tx.getFullYear(), tx.getMonth(), tx.getDate() + 1); const ms = end.getTime() - tx.getTime(); setLeft(t('player.hod_khv', { v0: Math.floor(ms / 36e5), v1: Math.floor(ms / 6e4) % 60 })); };
    f(); const tx = setInterval(f, 60000); return () => clearInterval(tx);
  }, []);
  return (
    <section className="rounded-3xl border border-[#D4AF37]/25 bg-[#141414] p-5 text-white">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div><p className="text-xs font-bold uppercase tracking-[.25em] text-[#D4AF37]">{t('player.shchodenni_misii')}</p><h2 className="text-2xl font-black">{done}/{ms.length}  {t('player.vykonano')}</h2></div>
        <span className="text-xs text-white/50">{t('player.onovlennia_cherez')} {left}</span>
      </div>
      <ul className="space-y-3">{ms.map(m => {
        const s = missionState(d, m);
        return (
          <li key={m.id} className={cx('rounded-2xl border p-3', s.claimed ? 'border-[#D4AF37]/20 opacity-60' : s.done ? 'fx-glow border-[#F5D77A]' : 'border-white/10')}>
            <div className="flex items-center gap-3">
              <span className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-xl font-display font-black', s.done ? 'bg-gradient-to-b from-[#F5D77A] to-[#D4AF37] text-black' : 'bg-white/5 text-[#D4AF37]')}>{s.claimed ? '✓' : '!'}</span>
              <div className="min-w-0 flex-1"><p className="font-bold">{m.title}</p><p className="text-xs text-white/60">{m.desc}</p></div>
              {s.done && !s.claimed
                ? <button onClick={() => claimMission(m.id, m.xp, m.title)} className="min-h-10 shrink-0 rounded-xl bg-gradient-to-b from-[#F5D77A] to-[#D4AF37] px-3 text-sm font-extrabold text-black">+{m.xp} XP</button>
                : <span className="shrink-0 text-sm font-bold text-[#D4AF37]">+{m.xp}</span>}
            </div>
            <div className="mt-2 flex items-center gap-2"><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[#D4AF37] transition-all duration-700" style={{ width: `${(s.value / m.goal) * 100}%` }} /></div><span className="text-[11px] tabular-nums text-white/55">{s.value}/{m.goal}</span></div>
          </li>
        );
      })}</ul>
    </section>
  );
}
