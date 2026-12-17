import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useData, recordAnswer, setSettings, store } from '../lib/store';
import { go } from '../lib/nav';
import { speak, shuffle, cx } from '../lib/util';
import { buildRun, check, answerText, type GEx } from '../game/engine';
import { nodeById, isOpen, nextNode, unitOf, worldOfUnit, type JNode } from '../game/journey';
import { hearts, loseHeart, finishRun, MAX_HEARTS } from '../game/state';
import { fx } from '../game/fx';
import { t } from '../i18n';

const uid = () => (crypto as Crypto & { randomUUID?: () => string }).randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
export const nodeTitle = (n: JNode) => n.kind === 'lesson' ? n.lesson!.title : t(n.kind === 'boss' ? 'gm.boss_of' : 'gm.review_of', { title: unitOf(n.unit)!.module.title });

/** Повноекранний урок-гра: прогрес, енергія, перевірка, пояснення, результат. */
export function Play({ id }: { id: string }) {
  const d = useData();
  const node = nodeById(id.replace('-', ':'));
  if (!node) return <Shell><Center title={t('gm.not_found')} action={<GoldBtn onClick={() => go('course')}>{t('gm.to_map')}</GoldBtn>} /></Shell>;
  if (!isOpen(d, node)) return <Shell><Center icon="🔒" title={t('gm.locked')} text={t('gm.locked_text')} action={<GoldBtn onClick={() => go('course')}>{t('gm.to_map')}</GoldBtn>} /></Shell>;
  return <Retryable node={node} />;
}

function Retryable({ node }: { node: JNode }) {
  const [attempt, setAttempt] = useState(0);
  return <Run key={`${node.id}:${attempt}`} node={node} onRetry={() => setAttempt(a => a + 1)} />;
}

type Phase = 'answer' | 'feedback' | 'out' | 'result';

