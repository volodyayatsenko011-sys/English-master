import { useEffect, useRef, useState } from 'react';
import { useData, store } from '../lib/store';
import { useCloud } from '../lib/cloud';
import { ask, AiError, aiLevel, recordMistakes, finishConversation, toItems, loadChat, saveChat, MIN_TURNS, type Msg, type Analysis, type Feedback, type Fix, type Usage } from '../lib/ai';
import { weakTopics, nextLessons, lessonPassed } from '../lib/progress';
import { VERBS } from '../data/verbs';
import { verbStat } from '../lib/verbs';
import { Runner, type Item } from '../components/Exercises';
import { Card, Btn, Tabs, Prose } from '../components/ui';
import { t } from '../i18n';
import { cx } from '../lib/util';

type Tab = 'chat' | 'check' | 'talk' | 'drill' | 'plan';
const SCEN = ['cafe', 'travel', 'airport', 'shopping', 'doctor', 'directions', 'smalltalk', 'university', 'work', 'meeting'] as const;
const SCEN_ICON: Record<string, string> = { cafe: '☕', travel: '🏨', airport: '✈', shopping: '🛍', doctor: '🩺', directions: '🧭', smalltalk: '💬', university: '🎓', work: '💼', meeting: '📊' };

/** AI English Teacher: чат, аналіз помилок, розмовна практика, вправи, персональний план. */
export function Teacher() {
  const c = useCloud();
  const d = useData();
  const params = new URLSearchParams(location.search);
  const [tab, setTab] = useState<Tab>(params.get('tab') as Tab || (params.get('q') ? 'chat' : 'chat'));
  const [usage, setUsage] = useState<Usage | null>(null);
  const [setupErr, setSetupErr] = useState<string | null>(null);
  const onError = (e: unknown) => {
    const a = e instanceof AiError ? e : new AiError('upstream');
    if (['not_configured', 'quota_setup', 'not_deployed'].includes(a.code)) setSetupErr(a.text);
    if (a.usage) setUsage(a.usage);
    return a.text;
  };
  const common = { onError, onUsage: setUsage };

  return (
    <div>
      <section className="clip-hud hud-grid relative mb-5 overflow-hidden border border-[#D4AF37]/40 bg-gradient-to-br from-[#1c1505] to-[#080808] p-6">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#D4AF37]/20 blur-3xl" />
        <div className="relative flex flex-wrap items-center gap-4">
          <span className="fx-glow grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-[#F5D77A]/60 bg-black/50 font-display text-2xl font-black text-[#F5D77A]" aria-hidden>AI</span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-[.3em] text-[#D4AF37]">{t('ai.kicker')}</p>
            <h1 className="font-display text-4xl font-black">{t('ai.title')}</h1>
            <p className="mt-1 max-w-2xl text-white/65">{t('ai.intro', { level: aiLevel(d) })}</p>
          </div>
          {usage && <p className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm"><span className="text-white/55">{t('ai.usage')}</span> <b className="tabular-nums text-[#F5D77A]">{usage.used}/{usage.limit}</b></p>}
        </div>
      </section>

      {!c.user && (
        <Card className="mb-5 border border-[#D4AF37]/40">
          <p className="font-bold">{t('ai.signin_title')}</p>
          <p className="mt-1 text-sm text-white/60">{t('ai.signin_text')}</p>
          <a href="/progress" className="mt-3 inline-block"><Btn>{t('ai.signin_btn')}</Btn></a>
        </Card>
      )}
      {setupErr && <div role="alert" className="mb-5 rounded-2xl border border-amber-500/50 bg-amber-500/10 p-4 text-sm text-amber-100"><b>{t('ai.setup_title')}</b><p className="mt-1">{setupErr}</p></div>}

      <Tabs value={tab} onChange={setTab} items={[['chat', t('ai.tab_chat')], ['check', t('ai.tab_check')], ['talk', t('ai.tab_talk')], ['drill', t('ai.tab_drill')], ['plan', t('ai.tab_plan')]]} />
      {tab === 'chat' && <Chat {...common} initial={params.get('q') ?? ''} />}
      {tab === 'check' && <Check {...common} />}
      {tab === 'talk' && <Talk {...common} />}
      {tab === 'drill' && <Drill {...common} />}
      {tab === 'plan' && <Plan goDrill={() => setTab('drill')} />}
      <p className="mt-8 text-xs text-white/40">{t('ai.disclaimer')}</p>
    </div>
  );
}

interface Common { onError: (e: unknown) => string; onUsage: (u: Usage) => void }

function ErrorLine({ text }: { text: string | null }) {
  return text ? <p role="alert" className="mt-3 rounded-xl border border-red-400/40 bg-red-500/10 p-3 text-sm text-red-200">{text}</p> : null;
}
function Thinking() {
  return <p className="mt-3 flex items-center gap-2 text-sm text-white/60" aria-live="polite"><span className="h-2 w-2 animate-pulse rounded-full bg-[#D4AF37]" />{t('ai.thinking')}</p>;
}
function Fixes({ list }: { list: Fix[] }) {
  if (!list.length) return null;
  return (
    <ul className="mt-2 space-y-1.5">{list.map((f, i) => (
      <li key={i} className="rounded-lg bg-black/30 px-3 py-2 text-sm">
        <span className="text-red-300 line-through decoration-red-400/70">{f.wrong}</span> → <b className="text-[#F5D77A]">{f.right}</b>
        {f.explain && <span className="block text-white/60">{f.explain}</span>}
      </li>
    ))}</ul>
  );
}

// ---------------- 1. Чат з учителем ----------------
function Chat({ onError, onUsage, initial }: Common & { initial: string }) {
  const [msgs, setMsgs] = useState<Msg[]>(loadChat);
  const [val, setVal] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }); }, [msgs.length, busy]);

  const sending = useRef(false); // захист від подвійного надсилання (два тапи до перемальовування)
  const send = async (text: string) => {
    if (!text.trim() || busy || sending.current) return;
    sending.current = true;
    const next = [...msgs, { role: 'user' as const, content: text.trim() }];
    setMsgs(next); setVal(''); setBusy(true); setError(null);
    try {
      const r = await ask<{ reply: string }>('chat', { messages: next.slice(-12) });
      const all = [...next, { role: 'assistant' as const, content: r.data.reply }];
      setMsgs(all); saveChat(all); onUsage(r.usage);
    } catch (e) { setError(onError(e)); setMsgs(msgs); setVal(text); }
    setBusy(false); sending.current = false;
  };
  const starters = [t('ai.starter1'), t('ai.starter2'), t('ai.starter3'), t('ai.starter4')];

  return (
    <Card className="flex min-h-[60vh] flex-col">
      <div className="flex-1 space-y-3" aria-live="polite">
        {msgs.length === 0 && (
          <div>
            <p className="text-white/60">{t('ai.chat_empty')}</p>
            <div className="mt-3 flex flex-wrap gap-2">{starters.map(s => <button key={s} onClick={() => send(s)} className="min-h-10 rounded-full border border-[#D4AF37]/40 px-3 text-left text-sm text-[#F5D77A] hover:bg-[#D4AF37]/10">{s}</button>)}</div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={cx('max-w-[92%] min-w-0 rounded-2xl px-4 py-3 [overflow-wrap:anywhere]', m.role === 'user' ? 'ml-auto bg-[#D4AF37] text-black' : 'border border-white/10 bg-black/40')}>
            {m.role === 'user' ? <p className="whitespace-pre-wrap">{m.content}</p> : <Prose text={m.content} />}
          </div>
        ))}
        {busy && <Thinking />}
        <ErrorLine text={error} />
        <div ref={end} />
      </div>
      <form onSubmit={e => { e.preventDefault(); send(val); }} className="mt-4 flex gap-2">
        <textarea value={val} onChange={e => setVal(e.target.value)} rows={2} maxLength={1500} placeholder={t('ai.chat_placeholder')} aria-label={t('ai.chat_placeholder')}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(val); } }}
          className="min-h-12 flex-1 resize-none rounded-xl border border-white/10 bg-[#0d0d0d] px-3 py-2 text-base outline-none focus:border-[#D4AF37]" />
        <Btn type="submit" disabled={busy || !val.trim()}>{t('ai.send')}</Btn>
      </form>
      {msgs.length > 0 && <button onClick={() => { setMsgs([]); saveChat([]); }} className="mt-2 self-start text-xs text-white/45 underline">{t('ai.clear')}</button>}
    </Card>
  );
}

