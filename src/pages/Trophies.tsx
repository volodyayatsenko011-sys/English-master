import { useState } from 'react';
import { useData } from '../lib/store';
import { TROPHIES, RARITY, type Rarity } from '../lib/game';
import { cx } from '../lib/util';
import { t, locale } from '../i18n';

const ORDER: Rarity[] = ['legendary', 'epic', 'rare', 'common'];

/** Колекція трофеїв: усі нагороди з прогресом, рідкісністю і датою отримання. */
export function Trophies() {
  const d = useData();
  const [filter, setFilter] = useState<'all' | 'got' | 'left'>('all');
  const got = TROPHIES.filter(tx => d.trophies?.[tx.id]);
  const list = TROPHIES.filter(tx => (filter === 'all' ? true : filter === 'got' ? d.trophies?.[tx.id] : !d.trophies?.[tx.id]))
    .sort((a, b) => Number(!!d.trophies?.[b.id]) - Number(!!d.trophies?.[a.id]) || ORDER.indexOf(a.rarity) - ORDER.indexOf(b.rarity));
  const pct = Math.round((got.length / TROPHIES.length) * 100);

  return (
    <div className="space-y-5">
      <section className="clip-hud hud-grid relative overflow-hidden border border-[#D4AF37]/40 bg-gradient-to-br from-[#1c1505] to-[#080808] p-6">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#D4AF37]/20 blur-3xl" />
        <p className="text-xs font-bold uppercase tracking-[.3em] text-[#D4AF37]">{t('trophies.zala_trofeiv')}</p>
        <h1 className="font-display text-4xl font-black">{t('trophies.trofei')}</h1>
        <div className="mt-4 flex flex-wrap items-center gap-6">
          <p className="font-display text-5xl font-black text-[#F5D77A] tabular-nums">{got.length}<span className="text-2xl text-white/40">/{TROPHIES.length}</span></p>
          <div className="min-w-[12rem] flex-1">
            <div className="h-3 overflow-hidden rounded-full bg-white/10"><div className="fx-bar h-full rounded-full bg-gradient-to-r from-[#8C6D1A] to-[#F5D77A]" style={{ width: `${Math.max(2, pct)}%` }} /></div>
            <div className="mt-2 flex flex-wrap gap-3 text-xs">{ORDER.map(r => (
              <span key={r} style={{ color: RARITY[r].color }} className="font-bold">{RARITY[r].name}: {got.filter(tx => tx.rarity === r).length}/{TROPHIES.filter(tx => tx.rarity === r).length}</span>
            ))}</div>
          </div>
        </div>
      </section>

      <div className="flex gap-2" role="tablist">
        {([['all', t('trophies.usi')], ['got', t('trophies.otrymani')], ['left', t('trophies.poperedu')]] as const).map(([k, l]) => (
          <button key={k} role="tab" aria-selected={filter === k} onClick={() => setFilter(k)} className={cx('min-h-10 rounded-full px-4 text-sm font-bold', filter === k ? 'bg-[#D4AF37] text-black' : 'border border-white/10 text-white/70')}>{l}</button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {list.map(tx => {
          const at = d.trophies?.[tx.id];
          const [v, g] = tx.progress(d);
          const c = RARITY[tx.rarity].color;
          return (
            <div key={tx.id} className={cx('relative overflow-hidden rounded-3xl border p-4 text-center', at ? 'bg-[#141414]' : 'border-white/10 bg-[#0f0f0f]')} style={at ? { borderColor: c + '88', boxShadow: `0 0 30px -14px ${c}` } : undefined}>
              {at && tx.rarity === 'legendary' && <div className="fx-rays pointer-events-none absolute inset-0" />}
              <div className={cx('relative mx-auto grid h-16 w-16 place-items-center font-display text-xl font-black', !at && 'grayscale')} style={{ clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)', background: at ? `linear-gradient(135deg,#fff8dc,${c})` : '#1d1d1d', color: at ? '#000' : '#555' }}>
                {at ? tx.icon : '🔒'}
              </div>
              <p className="relative mt-3 text-[10px] font-black uppercase tracking-widest" style={{ color: at ? c : '#6b6b6b' }}>{RARITY[tx.rarity].name}</p>
              <p className={cx('relative font-bold leading-tight', !at && 'text-white/60')}>{tx.title}</p>
              <p className="relative mt-1 text-xs text-white/50">{tx.desc}</p>
              {at ? <p className="relative mt-2 text-[11px] font-bold text-[#F5D77A]">{t('trophies.otrymano')} {new Date(at).toLocaleDateString(locale)}</p> : (
                <div className="relative mt-2"><div className="h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-white/40" style={{ width: `${Math.min(100, (v / g) * 100)}%` }} /></div><p className="mt-1 text-[11px] tabular-nums text-white/45">{Math.min(v, g)}/{g}</p></div>
              )}
            </div>
          );
        })}
      </div>
      <p className="text-center text-xs text-white/40">{t('trophies.trofei_zberihaiutsia_v_akaunti')}</p>
    </div>
  );
}