function Run({ node, onRetry }: { node: JNode; onRetry: () => void }) {
  const d = useData();
  const costly = node.kind !== 'review'; // повторення не витрачає енергію
  const items = useMemo(() => buildRun(node, store.get()), [node]);
  const [runId] = useState(uid);
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<Phase>(costly && hearts(d).n <= 0 ? 'out' : 'answer');
  const [given, setGiven] = useState<string | number | null>(null);
  const [ok, setOk] = useState(false);
  const [log, setLog] = useState<{ e: GEx; ok: boolean; given: string }[]>([]);
  const [result, setResult] = useState<ReturnType<typeof finishRun> | null>(null);
  const finished = useRef(false);
  const e = items[i];
  // лише для автотестів (змінна VITE_E2E задається тільки в тестовій збірці)
  if ((import.meta as unknown as { env?: Record<string, string> }).env?.VITE_E2E) (window as unknown as { __run: unknown }).__run = { items, i, phase };
  const h = hearts(d).n;
  const title = nodeTitle(node);

  const finish = (outOfHearts: boolean, l = log) => {
    if (finished.current) return; // захист від подвійного натискання
    finished.current = true;
    const correct = l.filter(x => x.ok).length;
    const r = finishRun(runId, node, title, { correct, total: items.length, mistakes: l.length - correct, outOfHearts });
    setResult(r);
    if (r.passed) fx.win();
    setPhase(outOfHearts ? 'out' : 'result');
  };

  const submit = () => {
    if (given === null || phase !== 'answer') return;
    const good = check(e, given);
    recordAnswer(e.topic, good); // +2 XP за правильну, статистика теми
    setOk(good);
    const shown = typeof given === 'number' && 'o' in e ? e.o[given] : typeof given === 'number' && e.kind === 'spot' ? e.words[given] : String(given);
    setLog(l => [...l, { e, ok: good, given: e.kind === 'match' ? (good ? '✓' : '✗') : shown }]);
    if (good) fx.ok(); else { fx.bad(); if (costly) loseHeart(); }
    setPhase('feedback');
  };
  const next = () => {
    if (costly && !ok && hearts(store.get()).n <= 0) { finish(true); return; }
    if (i + 1 >= items.length) { finish(false); return; }
    setI(i + 1); setGiven(null); setPhase('answer');
  };

  if (!items.length) return <Shell><Center title={t('gm.no_items')} action={<GoldBtn onClick={() => go('course')}>{t('gm.to_map')}</GoldBtn>} /></Shell>;

  if (phase === 'out' && !result) return (
    <Shell><Center icon="⚡" title={t('gm.out_title')} text={t('gm.out_text', { min: Math.ceil(hearts(d).nextIn / 60000) })}
      action={<div className="flex flex-col gap-2"><GoldBtn onClick={() => { const u = unitOf(node.unit)!; go(`play-review-${u.module.id}`); }}>{t('gm.out_review')}</GoldBtn><button onClick={() => go('course')} className="min-h-11 font-bold text-white/60">{t('gm.to_map')}</button></div>} /></Shell>
  );
  if ((phase === 'result' || phase === 'out') && result) return <Result node={node} title={title} log={log} total={items.length} r={result} out={phase === 'out'} onRetry={onRetry} />;

  const progress = (i + (phase === 'feedback' ? 1 : 0)) / items.length;
  return (
    <Shell>
      <header className="flex items-center gap-3 px-4 pt-[max(12px,env(safe-area-inset-top))] pb-3">
        <button onClick={() => go('course')} aria-label={t('gm.quit')} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-2xl text-white/60 hover:bg-white/5">×</button>
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={i + (phase === 'feedback' ? 1 : 0)}>
          <div className="fx-bar h-full rounded-full bg-gradient-to-r from-[#8C6D1A] via-[#D4AF37] to-[#F5D77A] transition-[width] duration-500" style={{ width: `${Math.max(4, progress * 100)}%` }} />
        </div>
        {costly && <span className="flex shrink-0 items-center gap-1 font-black text-[#F5D77A]" aria-label={t('gm.energy_n', { n: h })}>⚡{h}</span>}
        <button onClick={() => setSettings({ sound: d.settings.sound === false })} aria-label={t('gm.sound')} aria-pressed={d.settings.sound !== false} className="grid h-11 w-9 place-items-center text-lg text-white/50">{d.settings.sound === false ? '🔇' : '🔊'}</button>
      </header>
      <main className="mx-auto w-full max-w-2xl flex-1 overflow-y-auto px-4 pb-48">
        <p className="mb-1 text-[11px] font-black uppercase tracking-[.25em] text-[#D4AF37]">{node.kind === 'boss' ? '👑 ' : ''}{title}</p>
        <h1 className="mb-5 font-display text-2xl font-black leading-tight">{t(`gm.k_${e.kind}`)}</h1>
        <div key={i} className="fx-toast">
          <Exercise e={e} value={given} onChange={setGiven} locked={phase !== 'answer'} />
        </div>
      </main>
      <footer className={cx('fixed inset-x-0 bottom-0 border-t px-4 pt-4 pb-[max(16px,env(safe-area-inset-bottom))] transition-colors', phase === 'feedback' ? (ok ? 'border-[#D4AF37]/50 bg-[#1d1706]' : 'border-red-500/40 bg-[#220c0c]') : 'border-white/10 bg-[#0b0b0b]')}>
        <div className="mx-auto max-w-2xl">
          {phase === 'feedback' && (
            <div className="mb-3" role="status" aria-live="assertive">
              <p className={cx('font-display text-xl font-black', ok ? 'text-[#F5D77A]' : 'text-red-300')}>{ok ? t('gm.correct') : t('gm.wrong')}</p>
              {!ok && <p className="mt-1 text-sm"><span className="text-white/55">{t('gm.right_answer')}</span> <b className="text-white">{answerText(e)}</b></p>}
              {e.why && <p className="mt-1 max-h-28 overflow-y-auto text-sm text-white/70">{e.why}</p>}
            </div>
          )}
          {phase === 'answer'
            ? <GoldBtn wide disabled={given === null || given === ''} onClick={submit}>{t('gm.check')}</GoldBtn>
            : <GoldBtn wide onClick={next} tone={ok ? 'gold' : 'red'}>{t('gm.continue')}</GoldBtn>}
        </div>
      </footer>
    </Shell>
  );
}