// ---------------- 2. Аналіз помилок ----------------
function Check({ onError, onUsage }: Common) {
  const d = useData();
  const [text, setText] = useState('');
  const [task, setTask] = useState('');
  const [res, setRes] = useState<Analysis | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = async () => {
    setBusy(true); setError(null); setRes(null);
    try {
      const r = await ask<Analysis>('analyze', { text, context: task });
      setRes(r.data); onUsage(r.usage); recordMistakes(r.data.mistakes);
    } catch (e) { setError(onError(e)); }
    setBusy(false);
  };
  const recurring = Object.entries(d.mistakes ?? {}).sort((a, b) => b[1].n - a[1].n).slice(0, 8);
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <Card>
        <h2 className="mb-1 text-xl font-bold">{t('ai.check_title')}</h2>
        <p className="mb-3 text-sm text-white/55">{t('ai.check_hint')}</p>
        <input value={task} onChange={e => setTask(e.target.value)} maxLength={600} placeholder={t('ai.check_task')} aria-label={t('ai.check_task')}
          className="mb-2 min-h-11 w-full rounded-xl border border-white/10 bg-[#0d0d0d] px-3 text-base outline-none focus:border-[#D4AF37]" />
        <textarea value={text} onChange={e => setText(e.target.value)} rows={5} maxLength={2000} placeholder={t('ai.check_placeholder')} aria-label={t('ai.check_placeholder')}
          className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] p-3 text-base outline-none focus:border-[#D4AF37]" />
        <Btn className="mt-3" onClick={run} disabled={busy || !text.trim()}>{t('ai.check_btn')}</Btn>
        {busy && <Thinking />}
        <ErrorLine text={error} />
        {res && (
          <div className="mt-4">
            <p className={cx('font-display text-lg font-black', res.verdict === 'correct' ? 'text-[#F5D77A]' : res.verdict === 'partly' ? 'text-amber-300' : 'text-red-300')}>{t(`ai.verdict_${res.verdict}`)}</p>
            {res.verdict !== 'correct' && <p className="mt-2 rounded-xl bg-[#D4AF37]/10 p-3"><span className="text-xs font-bold uppercase tracking-widest text-[#D4AF37]">{t('ai.corrected')}</span><span className="block font-semibold">{res.corrected}</span></p>}
            <Fixes list={res.mistakes} />
            {res.examples.length > 0 && <><p className="mt-3 text-xs font-bold uppercase tracking-widest text-[#D4AF37]">{t('ai.more_examples')}</p><ul className="mt-1 list-disc pl-5 text-sm">{res.examples.map(e => <li key={e}>{e}</li>)}</ul></>}
            {res.tip && <p className="mt-3 text-sm text-white/70">💡 {res.tip}</p>}
          </div>
        )}
      </Card>
      <Card>
        <h2 className="mb-1 text-xl font-bold">{t('ai.recurring_title')}</h2>
        <p className="mb-3 text-sm text-white/55">{t('ai.recurring_hint')}</p>
        {recurring.length === 0 ? <p className="text-sm text-white/50">{t('ai.recurring_empty')}</p> : (
          <ul className="space-y-2">{recurring.map(([k, v]) => (
            <li key={k} className="rounded-xl bg-black/30 p-3 text-sm">
              <span className="flex justify-between gap-2"><b className="truncate">{k}</b><span className="shrink-0 font-black text-[#F5D77A]">×{v.n}</span></span>
              <span className="text-white/55"><s>{v.wrong}</s> → {v.right}</span>
            </li>
          ))}</ul>
        )}
      </Card>
    </div>
  );
}

