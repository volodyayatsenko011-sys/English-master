import type { ReactNode } from 'react';
import { TIERS, TITLES } from '../lib/ranked';
import { cx } from '../lib/util';
import { t } from '../i18n';

/** Палітра Black & Gold для розділів Ranked і World Ranking. */
export const BG = { black: '#080808', gold: '#D4AF37', light: '#F5D77A', graphite: '#141414', white: '#FFFFFF' };

/** Емблема рангу: щит з кількістю граней, що зростає з рангом. */
export function TierEmblem({ tier, size = 64, title }: { tier: number; size?: number; title?: number | null }) {
  if (title) return <TitleEmblem pos={title} size={size} />;
  const tx = TIERS[Math.max(0, Math.min(8, tier))];
  const stars = tier >= 4 ? Math.min(3, tier - 3) : 0;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={t('rankBadge.ranh', { name: tx.name })}>
      <defs>
        <linearGradient id={`tg${tier}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={tx.color} /><stop offset="1" stopColor={tx.glow} /></linearGradient>
      </defs>
      <path d="M32 4 56 13v17c0 15-10 25-24 30C18 55 8 45 8 30V13z" fill={`url(#tg${tier})`} stroke={BG.gold} strokeWidth={tier >= 7 ? 2.5 : 1.2} />
      <path d="M32 11 50 18v12c0 11-7.5 18.8-18 22.6C21.5 48.8 14 41 14 30V18z" fill="#080808" opacity=".35" />
      <text x="32" y="37" textAnchor="middle" fontSize="15" fontWeight="900" fill="#fff" fontFamily="Manrope, system-ui">{tx.name[0]}</text>
      {Array.from({ length: stars }).map((_, i) => (
        <path key={i} transform={`translate(${32 - (stars - 1) * 7 + i * 14 - 5} 44) scale(.42)`} d="M12 0l3.7 7.5 8.3 1.2-6 5.8 1.4 8.3L12 18.9 4.6 22.8 6 14.5 0 8.7l8.3-1.2z" fill={BG.light} />
      ))}
    </svg>
  );
}

/** Ексклюзивні емблеми: корона чемпіона, лаври легенд, зірка еліти. */
export function TitleEmblem({ pos, size = 64 }: { pos: number; size?: number }) {
  const c = TITLES[pos - 1].color;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={TITLES[pos - 1].name} className={cx(pos === 1 && 'rk-crown')}>
      <defs>
        <radialGradient id={`tl${pos}`} cx=".5" cy=".4" r=".7"><stop offset="0" stopColor={pos === 1 ? '#FFF3C4' : '#fff'} /><stop offset="1" stopColor={c} /></radialGradient>
      </defs>
      <circle cx="32" cy="32" r="29" fill="#080808" stroke={c} strokeWidth="2.5" />
      {pos === 1 && <path d="M14 42 18 20l9 10 5-14 5 14 9-10 4 22z" fill={`url(#tl1)`} stroke="#8a6d16" strokeWidth="1" />}
      {pos === 1 && <rect x="14" y="43" width="36" height="5" rx="1.5" fill={BG.gold} />}
      {pos === 2 && <><path d="M32 14l4.9 10 11 1.6-8 7.8 1.9 11L32 39.2l-9.8 5.2 1.9-11-8-7.8 11-1.6z" fill={`url(#tl2)`} /><path d="M14 30c0 9 5 16 13 19M50 30c0 9-5 16-13 19" stroke={BG.gold} strokeWidth="2.5" fill="none" strokeLinecap="round" /></>}
      {pos === 3 && <><path d="M32 13l15 9v18L32 50 17 40V22z" fill={`url(#tl3)`} stroke={BG.gold} strokeWidth="1.5" /><text x="32" y="37" textAnchor="middle" fontSize="14" fontWeight="900" fill="#080808">3</text></>}
    </svg>
  );
}

export function TierName({ tier, title, className = '' }: { tier: number; title?: number | null; className?: string }) {
  if (title) return <span className={cx('font-black tracking-wide', className)} style={{ color: TITLES[title - 1].color }}>{TITLES[title - 1].name}</span>;
  const tx = TIERS[Math.max(0, Math.min(8, tier))];
  return <span className={cx('font-black tracking-wide', className)} style={{ color: tx.color }}>{tx.name}</span>;
}

/** Обгортка сторінки в стилі Black & Gold (на всю ширину, в обох темах). */
export function GoldPage({ children }: { children: ReactNode }) {
  return (
    <div className="-mx-4 -mb-32 -mt-6 min-h-[calc(100dvh-3.5rem)] overflow-x-clip bg-[#080808] px-4 pb-36 pt-6 text-white sm:-mx-6 sm:px-6 lg:-mx-10 lg:-mb-16 lg:-mt-10 lg:px-10 lg:pb-16 lg:pt-10">
      <div className="mx-auto max-w-6xl">{children}</div>
    </div>
  );
}

export function GoldCard({ children, className = '', glow }: { children: ReactNode; className?: string; glow?: boolean }) {
  return (
    <div className={cx('rounded-3xl border border-[#D4AF37]/25 bg-[#141414] p-5', glow && 'shadow-[0_0_40px_-12px_rgba(212,175,55,.55)]', className)}>
      {children}
    </div>
  );
}

export function GoldBtn({ children, onClick, disabled, kind = 'gold', className = '', type = 'button' }:
  { children: ReactNode; onClick?: () => void; disabled?: boolean; kind?: 'gold' | 'ghost' | 'dark'; className?: string; type?: 'button' | 'submit' }) {
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      className={cx('inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-5 font-extrabold transition disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D77A]',
        kind === 'gold' && 'bg-gradient-to-b from-[#F5D77A] to-[#D4AF37] text-[#080808] shadow-[0_8px_24px_-10px_rgba(212,175,55,.8)] hover:brightness-110',
        kind === 'dark' && 'border border-[#D4AF37]/40 bg-[#080808] text-[#F5D77A] hover:border-[#F5D77A]',
        kind === 'ghost' && 'text-white/70 hover:text-white',
        className)}>
      {children}
    </button>
  );
}
