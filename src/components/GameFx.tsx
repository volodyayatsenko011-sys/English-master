import { useEffect, useRef, useState } from 'react';
import { useData, unlockTrophies } from '../lib/store';
import { totalXp } from '../lib/progress';
import { levelInfo, levelTitle, TROPHIES, RARITY, trophyDone, dailyMissions, missionState } from '../lib/game';
import { cx } from '../lib/util';
import { t } from '../i18n';

interface Toast { id: number; kind: 'trophy' | 'mission'; title: string; sub: string; color: string; icon: string }

/** Поки йде набір вправ (Runner), вікно нового рівня чекає — щоб не перекривати кнопки відповіді. */
const focus = { n: 0, subs: new Set<() => void>() };
const ping = () => focus.subs.forEach(f => f());
export function useExerciseFocus(active: boolean) {
  useEffect(() => {
    if (!active) return;
    focus.n++; ping();
    return () => { focus.n--; ping(); };
  }, [active]);
}

/** Глобальні ігрові ефекти: +XP, новий рівень, трофеї, виконані місії. */
export function GameFx() {
  const [, rerender] = useState(0);
  useEffect(() => { const f = () => rerender(x => x + 1); focus.subs.add(f); return () => { focus.subs.delete(f); }; }, []);
  const d = useData();
  const xp = totalXp(d);
  const lvl = levelInfo(xp).level;
  const prev = useRef<{ xp: number; lvl: number; missions: Set<string> } | null>(null);
  const [floats, setFloats] = useState<{ id: number; n: number }[]>([]);
  const [levelUp, setLevelUp] = useState<number | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nid = useRef(0);

  const toast = (tx: Omit<Toast, 'id'>) => {
    const id = (nid.current = (nid.current ?? 0) + 1);
    setToasts(s => [...s.slice(-2), { ...tx, id }]);
    setTimeout(() => setToasts(s => s.filter(x => x.id !== id)), 4200);
  };

  useEffect(() => {
    const missions = new Set(dailyMissions().filter(m => missionState(d, m).done).map(m => m.id));
    const fresh = TROPHIES.filter(tx => !d.trophies?.[tx.id] && trophyDone(d, tx));
    if (!prev.current) {
      // перше завантаження: фіксуємо вже зароблені трофеї без анімації
      prev.current = { xp, lvl, missions };
      if (fresh.length) unlockTrophies(fresh.map(tx => tx.id));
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
      toast({ kind: 'mission', title: t('gameFx.misiiu_vykonano', { title: m.title }), sub: t('gameFx.zabery_xp_na_holovnii', { xp: m.xp }), color: '#D4AF37', icon: '!' });
    }
    if (fresh.length) {
      unlockTrophies(fresh.map(tx => tx.id));
      fresh.forEach(tx => toast({ kind: 'trophy', title: tx.title, sub: t('gameFx.trofei', { name: RARITY[tx.rarity].name }), color: RARITY[tx.rarity].color, icon: tx.icon }));
    }
    prev.current = { xp, lvl, missions };
  }, [d]);

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-20 z-50 flex flex-col items-center gap-1" aria-live="polite">
        {floats.map(f => <span key={f.id} className="fx-xp font-display text-2xl font-black text-[#F5D77A] drop-shadow-[0_2px_10px_rgba(212,175,55,.8)]">+{f.n} XP</span>)}
      </div>
      <div className="pointer-events-none fixed inset-x-3 z-[55] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-5" style={location.pathname.startsWith('/play-') ? { bottom: 'calc(120px + env(safe-area-inset-bottom))' } : { top: 'calc(64px + env(safe-area-inset-top))' }} aria-live="polite">
        {toasts.map(tx => (
          <div key={tx.id} role="status" className="fx-toast flex w-full max-w-sm items-center gap-3 rounded-2xl border bg-[#0d0d0d]/95 p-3 text-white shadow-2xl backdrop-blur" style={{ borderColor: tx.color }}>
            <span className={cx('grid h-12 w-12 shrink-0 place-items-center rounded-xl font-display text-lg font-black text-black', tx.kind === 'trophy' && 'fx-spin-in')} style={{ background: `linear-gradient(135deg, #fff8dc, ${tx.color})` }}>{tx.icon}</span>
            <div className="min-w-0"><p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: tx.color }}>{tx.kind === 'trophy' ? t('gameFx.trofei_rozblokovano') : t('gameFx.shchodenna_misiia')}</p><p className="truncate font-bold">{tx.title}</p><p className="text-xs text-white/60">{tx.sub}</p></div>
          </div>
        ))}
      </div>
      {/* під час уроку-гри або набору вправ вікно рівня відкладається, щоб не заважати відповідати */}
      {levelUp && !location.pathname.startsWith('/play-') && focus.n === 0 && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-black/80 p-6 backdrop-blur-sm" onClick={() => setLevelUp(null)} role="dialog" aria-label={t('gameFx.novyi_riven')}>
          <div className="fx-levelup relative w-full max-w-sm rounded-[2rem] border border-[#D4AF37] bg-gradient-to-b from-[#231a06] to-[#080808] p-8 text-center text-white shadow-[0_0_80px_-10px_rgba(212,175,55,.8)]">
            <div className="fx-rays pointer-events-none absolute inset-0 rounded-[2rem]" />
            <p className="relative text-sm font-bold tracking-[.35em] text-[#D4AF37]">LEVEL UP</p>
            <p className="relative mt-2 font-display text-8xl font-black leading-none text-transparent bg-gradient-to-b from-[#FFF3C4] to-[#D4AF37] bg-clip-text">{levelUp}</p>
            <p className="relative mt-2 text-xl font-bold">{levelTitle(levelUp)}</p>
            <p className="relative mt-1 text-sm text-white/60">{t('gameFx.novyi_riven_hravtsia_tak')}</p>
            <button className="relative mt-6 min-h-12 w-full rounded-2xl bg-gradient-to-b from-[#F5D77A] to-[#D4AF37] font-extrabold text-black" onClick={() => setLevelUp(null)}>{t('gameFx.prodovzhyty')}</button>
          </div>
        </div>
      )}
    </>
  );
}
