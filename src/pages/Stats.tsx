import { useState, type ReactNode } from 'react';
import { useData, today, isLearned, type UserData } from '../lib/store';
import { courseStats, levelStats, streak, totalXp, totalEx } from '../lib/progress';
import { levelInfo, TROPHIES } from '../lib/game';
import { GRAMMAR, GROUPS } from '../data/grammar';
import { READING, DIALOGUES, WRITING, SITUATIONS } from '../data/skills';
import { WORDS } from '../data/vocab';
import { useRankedMe } from '../components/Player';
import { kindLabel, RANK_KINDS, winRate } from '../lib/ranked';
import { cx } from '../lib/util';

/** Аналітика гравця: усе рахується з реальних даних (UserData і Ranked-профілю). */
export function Stats() {
  const d = useData();
  const me = useRankedMe();
  const xp = totalXp(d);
  const l = levelInfo(xp);
  const days14 = lastDays(14);
  const okSum = Object.values(d.days).reduce((a, x) => a + (x.ok ?? 0), 0);
  const tRight = Object.values(d.topics).reduce((a, t) => a + t.right, 0);
  const tAll = Object.values(d.topics).reduce((a, t) => a + t.right + t.wrong, 0);
  const acc = tAll ? Math.round((tRight / tAll) * 100) : null;
  const activeDays = Object.values(d.days).filter(x => x.xp > 0 || x.ex > 0).length;
  const learned = Object.values(d.words).filter(w => isLearned(w.box)).length;
  const cs = courseStats(d);

  const groups = GROUPS.map(g => {
    const ts = GRAMMAR.filter(t => t.group === g);
    const r = ts.reduce((a, t) => a + (d.topics[t.id]?.right ?? 0), 0);
    const n = ts.reduce((a, t) => a + (d.topics[t.id]?.right ?? 0) + (d.topics[t.id]?.wrong ?? 0), 0);
    return { g, n, pct: n ? Math.round((r / n) * 100) : null };
  }).filter(x => x.n > 0);

  const skills: [string, number, number][] = [
    ['Reading', READING.filter(t => d.done[t.id] != null).length, READING.length],
    ['Listening', DIALOGUES.filter(t => d.done[t.id] != null).length, DIALOGUES.length],
    ['Speaking', SITUATIONS.filter(t => d.done[t.id] != null).length, SITUATIONS.length],
    ['Writing', WRITING.filter(t => d.done[t.id] != null).length, WRITING.length],
    ['Граматика', GRAMMAR.filter(t => (d.done[`g-${t.id}`] ?? 0) >= 70).length, GRAMMAR.length],
    ['Слова', learned, WORDS.length],
  ];

  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs font-bold uppercase tracking-[.3em] text-[#D4AF37]">Аналітика гравця</p>
        <h1 className="font-display text-4xl font-black">Статистика</h1>
      </header>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label="Головні показники">
        <Tile k="Рівень" v={`${l.level}`} s={`${l.into}/${l.need} XP до наступного`} />
        <Tile k="Усього XP" v={`${xp}`} s={`за ${activeDays} активних днів`} />
        <Tile k="Точність" v={acc != null ? `${acc}%` : '—'} s={tAll ? `${tRight} з ${tAll} у темах` : 'з\'явиться після вправ'} />
        <Tile k="Відповідей" v={`${totalEx(d)}`} s={okSum ? `${okSum} правильних з обліком` : 'у всіх режимах'} />
        <Tile k="Серія" v={`${streak(d)}`} s={`найдовша: ${bestStreak(d)} дн.`} />
        <Tile k="Місії кампанії" v={`${cs.passed}/${cs.total}`} s={`${cs.pct}% курсу A0–A1`} />
        <Tile k="Слова" v={`${learned}`} s={`у колекції: ${Object.keys(d.words).length}`} />
        <Tile k="Трофеї" v={`${Object.keys(d.trophies ?? {}).length}/${TROPHIES.length}`} s="у залі трофеїв" />
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <BarChart title="XP за 14 днів" unit="XP" data={days14.map(k => ({ k, v: d.days[k]?.xp ?? 0 }))} />
        <BarChart title="Відповіді за 14 днів" unit="відп." data={days14.map(k => ({ k, v: d.days[k]?.ex ?? 0 }))} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Точність за розділами граматики">
          {groups.length === 0 ? <Empty text="Виконай вправи з граматики — тут з'явиться точність за кожним розділом." /> : (
            <ul className="space-y-3">{groups.sort((a, b) => (a.pct ?? 0) - (b.pct ?? 0)).map(x => <HBar key={x.g} label={x.g} pct={x.pct ?? 0} right={`${x.pct}% · ${x.n} відп.`} warn={(x.pct ?? 0) < 70} />)}</ul>
          )}
          <p className="mt-3 text-xs text-white/45">Нижче 70% — слабка навичка (позначено бурштиновим).</p>
        </Panel>
        <Panel title="Опанування навичок">
          <ul className="space-y-3">{skills.map(([k, v, n]) => <HBar key={k} label={k} pct={n ? Math.round((v / n) * 100) : 0} right={`${v}/${n}`} />)}</ul>
          <div className="mt-4 grid grid-cols-2 gap-2">{(['A0', 'A1'] as const).map(lv => { const s = levelStats(d, lv); return (
            <div key={lv} className="rounded-xl bg-black/30 p-3"><p className="text-xs font-bold text-[#D4AF37]">Етап {lv}</p><p className="font-display text-2xl font-black">{s.pct}%</p><p className="text-xs text-white/50">{s.passed}/{s.total} місій</p></div>); })}</div>
        </Panel>
      </div>

      <Panel title="Ranked-аналітика">
        {!me ? <Empty text="Увійди в акаунт і зіграй рейтинговий матч — тут з'являться ELO, перемоги і дисципліни." /> : (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <EloChart points={[...me.history].reverse().map(h => ({ at: h.at, elo: h.elo_after, delta: h.delta }))} />
            <div>
              <div className="grid grid-cols-3 gap-2">
                <Tile k="ELO" v={`${me.player.elo}`} s={`пік ${me.player.peak_elo}`} />
                <Tile k="Перемоги" v={`${winRate(me.player)}%`} s={`${me.player.wins}В ${me.player.losses}П ${me.player.draws}Н`} />
                <Tile k="Матчі" v={`${me.player.games}`} s={`PvP: ${me.player.pvp_games}`} />
              </div>
              <ul className="mt-4 space-y-2.5">{RANK_KINDS.slice(1).filter(([k]) => me.player.stats[k]).map(([k]) => { const s = me.player.stats[k]; const p = Math.round((s.c / s.t) * 100); return <HBar key={k} label={kindLabel(k)} pct={p} right={`${p}% · ${s.c}/${s.t}`} />; })}</ul>
              {Object.keys(me.player.stats).length === 0 && <p className="mt-3 text-sm text-white/50">Статистика дисциплін з'явиться після першого матчу.</p>}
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
const short = (k: string) => new Date(k + 'T00:00:00').toLocaleDateString('uk-UA', { day: 'numeric', month: 'numeric' });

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
      <div className="mb-2 flex items-baseline justify-between"><p className="font-display text-3xl font-black tabular-nums">{total}<span className="text-sm text-white/45"> {unit} разом</span></p>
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
      <div className="mt-1 flex justify-between text-[10px] text-white/40"><span>{short(data[0].k)}</span><span>сьогодні</span></div>
      <details className="mt-3 text-sm"><summary className="cursor-pointer text-white/50">Таблиця значень</summary>
        <table className="mt-2 w-full text-left text-xs"><tbody>{data.map(x => <tr key={x.k} className="border-t border-white/5"><td className="py-1">{short(x.k)}</td><td className="py-1 text-right tabular-nums">{x.v}</td></tr>)}</tbody></table>
      </details>
    </Panel>
  );
}

/** Динаміка ELO: лінія 2px, маркери ≥8px, наведення показує матч. */
function EloChart({ points }: { points: { at: string; elo: number; delta: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  if (points.length < 2) return <Empty text="Графік ELO з'явиться після двох рейтингових матчів." />;
  const W = 600, H = 200, P = 28;
  const lo = Math.min(...points.map(p => p.elo)) - 20, hi = Math.max(...points.map(p => p.elo)) + 20;
  const x = (i: number) => P + (i * (W - 2 * P)) / (points.length - 1);
  const y = (v: number) => H - P - ((v - lo) / (hi - lo)) * (H - 2 * P);
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.elo).toFixed(1)}`).join('');
  const h = hover != null ? points[hover] : null;
  return (
    <div>
      <p className="mb-1 h-5 text-sm text-white/70" aria-live="polite">{h ? <><b className="text-[#F5D77A]">{h.elo} ELO</b> ({h.delta > 0 ? '+' : ''}{h.delta}) · {h.at ? new Date(h.at).toLocaleDateString('uk-UA') : ''}</> : 'Останні матчі: наведи на точку'}</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Динаміка ELO: від ${points[0].elo} до ${points[points.length - 1].elo}`} onMouseLeave={() => setHover(null)}>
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