// ---------------- Види завдань ----------------
function Exercise({ e, value, onChange, locked }: { e: GEx; value: string | number | null; onChange: (v: string | number | null) => void; locked: boolean }) {
  switch (e.kind) {
    case 'choice': case 'verb': case 'listen': case 'dialogue': case 'reading':
      return (
        <div>
          {e.kind === 'reading' && <p lang="en" className="mb-4 rounded-2xl border border-white/10 bg-black/40 p-4 leading-relaxed">{e.text}</p>}
          {e.kind === 'dialogue' && e.lines && (
            <div className="mb-4 space-y-2">{e.lines.map((l, k) => <p key={k} lang="en" className="w-fit max-w-[90%] rounded-2xl border border-white/10 bg-black/40 px-4 py-2"><b className="text-[#D4AF37]">{l.s}:</b> {l.en}</p>)}
              <p className="ml-auto w-fit rounded-2xl border border-dashed border-[#D4AF37]/50 px-4 py-2 text-[#F5D77A]">…?</p></div>
          )}
          {e.kind === 'listen' && e.say && (
            <button onClick={() => speak(e.say!, { rate: 0.85 })} className="mb-5 flex min-h-20 w-full items-center justify-center gap-3 rounded-2xl border border-[#D4AF37]/60 bg-[#D4AF37]/10 text-lg font-black text-[#F5D77A]" aria-label={t('gm.play_audio')}>
              <span className="text-3xl">🔊</span>{t('gm.play_audio')}
            </button>
          )}
          {e.kind !== 'listen' && <p lang={e.kind === 'choice' ? undefined : 'en'} className="mb-4 text-lg font-semibold">{e.q}</p>}
          {'tr' in e && e.tr && <p className="-mt-2 mb-4 text-sm text-white/50">{e.tr}</p>}
          <div className="grid gap-2">
            {e.o.map((o, k) => (
              <button key={k} disabled={locked} onClick={() => { fx.tap(); onChange(k); }} aria-pressed={value === k}
                className={cx('min-h-14 rounded-2xl border-2 px-4 py-3 text-left font-semibold transition active:scale-[.98]', value === k ? 'border-[#F5D77A] bg-[#D4AF37]/15' : 'border-white/10 bg-[#141414] hover:border-[#D4AF37]/50')}>
                <span className="mr-2 inline-grid h-6 w-6 place-items-center rounded-md border border-white/20 text-xs text-white/50">{k + 1}</span>{o}
              </button>
            ))}
          </div>
        </div>
      );
    case 'en2native': case 'build': case 'order':
      return <Tiles e={e} onChange={onChange} locked={locked} />;
    case 'native2en': case 'gap':
      return (
        <div>
          <p className="mb-4 text-lg font-semibold" lang={e.kind === 'gap' ? 'en' : undefined}>{e.q}</p>
          <input autoFocus value={String(value ?? '')} onChange={x => onChange(x.target.value)} disabled={locked} lang="en" autoCapitalize="off" autoCorrect="off" spellCheck={false}
            placeholder={t(e.kind === 'gap' ? 'gm.type_word' : 'gm.type_sentence')} aria-label={t(e.kind === 'gap' ? 'gm.type_word' : 'gm.type_sentence')}
            className="min-h-14 w-full rounded-2xl border-2 border-white/10 bg-[#0d0d0d] px-4 text-lg outline-none focus:border-[#D4AF37]" />
        </div>
      );
    case 'match': return <Match e={e} onChange={onChange} locked={locked} />;
    case 'spot':
      return (
        <div>
          <p className="mb-4 text-white/60">{t('gm.spot_hint')}</p>
          <div className="flex flex-wrap gap-2" lang="en">
            {e.words.map((w, k) => (
              <button key={k} disabled={locked} onClick={() => { fx.tap(); onChange(k); }} aria-pressed={value === k}
                className={cx('min-h-12 rounded-xl border-2 px-3 text-lg font-semibold', value === k ? 'border-red-400 bg-red-500/15 text-red-200' : 'border-white/10 bg-[#141414]')}>{w}</button>
            ))}
          </div>
        </div>
      );
  }
}