// ---------------- 3. Розмовна практика ----------------
function Talk({ onError, onUsage }: Common) {
  const [scen, setScen] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [fixes, setFixes] = useState<Record<number, Fix[]>>({});
  const [val, setVal] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fb, setFb] = useState<{ f: Feedback; xp: number } | null>(null);
  const userTurns = msgs.filter(m => m.role === 'user').length;

  const say = async (history: Msg[], scenario: string) => {
    setBusy(true); setError(null);
    try {
      const r = await ask<{ reply: string; corrections: Fix[] }>('conversation', { scenario, messages: history });
      const lastUser = history.length - 1;
      if (r.data.corrections.length && lastUser >= 0) setFixes(f => ({ ...f, [lastUser]: r.data.corrections }));
      setMsgs([...history, { role: 'assistant', content: r.data.reply }]); onUsage(r.usage);
    } catch (e) { setError(onError(e)); if (history.length) { setMsgs(history.slice(0, -1)); setVal(history[history.length - 1].content); } }
    setBusy(false);
  };
  const start = (s: string) => { setScen(s); setMsgs([]); setFixes({}); setFb(null); say([], s); };
  const finish = async () => {
    setBusy(true); setError(null);
    try {
      const r = await ask<Feedback>('feedback', { scenario: scen, messages: msgs });
      const xp = finishConversation(t(`ai.scen_${scen}`), userTurns, r.data);
      setFb({ f: r.data, xp }); onUsage(r.usage);
    } catch (e) { setError(onError(e)); }
    setBusy(false);
  };

  if (!scen) return (
    <div>
      <p className="mb-3 text-white/60">{t('ai.talk_hint', { n: MIN_TURNS })}</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {SCEN.map(s => (
          <button key={s} onClick={() => start(s)} className="flex min-h-24 flex-col items-start gap-1 rounded-2xl border border-white/10 bg-[#141414] p-3 text-left hover:border-[#D4AF37]/60">
            <span className="text-2xl" aria-hidden>{SCEN_ICON[s]}</span><span className="font-bold leading-tight">{t(`ai.scen_${s}`)}</span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <Card className="flex min-h-[60vh] flex-col">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="font-bold">{SCEN_ICON[scen]} {t(`ai.scen_${scen}`)}</p>
        <button onClick={() => setScen(null)} className="text-sm text-[#F5D77A] underline">{t('ai.talk_change')}</button>
      </div>
      <div className="flex-1 space-y-3" aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className={cx('max-w-[92%]', m.role === 'user' && 'ml-auto')}>
            <p className={cx('rounded-2xl px-4 py-3 [overflow-wrap:anywhere]', m.role === 'user' ? 'bg-[#D4AF37] text-black' : 'border border-white/10 bg-black/40')}>{m.content}</p>
            {fixes[i] && <details className="mt-1 text-sm"><summary className="cursor-pointer text-amber-300">✎ {t('ai.talk_fixes', { n: fixes[i].length })}</summary><Fixes list={fixes[i]} /></details>}
          </div>
        ))}
        {busy && <Thinking />}
        <ErrorLine text={error} />
      </div>
      {fb ? (
        <div className="mt-4 rounded-2xl border border-[#D4AF37]/50 bg-[#D4AF37]/10 p-4">
          <p className="text-xs font-black uppercase tracking-[.25em] text-[#D4AF37]">{t('ai.feedback')}</p>
          <p className="font-display text-3xl font-black">{fb.f.score}<span className="text-base text-white/50">/100</span>{fb.xp > 0 && <span className="ml-3 text-base text-[#F5D77A]">+{fb.xp} XP</span>}</p>
          <p className="mt-1">{fb.f.summary}</p>
          {fb.f.strengths.length > 0 && <ul className="mt-2 list-disc pl-5 text-sm text-white/80">{fb.f.strengths.map(s => <li key={s}>{s}</li>)}</ul>}
          <Fixes list={fb.f.mistakes} />
          {fb.f.next.length > 0 && <p className="mt-2 text-sm"><b>{t('ai.next_topics')}</b> {fb.f.next.join(' · ')}</p>}
          {fb.xp === 0 && <p className="mt-2 text-xs text-white/55">{t('ai.no_xp', { n: MIN_TURNS })}</p>}
          <Btn className="mt-3" onClick={() => start(scen)}>{t('ai.talk_again')}</Btn>
        </div>
      ) : (
        <>
          <form onSubmit={e => { e.preventDefault(); if (val.trim() && !busy) { const h = [...msgs, { role: 'user' as const, content: val.trim() }]; setVal(''); setMsgs(h); say(h, scen); } }} className="mt-4 flex gap-2">
            <input value={val} onChange={e => setVal(e.target.value)} maxLength={600} placeholder={t('ai.talk_placeholder')} aria-label={t('ai.talk_placeholder')} lang="en" autoCapitalize="sentences"
              className="min-h-12 flex-1 rounded-xl border border-white/10 bg-[#0d0d0d] px-3 text-base outline-none focus:border-[#D4AF37]" />
            <Btn type="submit" disabled={busy || !val.trim()}>{t('ai.send')}</Btn>
          </form>
          <div className="mt-3 flex items-center justify-between gap-2">
            <p className="text-xs text-white/50">{t('ai.turns', { n: userTurns, min: MIN_TURNS })}</p>
            <Btn kind="soft" onClick={finish} disabled={busy || userTurns < 2}>{t('ai.talk_finish')}</Btn>
          </div>
        </>
      )}
    </Card>
  );
}

