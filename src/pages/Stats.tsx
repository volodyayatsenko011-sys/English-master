import { useState, type ReactNode } from 'react';
import { useData, today, isLearned, type UserData } from '../lib/store';
import { courseStats, levelStats, streak, totalXp, totalEx } from '../lib/progress';
import { levelInfo, TROPHIES } from '../lib/game';
import { GRAMMAR, GROUPS } from '../data/grammar';
import { READING, DIALOGUES, WRITING, SITUATIONS } from '../data/skills';
import { WORDS } from '../data/vocab';
import { useRankedMe } from '../components/Player';
import { kindLabel, RANK_KINDS, winRate } from '../lib/ranked';
import { masteredCount } from '../lib/verbs';
import { VERBS } from '../data/verbs';
import { cx } from '../lib/util';
import { t, locale } from '../i18n';

/** Аналітика гравця: усе рахується з реальних даних (UserData і Ranked-профілю). */
export function Stats() {
  const d = useData();
  const me = useRankedMe();
  const xp = totalXp(d);
  const l = levelInfo(xp);
  const days14 = lastDays(14);
  const okSum = Object.values(d.days).reduce((a, x) => a + (x.ok ?? 0), 0);
  const tRight = Object.values(d.topics).reduce((a, tx) => a + tx.right, 0);
  const tAll = Object.values(d.topics).reduce((a, tx) => a + tx.right + tx.wrong, 0);
  const acc = tAll ? Math.round((tRight / tAll) * 100) : null;
  const activeDays = Object.values(d.days).filter(x => x.xp > 0 || x.ex > 0).length;
  const learned = Object.values(d.words).filter(w => isLearned(w.box)).length;
  const cs = courseStats(d);

  const groups = GROUPS.map(g => {
    const ts = GRAMMAR.filter(tx => tx.group === g);
    const r = ts.reduce((a, tx) => a + (d.topics[tx.id]?.right ?? 0), 0);
    const n = ts.reduce((a, tx) => a + (d.topics[tx.id]?.right ?? 0) + (d.topics[tx.id]?.wrong ?? 0), 0);
    return { g, n, pct: n ? Math.round((r / n) * 100) : null };
  }).filter(x => x.n > 0);

  const skills: [string, number, number][] = [
    ['Reading', READING.filter(tx => d.done[tx.id] != null).length, READING.length],
    ['Listening', DIALOGUES.filter(tx => d.done[tx.id] != null).length, DIALOGUES.length],
    ['Speaking', SITUATIONS.filter(tx => d.done[tx.id] != null).length, SITUATIONS.length],
    ['Writing', WRITING.filter(tx => d.done[tx.id] != null).length, WRITING.length],
    [t('stats.hramatyka'), GRAMMAR.filter(tx => (d.done[`g-${tx.id}`] ?? 0) >= 70).length, GRAMMAR.length],
    [t('stats.verbs'), masteredCount(d), VERBS.length],
    [t('stats.ai_sessions'), Math.min(d.ai?.sessions ?? 0, 10), 10],
    [t('stats.slova'), learned, WORDS.length],
  ];

  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs font-bold uppercase tracking-[.3em] text-[#D4AF37]">{t('stats.analityka_hravtsia')}</p>
        <h1 className="font-display text-4xl font-black">{t('stats.statystyka')}</h1>
      </header>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label={t('stats.holovni_pokaznyky')}>
        <Tile k={t('stats.riven')} v={`${l.level}`} s={t('stats.xp_do_nastupnoho', { into: l.into, need: l.need })} />
        <Tile k={t('stats.usoho_xp')} v={`${xp}`} s={t('stats.za_aktyvnykh_dniv', { count: activeDays })} />
        <Tile k={t('stats.tochnist')} v={acc != null ? `${acc}%` : '—'} s={tAll ? t('stats.z_u_temakh', { tRight: tRight, tAll: tAll }) : t('stats.z_iavytsia_pislia_vprav')} />
        <Tile k={t('stats.vidpovidei')} v={`${totalEx(d)}`} s={okSum ? t('stats.pravylnykh_z_oblikom', { okSum: okSum }) : t('stats.u_vsikh_rezhymakh')} />
        <Tile k={t('stats.seriia')} v={`${streak(d)}`} s={t('stats.naidovsha_dn', { v0: bestStreak(d) })} />
        <Tile k={t('stats.misii_kampanii')} v={`${cs.passed}/${cs.total}`} s={t('stats.kursu_a0_a1', { pct: cs.pct })} />
        <Tile k={t('stats.slova')} v={`${learned}`} s={t('stats.u_kolektsii', { length: Object.keys(d.words).length })} />
        <Tile k={t('stats.trofei')} v={`${Object.keys(d.trophies ?? {}).length}/${TROPHIES.length}`} s={t('stats.u_zali_trofeiv')} />
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <BarChart title={t('stats.xp_za_14_dniv')} unit="XP" data={days14.map(k => ({ k, v: d.days[k]?.xp ?? 0 }))} />
        <BarChart title={t('stats.vidpovidi_za_14_dniv')} unit={t('stats.vidp')} data={days14.map(k => ({ k, v: d.days[k]?.ex ?? 0 }))} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title={t('stats.tochnist_za_rozdilamy_hramatyky')}>
          {groups.length === 0 ? <Empty text={t('stats.vykonai_vpravy_z_hramatyky')} /> : (
            <ul className="space-y-3">{groups.sort((a, b) => (a.pct ?? 0) - (b.pct ?? 0)).map(x => <HBar key={x.g} label={x.g} pct={x.pct ?? 0} right={t('stats.vidp_2', { pct: x.pct, n: x.n })} warn={(x.pct ?? 0) < 70} />)}</ul>
          )}
          <p className="mt-3 text-xs text-white/45">{t('stats.nyzhche_70_slabka_navychka')}</p>
        </Panel>
        <Panel title={t('stats.opanuvannia_navychok')}>
          <ul className="space-y-3">{skills.map(([k, v, n]) => <HBar key={k} label={k} pct={n ? Math.round((v / n) * 100) : 0} right={`${v}/${n}`} />)}</ul>
          <div className="mt-4 grid grid-cols-2 gap-2">{(['A0', 'A1'] as const).map(lv => { const s = levelStats(d, lv); return (
            <div key={lv} className="rounded-xl bg-black/30 p-3"><p className="text-xs font-bold text-[#D4AF37]">{t('stats.etap')} {lv}</p><p className="font-display text-2xl font-black">{s.pct}%</p><p className="text-xs text-white/50">{s.passed}/{s.total}  {t('stats.misii')}</p></div>); })}</div>
        </Panel>
      </div>

      <Panel title={t('stats.ranked_analityka')}>
        {!me ? <Empty text={t('stats.uviidy_v_akaunt_i')} /> : (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <EloChart points={[...me.history].reverse().map(h => ({ at: h.at, elo: h.elo_after, delta: h.delta }))} />
            <div>
              <div className="grid grid-cols-3 gap-2">
                <Tile k="ELO" v={`${me.player.elo}`} s={t('stats.pik', { peak_elo: me.player.peak_elo })} />
                <Tile k={t('stats.peremohy')} v={`${winRate(me.player)}%`} s={t('stats.v_p_n', { wins: me.player.wins, losses: me.player.losses, draws: me.player.draws })} />
                <Tile k={t('stats.matchi')} v={`${me.player.games}`} s={`PvP: ${me.player.pvp_games}`} />
              </div>
              <ul className="mt-4 space-y-2.5">{RANK_KINDS.slice(1).filter(([k]) => me.player.stats[k]).map(([k]) => { const s = me.player.stats[k]; const p = Math.round((s.c / s.t) * 100); return <HBar key={k} label={kindLabel(k)} pct={p} right={`${p}% · ${s.c}/${s.t}`} />; })}</ul>
              {Object.keys(me.player.stats).length === 0 && <p className="mt-3 text-sm text-white/50">{t('stats.statystyka_dystsyplin_z_iavytsia')}</p>}
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
}

function lastDays(n: number) {
  return Array.from({ length: n }, (_, i) => { const x = new Date(); x.setDate(x.getDate() - (n - 1 - i)); return today(x); });
}
function bestStreak(d: UserData) {
  const keys = Object.keys(d.days).filter(k => (d.days[k].xp || d.days[k].ex)).sort();
  let best = 0, cur = 0, prev = '';
  for (const k of keys) {
    const p = new Date(k + 'T00:00:00'); p.setDate(p.getDate() - 1);
    cur = prev === today(p) ? cur + 1 : 1; best = Math.max(best, cur); prev = k;
  }
  return best;
}
const short = (k: string) => new Date(k + 'T00:00:00').toLocaleDateString(locale, { day: 'numeric', month: 'numeric' });

function Tile({ k, v, s }: { k: string; v: string; s: string }) {
  return <div className="rounded-2xl border border-white/10 bg-[#141414] p-3.5"><p className="text-[10px] font-black uppercase tracking-[.2em] text-[#D4AF37]">{k}</p><p className="font-display text-2xl font-black tabular-nums">{v}</p><p className="truncate text-[11px] text-white/45">{s}</p></div>;
}
function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section className="rounded-3xl border border-white/10 bg-[#141414] p-5"><h2 className="mb-4 text-xl font-black">{title}</h2>{children}</section>;
}
function Empty({ text }: { text: string }) { return <p className="text-sm text-white/50">{text}</p>; }
function HBar({ label, pct, right, warn }: { label: string; pct: number; right: string; warn?: boolean }) {
  return (
    <li><div className="mb-1 flex justify-between gap-2 text-sm"><span className="min-w-0 truncate">{label}</span><span className={cx('shrink-0 font-bold tabular-nums', warn ? 'text-amber-400' : 'text-[#F5D77A]')}>{right}</span></div>
      <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className={cx('fx-bar h-full rounded-full', warn ? 'bg-amber-500' : 'bg-[#D4AF37]')} style={{ width: `${Math.max(1, pct)}%` }} /></div></li>
  );
}

/** Стовпчикова діаграма одного ряду: золото, заокруглені кінці, підказка при наведенні, таблиця значень. */
function BarChart({ title, unit, data }: { title: string; unit: string; data: { k: string; v: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map(x => x.v));
  const total = data.reduce((a, x) => a + x.v, 0);
  const h = hover != null ? data[hover] : null;
  return (
    <Panel title={title}>
      <div className="mb-2 flex items-baseline justify-between"><p className="font-display text-3xl font-black tabular-nums">{total}<span className="text-sm text-white/45"> {unit}  {t('stats.razom')}</span></p>
        <p className="h-5 text-sm text-white/70" aria-live="polite">{h ? <><b className="text-[#F5D77A]">{h.v} {unit}</b> · {short(h.k)}</> : ''}</p></div>
      <div className="relative flex h-40 items-end gap-1 border-b border-white/15" onMouseLeave={() => setHover(null)}>
        {[0.5, 1].map(f => <div key={f} className="pointer-events-none absolute inset-x-0 border-t border-dashed border-white/[.06]" style={{ bottom: `${f * 100}%` }} />)}
        {data.map((x, i) => (
          <button key={x.k} type="button" aria-label={`${short(x.k)}: ${x.v} ${unit}`} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onClick={() => setHover(i)}
            className="group relative flex h-full flex-1 items-end justify-center focus-visible:outline-none">
            <span className={cx('w-full max-w-6 rounded-t-[4px] transition-colors', x.k === today() ? 'bg-[#F5D77A]' : hover === i ? 'bg-[#F5D77A]' : 'bg-[#D4AF37]/80')} style={{ height: x.v ? `${Math.max(3, (x.v / max) * 100)}%` : '0%' }} />
          </button>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-white/40"><span>{short(data[0].k)}</span><span>{t('stats.sohodni')}</span></div>
      <details className="mt-3 text-sm"><summary className="cursor-pointer text-white/50">{t('stats.tablytsia_znachen')}</summary>
        <table className="mt-2 w-full text-left text-xs"><tbody>{data.map(x => <tr key={x.k} className="border-t border-white/5"><td className="py-1">{short(x.k)}</td><td className="py-1 text-right tabular-nums">{x.v}</td></tr>)}</tbody></table>
      </details>
    </Panel>
  );
}

/** Динаміка ELO: лінія 2px, маркери ≥8px, наведення показує матч. */
function EloChart({ points }: { points: { at: string; elo: number; delta: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  if (points.length < 2) return <Empty text={t('stats.hrafik_elo_z_iavytsia')} />;
  const W = 600, H = 200, P = 28;
  const lo = Math.min(...points.map(p => p.elo)) - 20, hi = Math.max(...points.map(p => p.elo)) + 20;
  const x = (i: number) => P + (i * (W - 2 * P)) / (points.length - 1);
  const y = (v: number) => H - P - ((v - lo) / (hi - lo)) * (H - 2 * P);
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.elo).toFixed(1)}`).join('');
  const h = hover != null ? points[hover] : null;
  return (
    <div>
      <p className="mb-1 h-5 text-sm text-white/70" aria-live="polite">{h ? <><b className="text-[#F5D77A]">{h.elo} ELO</b> ({h.delta > 0 ? '+' : ''}{h.delta}) · {h.at ? new Date(h.at).toLocaleDateString(locale) : ''}</> : t('stats.ostanni_matchi_navedy_na')}</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={t('stats.dynamika_elo_vid_do', { elo: points[0].elo, elo2: points[points.length - 1].elo })} onMouseLeave={() => setHover(null)}>
        {[lo + 20, hi - 20].map(v => <g key={v}><line x1={P} x2={W - P} y1={y(v)} y2={y(v)} stroke="rgba(255,255,255,.08)" strokeDasharray="4 4" /><text x={4} y={y(v) + 4} fontSize="11" fill="rgba(255,255,255,.45)">{v}</text></g>)}
        <path d={path} fill="none" stroke="#D4AF37" strokeWidth="2" strokeLinejoin="round" />
        {points.map((p, i) => (
          <g key={i} onMouseEnter={() => setHover(i)} onClick={() => setHover(i)}>
            <circle cx={x(i)} cy={y(p.elo)} r="14" fill="transparent" />
            <circle cx={x(i)} cy={y(p.elo)} r={hover === i ? 6 : 4} fill={p.delta >= 0 ? '#F5D77A' : '#141414'} stroke="#D4AF37" strokeWidth="2" />
          </g>
        ))}
      </svg>
    </div>
  );
}
