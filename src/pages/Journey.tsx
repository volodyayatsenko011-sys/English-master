import { useState, type CSSProperties } from 'react';
import { useData } from '../lib/store';
import { go } from '../lib/nav';
import { cx } from '../lib/util';
import { WORLDS, isDone, isOpen, starsOf, nextNode, unitMastery, nodeResult, type JNode, type JUnit } from '../game/journey';
import { nodeTitle, GoldBtn } from './Play';
import { t } from '../i18n';
import type { UserData } from '../lib/store';

const COL = 300;               // ширина колонки шляху
const STEP = 108;              // відстань між вузлами по вертикалі
const SWAY = [0, 62, 92, 62, 0, -62, -92, -62]; // хвиляста траєкторія

const HEX = 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)';
const ICON: Record<JNode['kind'], string> = { lesson: '', review: '↻', boss: '👑' };

/** Карта світів: розділи як ділянки шляху з уроками, повторенням і босом. */
export function Journey() {
  const d = useData();
  const [sheet, setSheet] = useState<JNode | null>(null);
  const cur = nextNode(d);
  return (
    <div className="pb-10">
      <header className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[.3em] text-[#D4AF37]">{t('gm.map_kicker')}</p>
        <h1 className="font-display text-4xl font-black">{t('gm.map_title')}</h1>
        <p className="mt-1 max-w-xl text-white/60">{t('gm.map_intro')}</p>
      </header>
      {WORLDS.map(w => (
        <section key={w.id} className="mb-10" aria-label={t('gm.world_n', { n: w.n })}>
          <div className={cx('clip-hud hud-grid relative mb-6 overflow-hidden border p-5', w.units.length ? 'border-[#D4AF37]/50 bg-gradient-to-br from-[#241a05] to-[#080808]' : 'border-white/10 bg-[#101010]')}>
            <p className="text-[11px] font-black uppercase tracking-[.3em] text-[#D4AF37]">{t('gm.world_n', { n: w.n })} · {w.level}</p>
            <h2 className="font-display text-2xl font-black">{t(`gm.world_${w.level}`)}</h2>
            {!w.units.length && <p className="mt-1 text-sm text-white/55">🔒 {t('gm.world_planned')}</p>}
          </div>
          {w.units.map(u => <Unit key={u.module.id} u={u} d={d} cur={cur} onPick={setSheet} />)}
          {!w.units.length && (
            <ol className="grid gap-2 opacity-60 sm:grid-cols-2">{w.planned.map((p, i) => (
              <li key={p} className="flex items-center gap-3 rounded-2xl border border-dashed border-white/10 p-3 text-sm"><span className="grid h-8 w-8 place-items-center rounded-lg bg-white/5">{i + 1}</span>{p}</li>
            ))}</ol>
          )}
        </section>
      ))}
      {sheet && <NodeSheet n={sheet} d={d} onClose={() => setSheet(null)} />}
    </div>
  );
}

function Unit({ u, d, cur, onPick }: { u: JUnit; d: UserData; cur?: JNode; onPick: (n: JNode) => void }) {
  const m = unitMastery(d, u);
  const pts = u.nodes.map((n, i) => ({ x: COL / 2 + SWAY[i % SWAY.length], y: 50 + i * STEP }));
  const doneIdx = u.nodes.reduce((a, n, i) => (isDone(d, n) ? i : a), -1);
  const path = (to: number) => pts.slice(0, to + 1).map((p, i) => (i ? ` S ${p.x} ${p.y - STEP / 2} ${p.x} ${p.y}` : `M ${p.x} ${p.y}`)).join('');
  const H = 50 + (u.nodes.length - 1) * STEP + 70;
  return (
    <div className="mb-8">
      <div className="sticky top-14 z-10 mb-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#0d0d0d]/95 p-3 backdrop-blur lg:top-2">
        <span className="grid h-11 w-11 shrink-0 place-items-center font-display font-black text-black" style={{ clipPath: HEX, background: m.done === u.nodes.length ? 'linear-gradient(#F5D77A,#B8962B)' : '#D4AF37' }}>{u.n}</span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-black uppercase tracking-[.25em] text-[#D4AF37]">{t('gm.unit_n', { n: u.n })} · {m.done}/{u.nodes.length}</p>
          <p className="truncate font-bold">{u.module.title}</p>
        </div>
        <span className="shrink-0 text-sm font-black text-[#F5D77A]" title={t('gm.mastery')}>★ {m.got}/{m.max}</span>
      </div>
      <div className="relative mx-auto" style={{ width: COL, height: H }}>
        <svg className="absolute inset-0" width={COL} height={H} aria-hidden>
          <path d={path(u.nodes.length - 1)} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="10" strokeLinecap="round" strokeDasharray="2 18" />
          {doneIdx > 0 && <path className="fx-path" d={path(doneIdx)} fill="none" stroke="#D4AF37" strokeWidth="10" strokeLinecap="round" />}
        </svg>
        {u.nodes.map((n, i) => <Node key={n.id} n={n} d={d} isCur={cur?.id === n.id} style={{ left: pts[i].x - 38, top: pts[i].y - 38 }} onPick={onPick} />)}
      </div>
    </div>
  );
}

function Node({ n, d, isCur, style, onPick }: { n: JNode; d: UserData; isCur: boolean; style: CSSProperties; onPick: (n: JNode) => void }) {
  const done = isDone(d, n), open = isOpen(d, n), stars = starsOf(d, n);
  const big = n.kind === 'boss';
  return (
    <div className="absolute flex w-[76px] flex-col items-center" style={style}>
      {isCur && <span className="fx-bob absolute -bottom-8 z-10 whitespace-nowrap rounded-lg border border-[#F5D77A] bg-[#141414] px-2 py-1 text-[11px] font-black uppercase tracking-wider text-[#F5D77A]">{t('gm.start')}</span>}
      <button onClick={() => onPick(n)} aria-label={`${nodeTitle(n)} — ${done ? t('gm.st_done') : open ? t('gm.st_open') : t('gm.st_locked')}`}
        className={cx('grid place-items-center font-display text-2xl font-black transition active:scale-95', big ? 'h-[84px] w-[84px]' : 'h-[76px] w-[76px]', isCur && 'fx-glow')}
        style={{ clipPath: HEX, background: done ? 'linear-gradient(180deg,#F5D77A,#B8962B)' : open ? 'linear-gradient(180deg,#3a2e0c,#1a1406)' : '#1c1c1c', color: done ? '#000' : open ? '#F5D77A' : 'rgba(255,255,255,.25)', boxShadow: 'none' }}>
        {!open ? '🔒' : ICON[n.kind] || n.index + 1}
      </button>
      {(done || stars > 0) && <span className="mt-0.5 text-xs leading-none tracking-tight">{[1, 2, 3].map(k => <span key={k} className={k <= stars ? 'text-[#F5D77A]' : 'text-white/15'}>★</span>)}</span>}
    </div>
  );
}

function NodeSheet({ n, d, onClose }: { n: JNode; d: UserData; onClose: () => void }) {
  const open = isOpen(d, n), r = nodeResult(d, n.id), stars = starsOf(d, n);
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 sm:items-center" onClick={onClose} role="dialog" aria-modal="true" aria-label={nodeTitle(n)}>
      <div className="fx-toast w-full max-w-md rounded-t-3xl border border-[#D4AF37]/40 bg-[#111] p-5 pb-[max(20px,env(safe-area-inset-bottom))] sm:rounded-3xl" onClick={e => e.stopPropagation()}>
        <p className="text-[11px] font-black uppercase tracking-[.25em] text-[#D4AF37]">{t(`gm.kind_${n.kind}`)}</p>
        <h2 className="font-display text-2xl font-black">{nodeTitle(n)}</h2>
        <p className="mt-1 text-sm text-white/60">{n.kind === 'lesson' ? n.lesson!.goal : t(`gm.kind_${n.kind}_desc`)}</p>
        {(r || stars > 0) && <p className="mt-2 text-sm"><span className="text-[#F5D77A]">{'★'.repeat(stars)}{'☆'.repeat(3 - stars)}</span>{r && <span className="text-white/55"> · {t('gm.best', { pct: r.best })}</span>}</p>}
        {!open && <p className="mt-3 rounded-xl bg-white/5 p-3 text-sm text-white/70">🔒 {t('gm.locked_text')}</p>}
        <div className="mt-4 flex flex-col gap-2">
          {open && <GoldBtn wide onClick={() => go(`play-${n.id.replace(':', '-')}`)}>{isDone(d, n) ? t('gm.replay') : t('gm.start')}</GoldBtn>}
          {n.kind === 'lesson' && <a href={`/lesson-${n.lesson!.id}`} className="grid min-h-12 place-items-center rounded-2xl border border-white/15 font-bold">{t('gm.theory')}</a>}
          <button onClick={onClose} className="min-h-11 text-sm font-bold text-white/50">{t('gm.close')}</button>
        </div>
      </div>
    </div>
  );
}

/** Короткий відрізок шляху для лобі: наступні вузли. */
export function JourneyPreview() {
  const d = useData();
  const cur = nextNode(d);
  const all = WORLDS.flatMap(w => w.units.flatMap(u => u.nodes));
  const at = cur ? all.indexOf(cur) : all.length - 1;
  const slice = all.slice(Math.max(0, at - 1), at + 4);
  return (
    <div className="flex items-center justify-between gap-1 overflow-hidden" aria-label={t('gm.path_next')}>
      {slice.map((n, i) => {
        const done = isDone(d, n), open = isOpen(d, n), isCur = cur?.id === n.id;
        return (
          <div key={n.id} className="flex flex-1 items-center">
            <button onClick={() => open && go(`play-${n.id.replace(':', '-')}`)} disabled={!open} aria-label={nodeTitle(n)}
              className={cx('grid h-12 w-12 shrink-0 place-items-center font-display font-black', isCur && 'fx-glow')}
              style={{ clipPath: HEX, background: done ? 'linear-gradient(#F5D77A,#B8962B)' : open ? '#3a2e0c' : '#1c1c1c', color: done ? '#000' : open ? '#F5D77A' : 'rgba(255,255,255,.3)' }}>
              {!open ? '🔒' : ICON[n.kind] || n.index + 1}
            </button>
            {i < slice.length - 1 && <span className={cx('mx-1 h-1 flex-1 rounded-full', done ? 'bg-[#D4AF37]' : 'bg-white/10')} />}
          </div>
        );
      })}
    </div>
  );
}