// ---------------- 4. Розумні вправи ----------------
function Drill({ onError, onUsage }: Common) {
  const d = useData();
  const suggestions = [
    ...weakTopics(d).slice(0, 3).map(w => w.topic!.title),
    ...Object.entries(d.mistakes ?? {}).sort((a, b) => b[1].n - a[1].n).slice(0, 3).map(([k]) => k),
  ];
  const [topic, setTopic] = useState(suggestions[0] ?? '');
  const [items, setItems] = useState<Item[] | null>(null);
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [run, setRun] = useState(0);
  const gen = async (tp: string) => {
    setBusy(true); setError(null); setItems(null);
    try {
      const r = await ask<{ title: string; exercises: unknown[] }>('exercises', { topic: tp, count: 8 });
      setTitle(r.data.title || tp); setItems(toItems(r.data.exercises, tp)); setRun(x => x + 1); onUsage(r.usage);
    } catch (e) { setError(onError(e)); }
    setBusy(false);
  };
  return (
    <div>
      <Card className="mb-4">
        <h2 className="mb-1 text-xl font-bold">{t('ai.drill_title')}</h2>
        <p className="mb-3 text-sm text-white/55">{t('ai.drill_hint', { level: aiLevel(d) })}</p>
        <div className="flex flex-wrap gap-2">
          <input value={topic} onChange={e => setTopic(e.target.value)} maxLength={120} placeholder={t('ai.drill_placeholder')} aria-label={t('ai.drill_placeholder')}
            className="min-h-11 min-w-0 flex-1 rounded-xl border border-white/10 bg-[#0d0d0d] px-3 text-base outline-none focus:border-[#D4AF37]" />
          <Btn onClick={() => gen(topic)} disabled={busy}>{t('ai.drill_btn')}</Btn>
        </div>
        {suggestions.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{suggestions.map(s => <button key={s} onClick={() => { setTopic(s); gen(s); }} disabled={busy} className="min-h-9 rounded-full border border-[#D4AF37]/40 px-3 text-sm text-[#F5D77A]">{s}</button>)}</div>}
        {busy && <Thinking />}
        <ErrorLine text={error} />
      </Card>
      {items && (
        <Card className="max-w-3xl">
          <p className="mb-3 font-display text-lg font-black">{title}</p>
          <Runner key={run} items={items} onExit={() => gen(topic)} finishLabel={t('ai.drill_more')}
            onFinish={(s, n) => store.update(x => { x.history.unshift({ at: new Date().toISOString(), text: t('ai.history_drill', { title, score: s, total: n }) }); })} />
        </Card>
      )}
    </div>
  );
}

