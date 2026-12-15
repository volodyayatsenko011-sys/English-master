import { useEffect, useState } from 'react';
import { useCloud } from '../lib/cloud';
import { ranked, winRate, TIERS, type Me } from '../lib/ranked';
import { TierEmblem, TierName } from './RankBadge';
import { t } from '../i18n';

/** Коротка картка Ranked у профілі (ранг, ELO, позиція у світі, статистика). */
export function RankedCard() {
  const c = useCloud();
  const [me, setMe] = useState<Me | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => { if (c.user?.id) ranked.me().then(setMe).catch(() => setFailed(true)); }, [c.user?.id]);
  if (!c.user || failed) return null;
  const title = me?.position && me.position <= 3 ? me.position : null;
  return (
    <a href="/ranked" className="block rounded-3xl border border-[#D4AF37]/40 bg-[#080808] p-5 text-white shadow-[0_0_40px_-14px_rgba(212,175,55,.6)] transition hover:-translate-y-0.5">
      {!me ? <p className="text-white/60">{t('rankedCard.ranked_zavantazhennia')}</p> : (
        <div className="flex flex-wrap items-center gap-4">
          <TierEmblem tier={me.tier} title={title} size={64} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold tracking-widest text-[#D4AF37]">RANKED</p>
            <TierName tier={me.tier} title={title} className="text-xl" />
            <p className="text-sm text-white/70">{me.player.elo}  {t('rankedCard.elo_pik')} {TIERS[me.peak_tier].name}  {t('rankedCard.svit')} {me.position ? `#${me.position}` : '—'}</p>
          </div>
          <div className="text-right text-sm"><p className="font-black text-[#F5D77A]">{winRate(me.player)}{t('rankedCard.peremoh')}</p><p className="text-white/60">{me.player.wins}{t('rankedCard.v')} {me.player.losses}{t('rankedCard.p')} {me.player.draws}{t('rankedCard.n')}</p></div>
        </div>
      )}
    </a>
  );
}
