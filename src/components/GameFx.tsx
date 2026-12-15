import { useEffect, useRef, useState } from 'react';
import { useData, unlockTrophies } from '../lib/store';
import { totalXp } from '../lib/progress';
import { levelInfo, levelTitle, TROPHIES, RARITY, trophyDone, dailyMissions, missionState } from '../lib/game';
import { cx } from '../lib/util';

interface Toast { id: number; kind: 'trophy' | 'mission'; title: string; sub: string; color: string; icon: string }

/** Глобальні ігрові ефекти: +XP, новий рівень, трофеї, виконані місії. */
export function GameFx() {
  const d = useData();
  const xp = totalXp(d);
  const lvl = levelInfo(xp).level;
  const prev = useRef<{ xp: number; lvl: number; missions: Set<string> } | null>(null);
  const [floats, setFloats] = useState<{ id: number; n: number }[]>([]);
  const [levelUp, setLevelUp] = useState<number | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nid = useRef(0);

  const toast = (t: Omit<Toast, 'id'>) => {
    const id = (nid.current = (nid.current ?? 0) + 1);
    setToasts(s => [...s.slice(-2), { ...t, id }]);
    setTimeout(() => setToasts(s => s.filter(x => x.id !== id)), 4200);
  };

  useEffect(() => {
    const missions = new Set(dailyMissions().filter(m => missionState(d, m).done).map(m => m.id));
    const fresh = TROPHIES.filter(t => !d.trophies?.[t.id] && trophyDone(d, t));
    if (!prev.current) {
      // перше завантаження: фіксуємо вже зароблені трофеї без анімації
      prev.current = { xp, lvl, missions };
      if (fresh.length) unlockTrophies(fresh.map(t => t.id));
      return;
    }
    const p = prev.current;
    // великі стрибки — це синхронізація з іншого пристрою, а не новий XP
    if (xp > p.xp && xp - p.xp <= 250) {
      const id = (nid.current = (nid.current ?? 0) + 1);
      setFloats(f => [...f, { id, n: xp - p.xp }]);
      setTimeout(() => setFloats(f => f.filter(x => x.id !== id)), 1600);
    }
    if (lvl > p.lvl) setLevelUp(lvl);
    for (const m of dailyMissions()) if (missions.has(m.id) && !p.missions.has(m.id) && !missionState(d, m).claimed) {
      toast({ kind: 'mission', title: `Місію виконано: ${m.title}`, sub: `Забери +${m.xp} XP на головній`, color: '#D4AF37', icon: '!' });
    }
    if (fresh.length) {
      unlockTrophies(fresh.map(t => t.id));
      fresh.forEach(t => toast({ kind: 'trophy', title: t.title, sub: `${RARITY[t.rarity].name} трофей`, color: RARITY[t.rarity].color, icon: t.icon }));
    }
    prev.current = { xp, lvl, missions };
  }, [d]);

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-20 z-50 flex flex-col items-center gap-1" aria-live="polite">
        {floats.map(f => <span key={f.id} className="fx-xp font-display text-2xl font-black text-[#F5D77A] drop-shadow-[0_2px_10px_rgba(212,175,55,.8)]">+{f.n} XP</span>)}
      </div>
      <div className="fixed inset-x-3 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:right-5" style={{ top: 'calc(64px + env(safe-area-inset-top))' }} aria-live="polite">
        {toasts.map(t => (
          <div key={t.id} role="status" className="fx-toast flex w-full max-w-sm items-center gap-3 rounded-2xl border bg-[#0d0d0d]/95 p-3 text-white shadow-2xl backdrop-blur" style={{ borderColor: t.color }}>
            <span className={cx('grid h-12 w-12 shrink-0 place-items-center rounded-xl font-display text-lg font-black text-black', t.kind === 'trophy' && 'fx-spin-in')} style={{ background: `linear-gradient(135deg, #fff8dc, ${t.color})` }}>{t.icon}</span>
            <div className="min-w-0"><p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: t.color }}>{t.kind === 'trophy' ? 'Трофей розблоковано' : 'Щоденна місія'}</p><p className="truncate font-bold">{t.title}</p><p className="text-xs text-white/60">{t.sub}</p></div>
          </div>
        ))}
      </div>
      {levelUp && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-black/80 p-6 backdrop-blur-sm" onClick={() => setLevelUp(null)} role="dialog" aria-label="Новий рівень">
          <div className="fx-levelup relative w-full max-w-sm rounded-[2rem] border border-[#D4AF37] bg-gradient-to-b from-[#231a06] to-[#080808] p-8 text-center text-white shadow-[0_0_80px_-10px_rgba(212,175,55,.8)]">
            <div className="fx-rays pointer-events-none absolute inset-0 rounded-[2rem]" />
            <p className="relative text-sm font-bold tracking-[.35em] text-[#D4AF37]">LEVEL UP</p>
            <p className="relative mt-2 font-display text-8xl font-black leading-none text-transparent bg-gradient-to-b from-[#FFF3C4] to-[#D4AF37] bg-clip-text">{levelUp}</p>
            <p className="relative mt-2 text-xl font-bold">{levelTitle(levelUp)}</p>
            <p className="relative mt-1 text-sm text-white/60">Новий рівень гравця. Так тримати!</p>
            <button className="relative mt-6 min-h-12 w-full rounded-2xl bg-gradient-to-b from-[#F5D77A] to-[#D4AF37] font-extrabold text-black" onClick={() => setLevelUp(null)}>Продовжити</button>
          </div>
        </div>
      )}
    </>
  );
}