/** Плитки слів: торкнись, щоб додати до відповіді; торкнись у відповіді, щоб повернути. */
function Tiles({ e, onChange, locked }: { e: Extract<GEx, { tiles: string[] }>; onChange: (v: string | null) => void; locked: boolean }) {
  const [used, setUsed] = useState<number[]>([]);
  useEffect(() => { onChange(used.length ? used.map(k => e.tiles[k]).join(' ') : null); }, [used]); // eslint-disable-line react-hooks/exhaustive-deps
  const prompt = e.kind === 'order' ? e.tr : e.src;
  return (
    <div>
      {prompt && <p className="mb-4 rounded-2xl border border-white/10 bg-black/40 p-4 text-lg font-semibold" lang={e.kind === 'en2native' ? 'en' : undefined}>{prompt}</p>}
      <div className="mb-5 flex min-h-[4.5rem] flex-wrap content-start gap-2 border-b-2 border-dashed border-white/15 pb-3" aria-label={t('gm.your_answer')}>
        {used.map((k, pos) => (
          <button key={k} disabled={locked} onClick={() => { fx.tap(); setUsed(u => u.filter((_, p) => p !== pos)); }}
            className="min-h-12 rounded-xl border-2 border-[#D4AF37]/60 bg-[#D4AF37]/15 px-3 font-semibold">{e.tiles[k]}</button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {e.tiles.map((w, k) => (
          <button key={k} disabled={locked || used.includes(k)} onClick={() => { fx.tap(); setUsed(u => [...u, k]); }}
            className={cx('min-h-12 rounded-xl border-2 px-3 font-semibold transition', used.includes(k) ? 'border-white/5 bg-white/5 text-transparent' : 'border-white/15 bg-[#141414] active:scale-95')}>{w}</button>
        ))}
      </div>
    </div>
  );
}

/** Зістав пари: слово ↔ значення. Помилкове зіставлення рахується, і завдання зараховується лише без помилок. */
function Match({ e, onChange, locked }: { e: Extract<GEx, { kind: 'match' }>; onChange: (v: number | null) => void; locked: boolean }) {
  const right = useMemo(() => shuffle(e.pairs.map((_, k) => k)), [e]);
  const [sel, setSel] = useState<number | null>(null);
  const [done, setDone] = useState<number[]>([]);
  const [bad, setBad] = useState<number | null>(null);
  const misses = useRef(0);
  const tryPair = (r: number) => {
    if (sel === null || locked) return;
    if (r === sel) { fx.tap(); const nd = [...done, r]; setDone(nd); setSel(null); if (nd.length === e.pairs.length) onChange(!misses.current ? 1 : 0); }
    else { misses.current = (misses.current ?? 0) + 1; setBad(r); setTimeout(() => setBad(null), 450); }
  };
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-2">{e.pairs.map((p, k) => (
        <button key={k} disabled={locked || done.includes(k)} onClick={() => { fx.tap(); setSel(k); }} lang="en" aria-pressed={sel === k}
          className={cx('min-h-14 w-full rounded-2xl border-2 px-3 font-semibold', done.includes(k) ? 'border-[#D4AF37]/30 text-white/30' : sel === k ? 'border-[#F5D77A] bg-[#D4AF37]/15' : 'border-white/10 bg-[#141414]')}>{p[0]}</button>
      ))}</div>
      <div className="space-y-2">{right.map(k => (
        <button key={k} disabled={locked || done.includes(k)} onClick={() => tryPair(k)}
          className={cx('min-h-14 w-full rounded-2xl border-2 px-3 text-sm font-semibold', done.includes(k) ? 'border-[#D4AF37]/30 text-white/30' : bad === k ? 'border-red-400 bg-red-500/15' : 'border-white/10 bg-[#141414]')}>{e.pairs[k][1]}</button>
      ))}</div>
      {(misses.current ?? 0) > 0 && <p className="col-span-2 text-sm text-amber-300">{t('gm.match_misses', { n: misses.current ?? 0 })}</p>}
    </div>
  );
}

