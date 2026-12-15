import { useState, type ReactNode } from 'react';
import { cx, speak, canSpeak } from '../lib/util';
import { t } from '../i18n';

export function Card({ children, className = '', onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag onClick={onClick}
      className={cx('rounded-3xl border border-[#E8DFC6] bg-white p-5 text-left shadow-sm dark:border-[#D4AF37]/15 dark:bg-[#141414]',
        onClick && 'block w-full transition hover:-translate-y-0.5 hover:border-[#D4AF37] hover:shadow-lg hover:shadow-[#D4AF37]/10 focus-visible:outline-2 focus-visible:outline-[#F5D77A] dark:hover:border-[#D4AF37]/70',
        className)}>
      {children}
    </Tag>
  );
}

export function Btn({ children, onClick, kind = 'main', className = '', disabled, type = 'button' }:
  { children: ReactNode; onClick?: () => void; kind?: 'main' | 'soft' | 'ghost' | 'ok' | 'bad'; className?: string; disabled?: boolean; type?: 'button' | 'submit' }) {
  const k = {
    main: 'bg-gradient-to-b from-[#F5D77A] to-[#D4AF37] text-black shadow-md shadow-[#D4AF37]/30 hover:brightness-110',
    soft: 'bg-violet-100 text-violet-800 hover:bg-violet-200 dark:bg-white/10 dark:text-white dark:hover:bg-white/15',
    ghost: 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10',
    ok: 'bg-emerald-600 text-white hover:bg-emerald-500',
    bad: 'bg-rose-600 text-white hover:bg-rose-500',
  }[kind];
  return (
    <button type={type} disabled={disabled} onClick={onClick}
      className={cx('inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl px-5 py-2.5 font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D77A]', k, className)}>
      {children}
    </button>
  );
}

export function Pill({ children, tone = 'violet' }: { children: ReactNode; tone?: 'violet' | 'cyan' | 'green' | 'slate' | 'amber' | 'rose' }) {
  const tx = {
    violet: 'bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200',
    cyan: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-400/15 dark:text-[#F5D77A]',
    green: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200',
    slate: 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300',
    amber: 'bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200',
    rose: 'bg-rose-100 text-rose-800 dark:bg-rose-400/15 dark:text-rose-200',
  }[tone];
  return <span className={cx('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold', tx)}>{children}</span>;
}

export function Bar({ value, className = '' }: { value: number; className?: string }) {
  return (
    <div className={cx('h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10', className)}>
      <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-500" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function Ring({ value, size = 96, label }: { value: number; size?: number; label?: string }) {
  const r = size / 2 - 8, c = 2 * Math.PI * r;
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stopColor="#D4AF37" /><stop offset="1" stopColor="#F5D77A" /></linearGradient></defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="9" className="stroke-slate-200 dark:stroke-white/10" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="9" stroke="url(#rg)" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (c * Math.min(100, value)) / 100} className="transition-all duration-700" />
      </svg>
      <div className="absolute text-center leading-tight"><b className="text-xl">{Math.round(value)}%</b>{label && <div className="text-[11px] text-slate-500 dark:text-slate-400">{label}</div>}</div>
    </div>
  );
}

export function Say({ text, className = '', label }: { text: string; className?: string; label?: string }) {
  const [on, setOn] = useState(false);
  if (!canSpeak()) return null;
  return (
    <button type="button" aria-label={t('ui.proslukhaty', { text: text })} title={t('ui.proslukhaty_2')}
      onClick={e => { e.stopPropagation(); setOn(true); speak(text, { onEnd: () => setOn(false) }); }}
      className={cx('inline-flex min-h-9 min-w-9 shrink-0 items-center justify-center gap-1 rounded-full text-cyan-600 transition hover:bg-cyan-50 dark:text-cyan-300 dark:hover:bg-white/10', on && 'animate-pulse', className)}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" /></svg>
      {label && <span className="text-sm font-semibold">{label}</span>}
    </button>
  );
}

export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
        {sub && <p className="mt-1.5 max-w-2xl text-slate-600 dark:text-slate-300">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

export function Back({ to, label = t('ui.nazad') }: { to: string; label?: string }) {
  return (
    <a href={`/${to}`} className="mb-4 inline-flex min-h-11 items-center gap-1.5 rounded-xl pr-3 font-semibold text-violet-700 hover:underline dark:text-violet-300">
      <span aria-hidden>←</span> {label}
    </a>
  );
}

export function Tabs<T extends string>({ value, items, onChange }: { value: T; items: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="-mx-1 mb-5 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist">
      {items.map(([k, label]) => (
        <button key={k} role="tab" aria-selected={value === k} onClick={() => onChange(k)}
          className={cx('min-h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition',
            value === k ? 'bg-violet-500 text-black shadow' : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:ring-violet-300 dark:bg-white/5 dark:text-slate-200 dark:ring-white/10')}>
          {label}
        </button>
      ))}
    </div>
  );
}

export function Empty({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="rounded-3xl border border-dashed border-slate-300 p-8 text-center dark:border-white/15">
      <p className="text-lg font-bold">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-slate-600 dark:text-slate-400">{text}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Абзаци з \n\n і списки з «• ». */
export function Prose({ text }: { text: string }) {
  return (
    <div className="space-y-3 leading-relaxed text-slate-700 dark:text-slate-200">
      {text.split('\n\n').map((p, i) => {
        const lines = p.split('\n');
        const bullets = lines.filter(l => l.startsWith('• '));
        if (bullets.length && bullets.length === lines.length - (lines[0].startsWith('• ') ? 0 : 1)) {
          return (
            <div key={i}>
              {!lines[0].startsWith('• ') && <p>{lines[0]}</p>}
              <ul className="mt-1 space-y-1">{bullets.map((b, j) => <li key={j} className="flex gap-2"><span className="text-violet-500">•</span><span>{b.slice(2)}</span></li>)}</ul>
            </div>
          );
        }
        return <p key={i} className="whitespace-pre-line">{p}</p>;
      })}
    </div>
  );
}
