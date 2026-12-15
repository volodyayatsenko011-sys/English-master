import { useState, type ReactNode } from 'react';
import { go } from '../lib/nav';
import { useData, today, setSettings } from '../lib/store';
import { courseStats, currentLevel, nextLessons, weakTopics, wordStats, levelStats } from '../lib/progress';
import { MODULES } from '../data/course';
import { cx, fmtDate } from '../lib/util';
import { Card } from '../components/ui';
import { SaveProgressBanner } from '../components/Account';
import { PlayerHero, DailyMissions, useRankedMe } from '../components/Player';
import { TROPHIES, RARITY } from '../lib/game';
import { TierEmblem } from '../components/RankBadge';
import { LEVELS } from '../types';
import { t, locale } from '../i18n';

/** Лобі гравця: як головний екран ігрового лаунчера. */
export function Home() {
  const d = useData();
  const me = useRankedMe();
  const cs = courseStats(d);
  const lvl = currentLevel(d);
  const day = d.days[today()] ?? { xp: 0, ex: 0 };
  const goal = d.settings.dailyGoal;
  const ws = wordStats(d);
  const next = nextLessons(d, 3);
  const weak = weakTopics(d).slice(0, 3);
  const isNew = d.history.length === 0 && !d.placement;
  const recent = TROPHIES.filter(tx => d.trophies?.[tx.id]).sort((a, b) => (d.trophies![b.id] > d.trophies![a.id] ? 1 : -1)).slice(0, 4);

  return (
    <div className="space-y-5">
      <PlayerHero />
      <SaveProgressBanner />

      {/* Головні дії */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label={t('home.pochaty_hru')}>
        <PlayCard primary href={next[0] ? `/lesson-${next[0].id}` : '/course'} kicker={isNew ? t('home.pochny_tut') : t('home.kampaniia')} title={next[0] ? next[0].title : t('home.kampaniiu_proideno')}
          sub={next[0] ? t('home.misiia', { level: next[0].level, title: MODULES.find(m => m.id === next[0].module)?.title }) : t('home.chekai_novykh_etapiv')} icon="▶" />
        <PlayCard href="/ranked" kicker={t('home.ranked_arena')} title={me ? `${me.player.elo} ELO` : t('home.reitynhovi_matchi')} sub={me ? t('home.peremoh_svit', { wins: me.player.wins, v1: me.position ? '#' + me.position : '—' }) : t('home.ai_boty_i_pvp')}
          icon={me ? <TierEmblem tier={me.tier} size={40} title={me.position && me.position <= 3 ? me.position : null} /> : '⚔'} />
        <PlayCard href="/practice" kicker={t('home.trenuvannia')} title={t('home.shvydka_hra')} sub={t('home.8_rezhymiv_novi_zavdannia')} icon="⚡" />
        <PlayCard href="/dict" kicker={t('home.kolektsiia_sliv')} title={ws.due.length ? t('home.sliv_na_povtorennia', { count: ws.due.length }) : t('home.u_kolektsii', { saved: ws.saved })} sub={t('home.vyvcheno', { learned: ws.learned })} icon="◆" />
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <DailyMissions />

          {/* Етапи прогресу */}
          <section className="rounded-3xl border border-white/10 bg-[#141414] p-5">
            <div className="mb-4 flex items-end justify-between gap-2">
              <div><p className="text-xs font-bold uppercase tracking-[.25em] text-[#D4AF37]">{t('home.kampaniia')}</p><h2 className="text-2xl font-black">{t('home.etapy_prohresu')}</h2></div>
              <a href="/course" className="text-sm font-bold text-[#F5D77A]">{t('home.karta')}</a>
            </div>
            <ol className="grid grid-cols-7 gap-1.5">
              {LEVELS.map(l => {
                const st = levelStats(d, l);
                const open = st.total > 0;
                const cur = l === lvl;
                return (
                  <li key={l} className="text-center">
                    <div className={cx('mx-auto grid aspect-square w-full max-w-14 place-items-center rounded-xl border font-display text-sm font-black', st.total && st.passed === st.total ? 'border-[#D4AF37] bg-gradient-to-b from-[#F5D77A] to-[#B8962B] text-black' : cur ? 'fx-glow border-[#F5D77A] bg-[#D4AF37]/15 text-[#F5D77A]' : open ? 'border-[#D4AF37]/40 text-[#D4AF37]' : 'border-white/10 text-white/25')}>{open ? l : '🔒'}</div>
                    <div className="mx-auto mt-1.5 h-1 max-w-14 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-[#D4AF37]" style={{ width: `${st.pct}%` }} /></div>
                    <p className="mt-1 text-[10px] font-bold text-white/45">{open ? `${st.passed}/${st.total}` : l}</p>
                  </li>
                );
              })}
            </ol>
            <p className="mt-3 text-sm text-white/55">{t('home.proideno_misii')} <b className="text-white">{cs.passed}/{cs.total}</b>  {t('home.potochnyi_riven')} <b className="text-[#F5D77A]">{lvl}</b>{t('home.etapy_a2_c2_vidkryiutsia')}</p>
          </section>

          {/* Рекомендації */}
          {(weak.length > 0 || next.length > 1) && (
            <section className="rounded-3xl border border-white/10 bg-[#141414] p-5">
              <h2 className="mb-3 text-xl font-black">{t('home.rekomendovano_tobi')}</h2>
              <div className="grid gap-2 sm:grid-cols-2">
                {next.slice(1).map(l => (
                  <a key={l.id} href={`/lesson-${l.id}`} className="rounded-2xl border border-white/10 bg-black/30 p-3 transition hover:border-[#D4AF37]/60">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#D4AF37]">{t('home.misiia_2')} {l.level}</p><p className="font-bold">{l.title}</p><p className="text-xs text-white/55">{l.goal}</p>
                  </a>
                ))}
                {weak.map(w => (
                  <a key={w.id} href={`/topic-${w.id}`} className="rounded-2xl border border-amber-500/40 bg-amber-500/5 p-3 transition hover:border-amber-400">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400">{t('home.slabka_navychka')} {Math.round(w.acc * 100)}%</p><p className="font-bold">{w.topic!.title}</p><p className="text-xs text-white/55">{t('home.povtory_poiasnennia_i_proidy')}</p>
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="space-y-5">
          {/* Щоденна ціль */}
          <section className="rounded-3xl border border-white/10 bg-[#141414] p-5">
            <div className="flex items-center justify-between gap-3">
              <div><p className="text-xs font-bold uppercase tracking-[.25em] text-[#D4AF37]">{t('home.shchodenna_tsil')}</p><p className="font-display text-3xl font-black tabular-nums">{day.xp}<span className="text-lg text-white/45"> / {goal} XP</span></p></div>
              <div className="flex gap-1" role="group" aria-label={t('home.tsil_na_den')}>
                {[20, 30, 50, 80].map(g => <button key={g} onClick={() => setSettings({ dailyGoal: g })} className={cx('min-h-10 min-w-10 rounded-lg text-sm font-bold', g === goal ? 'bg-[#D4AF37] text-black' : 'bg-white/5 text-white/60')}>{g}</button>)}
              </div>
            </div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/10"><div className="fx-bar h-full rounded-full bg-gradient-to-r from-[#8C6D1A] via-[#D4AF37] to-[#F5D77A]" style={{ width: `${Math.min(100, (day.xp / goal) * 100)}%` }} /></div>
            <p className="mt-2 text-sm text-white/60">{day.xp >= goal ? t('home.tsil_vykonano') : t('home.shche_xp_vidpovidei_sohodni', { v0: goal - day.xp, ex: day.ex })}</p>
            <p className="mt-1 text-xs text-white/40">{t('home.2_xp_za_pravylnu')}</p>
          </section>

          {/* Останні трофеї */}
          <section className="rounded-3xl border border-white/10 bg-[#141414] p-5">
            <div className="mb-3 flex items-end justify-between"><h2 className="text-xl font-black">{t('home.trofei')}</h2><a href="/trophies" className="text-sm font-bold text-[#F5D77A]">{Object.keys(d.trophies ?? {}).length}/{TROPHIES.length} →</a></div>
            {recent.length === 0 ? <p className="text-sm text-white/55">{t('home.proidy_pershu_misiiu_shchob')}</p> : (
              <div className="grid grid-cols-4 gap-2">{recent.map(tx => (
                <a key={tx.id} href="/trophies" title={tx.title} className="rounded-2xl border p-2 text-center" style={{ borderColor: RARITY[tx.rarity].color + '66' }}>
                  <span className="mx-auto grid h-10 w-10 place-items-center rounded-xl font-display text-sm font-black text-black" style={{ background: `linear-gradient(135deg,#fff8dc,${RARITY[tx.rarity].color})` }}>{tx.icon}</span>
                  <span className="mt-1 block truncate text-[10px] font-bold text-white/70">{tx.title}</span>
                </a>
              ))}</div>
            )}
          </section>

          <CalendarCard />

          <section className="rounded-3xl border border-white/10 bg-[#141414] p-5">
            <div className="mb-3 flex items-end justify-between"><h2 className="text-xl font-black">{t('home.zhurnal_aktyvnosti')}</h2><a href="/stats" className="text-sm font-bold text-[#F5D77A]">{t('home.statystyka')}</a></div>
            {d.history.length === 0 ? <p className="text-sm text-white/55">{t('home.tut_z_iavliatsia_proideni')}</p>
              : <ul className="space-y-2">{d.history.slice(0, 6).map((h, i) => (
                  <li key={i} className="flex justify-between gap-3 text-sm"><span className="min-w-0 text-white/85">{h.text}</span><span className="shrink-0 text-white/40">{fmtDate(h.at)}</span></li>
                ))}</ul>}
          </section>
        </div>
      </div>
    </div>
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