// ---------------- Результат ----------------
function Result({ node, title, log, total, r, out, onRetry }: { node: JNode; title: string; log: { e: GEx; ok: boolean; given: string }[]; total: number; r: ReturnType<typeof finishRun>; out: boolean; onRetry: () => void }) {
  const d = useData();
  const correct = log.filter(x => x.ok).length;
  const xp = correct * 2 + r.bonus;
  const nx = nextNode(d);
  const wrong = log.filter(x => !x.ok);
  return (
    <Shell>
      <main className="mx-auto w-full max-w-2xl flex-1 overflow-y-auto px-4 pt-[max(24px,env(safe-area-inset-top))] pb-10 text-center">
        <div className={cx('relative mx-auto mt-4 grid h-36 w-36 place-items-center', r.passed && 'fx-levelup')}>
          {r.passed && <div className="fx-rays pointer-events-none absolute -inset-10 opacity-60" aria-hidden />}
          <span className="relative grid h-32 w-32 place-items-center font-display text-5xl font-black text-black" style={{ clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', background: r.passed ? 'linear-gradient(180deg,#F5D77A,#B8962B)' : '#3a3a3a' }}>
            {node.kind === 'boss' ? '👑' : r.passed ? '✓' : out ? '⚡' : '✗'}
          </span>
        </div>
        <p className="mt-4 text-xs font-black uppercase tracking-[.3em] text-[#D4AF37]">{title}</p>
        <h1 className="font-display text-3xl font-black">{out ? t('gm.out_title') : r.passed ? (node.kind === 'boss' ? t('gm.boss_won') : t('gm.passed')) : t('gm.failed')}</h1>
        <div className="mt-3 flex justify-center gap-2 text-4xl" aria-label={t('gm.stars_n', { n: r.stars })}>{[1, 2, 3].map(k => <span key={k} className={cx('transition', k <= r.stars ? 'text-[#F5D77A] drop-shadow-[0_0_12px_rgba(245,215,122,.6)]' : 'text-white/15')}>★</span>)}</div>
        <div className="mx-auto mt-5 grid max-w-md grid-cols-3 gap-2">
          <Stat k={t('gm.res_xp')} v={`+${xp}`} />
          <Stat k={t('gm.res_acc')} v={`${Math.round((correct / Math.max(1, log.length)) * 100)}%`} />
          <Stat k={t('gm.res_answers')} v={`${correct}/${total}`} />
        </div>
        {!r.passed && !out && <p className="mt-3 text-sm text-white/60">{t(node.kind === 'boss' ? 'gm.boss_need' : 'gm.need', { pct: node.kind === 'boss' ? 80 : 70 })}</p>}
        {r.duplicate && <p className="mt-3 text-sm text-amber-300">{t('gm.duplicate')}</p>}
        {wrong.length > 0 && (
          <section className="mt-6 text-left">
            <h2 className="mb-2 font-bold">{t('gm.review_mistakes')}</h2>
            <ul className="space-y-2">{wrong.map((x, k) => (
              <li key={k} className="rounded-2xl border border-white/10 bg-[#141414] p-3 text-sm">
                <p className="text-white/55">{t(`gm.k_${x.e.kind}`)}</p>
                <p><span className="text-red-300">{x.given || '—'}</span> → <b className="text-[#F5D77A]">{answerText(x.e)}</b></p>
                {x.e.why && <p className="mt-1 text-white/65">{x.e.why}</p>}
              </li>
            ))}</ul>
          </section>
        )}
        <div className="mx-auto mt-6 flex max-w-md flex-col gap-2">
          {r.passed && nx && nx.id !== node.id ? <GoldBtn wide onClick={() => go(`play-${nx.id.replace(':', '-')}`)}>{t('gm.next_node', { title: nodeTitle(nx) })}</GoldBtn>
            : <GoldBtn wide onClick={onRetry}>{t('gm.retry')}</GoldBtn>}
          <button onClick={() => go('course')} className="min-h-12 rounded-2xl border border-white/15 font-bold">{t('gm.to_map')}</button>
          {worldOfUnit(node.unit) && <p className="text-xs text-white/40">{t('gm.world_n', { n: worldOfUnit(node.unit).n })} · {unitOf(node.unit)?.module.title}</p>}
        </div>
      </main>
    </Shell>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return <div className="rounded-2xl border border-white/10 bg-[#141414] p-3"><p className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37]">{k}</p><p className="font-display text-2xl font-black tabular-nums">{v}</p></div>;
}
function Shell({ children }: { children: ReactNode }) {
  return <div className="fixed inset-0 z-50 flex flex-col bg-[#080808] text-white">{children}</div>;
}
function Center({ icon, title, text, action }: { icon?: string; title: string; text?: string; action?: ReactNode }) {
  return <div className="m-auto max-w-sm p-6 text-center">{icon && <p className="text-6xl">{icon}</p>}<h1 className="mt-3 font-display text-2xl font-black">{title}</h1>{text && <p className="mt-2 text-white/60">{text}</p>}<div className="mt-6">{action}</div></div>;
}
export function GoldBtn({ children, onClick, disabled, wide, tone = 'gold' }: { children: ReactNode; onClick?: () => void; disabled?: boolean; wide?: boolean; tone?: 'gold' | 'red' }) {
  return <button onClick={onClick} disabled={disabled} className={cx('min-h-14 rounded-2xl px-6 font-display text-lg font-black uppercase tracking-wider transition active:translate-y-0.5 disabled:opacity-35', wide && 'w-full',
    tone === 'red' ? 'bg-red-500 text-white shadow-[0_4px_0_#7f1d1d]' : 'bg-gradient-to-b from-[#F5D77A] to-[#D4AF37] text-black shadow-[0_4px_0_#8C6D1A]')}>{children}</button>;
}

export { MAX_HEARTS };