// ---------------- 5. Персональний план (з реальних даних) ----------------
function Plan({ goDrill }: { goDrill: () => void }) {
  const d = useData();
  const week = Object.entries(d.days).filter(([k]) => Date.now() - new Date(k + 'T00:00:00').getTime() < 7 * 864e5);
  const ex = week.reduce((a, [, x]) => a + x.ex, 0), ok = week.reduce((a, [, x]) => a + (x.ok ?? 0), 0);
  const acc = ex >= 10 ? Math.round((ok / ex) * 100) : null;
  const difficulty = acc == null ? 'unknown' : acc >= 85 ? 'up' : acc < 60 ? 'down' : 'keep';
  const weak = weakTopics(d).slice(0, 3);
  const lessons = nextLessons(d, 2);
  const verbsDue = VERBS.filter(v => { const s = verbStat(d, v); return s.n > 0 && s.m < 2; }).length;
  const due = Object.values(d.words).filter(w => new Date(w.due) <= new Date()).length;
  const rec = Object.entries(d.mistakes ?? {}).sort((a, b) => b[1].n - a[1].n).slice(0, 2);
  const steps: { text: string; href?: string; onClick?: () => void; done?: boolean }[] = [
    ...lessons.map(l => ({ text: t('ai.plan_lesson', { title: l.title }), href: `/lesson-${l.id}`, done: lessonPassed(d, l.id) })),
    ...weak.map(w => ({ text: t('ai.plan_weak', { title: w.topic!.title, acc: Math.round(w.acc * 100) }), href: `/topic-${w.id}` })),
    ...rec.map(([k, v]) => ({ text: t('ai.plan_mistake', { tag: k, n: v.n }), onClick: goDrill })),
    ...(verbsDue ? [{ text: t('ai.plan_verbs', { n: verbsDue }), href: '/verbs' }] : []),
    ...(due ? [{ text: t('ai.plan_words', { n: due }), href: '/dict' }] : []),
    { text: t('ai.plan_talk'), href: '/teacher?tab=talk', done: (d.days[Object.keys(d.days).sort().pop() ?? '']?.ai ?? 0) > 0 },
  ];
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <Card>
        <h2 className="mb-1 text-xl font-bold">{t('ai.plan_title')}</h2>
        <p className="mb-4 text-sm text-white/55">{t('ai.plan_hint')}</p>
        <ol className="space-y-2">{steps.map((s, i) => {
          const inner = <><span className={cx('grid h-8 w-8 shrink-0 place-items-center rounded-lg font-black', s.done ? 'bg-[#D4AF37] text-black' : 'bg-white/5 text-[#F5D77A]')}>{s.done ? '✓' : i + 1}</span><span className="min-w-0 flex-1 text-left">{s.text}</span><span className="text-[#D4AF37]">→</span></>;
          const cls = 'flex w-full items-center gap-3 rounded-xl border border-white/10 bg-black/30 p-3 hover:border-[#D4AF37]/50';
          return <li key={i}>{s.href ? <a href={s.href} className={cls}>{inner}</a> : <button onClick={s.onClick} className={cls}>{inner}</button>}</li>;
        })}</ol>
      </Card>
      <Card>
        <h2 className="mb-1 text-xl font-bold">{t('ai.diff_title')}</h2>
        <p className="font-display text-3xl font-black text-[#F5D77A]">{aiLevel(d)}</p>
        <p className="mt-1 text-sm text-white/70">{acc == null ? t('ai.diff_unknown') : t(`ai.diff_${difficulty}`, { acc })}</p>
        <p className="mt-4 text-xs text-white/45">{t('ai.plan_source')}</p>
        <p className="mt-3 text-sm text-white/70">{t('ai.sessions', { n: d.ai?.sessions ?? 0, best: d.ai?.best ?? 0 })}</p>
      </Card>
    </div>
  );
}
