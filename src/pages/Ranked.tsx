import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { useCloud } from '../lib/cloud';
import {
  ranked, rankedError, awardMatchXp, decodeAudio, winRate, tierOf, kindLabel,
  TIERS, TITLES, RANK_KINDS, PVP_MIN, BOT_MAX_TIER,
  type Me, type MatchState, type Question, type QueueState, type Opponent,
} from '../lib/ranked';
import { GoldPage, GoldCard, GoldBtn, TierEmblem, TierName } from '../components/RankBadge';
import { Runner, type Item } from '../components/Exercises';
import { allExercises, vocabQuiz } from './Practice';
import { speak, speakLines, stopSpeak, shuffle, cx, fmtDate } from '../lib/util';
import { t, seasonName } from '../i18n';
import { rqPrompt, rqOption, rqContext, rqExplain } from '../i18n/ranked';

type View = { v: 'hub' } | { v: 'match'; id: string } | { v: 'search' } | { v: 'practice' };

export function Ranked() {
  const c = useCloud();
  const [view, setView] = useState<View>({ v: 'hub' });
  useEffect(() => () => { stopSpeak(); }, []);

  if (!c.enabled || !c.user) {
    return (
      <GoldPage>
        <Hero />
        <GoldCard className="mx-auto mt-6 max-w-xl text-center" glow>
          <p className="text-xl font-extrabold text-[#F5D77A]">{t('ranked.uviidy_shchob_hraty_ranked')}</p>
          <p className="mt-2 text-white/70">{t('ranked.reitynh_elo_zberihaietsia_na')}</p>
          <a href="/progress"><GoldBtn className="mt-5">{t('ranked.uviity_abo_zareiestruvatysia')}</GoldBtn></a>
          <p className="mt-4 text-sm text-white/50">{t('ranked.bez_akaunta_dostupnyi')} <button className="font-bold text-[#F5D77A] underline" onClick={() => setView({ v: 'practice' })}>Practice Mode</button>.</p>
        </GoldCard>
        {view.v === 'practice' && <div className="mt-6"><PracticeMode onExit={() => setView({ v: 'hub' })} /></div>}
      </GoldPage>
    );
  }

  return (
    <GoldPage>
      {view.v === 'hub' && <Hub go={setView} />}
      {view.v === 'match' && <MatchFlow id={view.id} onExit={() => setView({ v: 'hub' })} />}
      {view.v === 'search' && <Search onMatch={id => setView({ v: 'match', id })} onExit={() => setView({ v: 'hub' })} />}
      {view.v === 'practice' && <PracticeMode onExit={() => setView({ v: 'hub' })} />}
    </GoldPage>
  );
}

function Hero() {
  return (
    <div className="text-center">
      <p className="text-sm font-bold tracking-[.25em] text-[#D4AF37]">ENGLISH MASTER</p>
      <h1 className="mt-1 text-4xl font-black sm:text-5xl"><span className="bg-gradient-to-b from-[#F5D77A] to-[#D4AF37] bg-clip-text text-transparent">RANKED</span></h1>
      <p className="mx-auto mt-2 max-w-xl text-white/70">{t('ranked.vid_bronze_do_tytulu')}</p>
    </div>
  );
}

// ================================ HUB ================================
function Hub({ go }: { go: (v: View) => void }) {
  const [me, setMe] = useState<Me | null>(null);
  const [err, setErr] = useState('');
  const [kind, setKind] = useState('mixed');
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState('');

  const load = () => ranked.me().then(m => { setMe(m); setName(m.player.name); setErr(''); }).catch(e => setErr(rankedError(e)));
  useEffect(() => { load(); }, []);

  if (err && !me) return <><Hero /><GoldCard className="mx-auto mt-6 max-w-xl"><p className="font-bold text-[#F5D77A]">{t('ranked.ne_vdalosia_zavantazhyty_ranked')}</p><p className="mt-1 text-white/75">{err}</p><GoldBtn kind="dark" className="mt-4" onClick={load}>{t('ranked.sprobuvaty_shche')}</GoldBtn></GoldCard></>;
  if (!me) return <><Hero /><p className="mt-10 text-center text-white/60">{t('ranked.zavantazhennia_profiliu')}</p></>;

  const p = me.player;
  const tier = me.tier;
  const title = me.position && me.position <= 3 ? me.position : null;
  const next = TIERS[tier + 1];
  const progress = next ? Math.round(((p.elo - TIERS[tier].min) / (next.min - TIERS[tier].min)) * 100) : 100;
  const canBots = tier <= BOT_MAX_TIER;
  const canPvp = p.elo >= PVP_MIN;
  const seasonLeft = Math.max(0, Math.ceil((new Date(me.season.ends_at).getTime() - Date.now()) / 864e5));

  const startBot = async () => {
    setBusy(true); setErr('');
    try { const r = await ranked.startBot(kind); go({ v: 'match', id: r.match_id }); }
    catch (e) { setErr(rankedError(e)); } finally { setBusy(false); }
  };

  return (
    <div className="space-y-6">
      <Hero />
      {me.active_match && (
        <GoldCard className="flex flex-wrap items-center justify-between gap-3 border-[#F5D77A]" glow>
          <span className="font-bold">{t('ranked.u_tebe_ie_nezavershenyi')}</span>
          <GoldBtn onClick={() => go({ v: 'match', id: me.active_match! })}>{t('ranked.prodovzhyty_match')}</GoldBtn>
        </GoldCard>
      )}

      {/* Картка рангу */}
      <GoldCard glow className={cx('rk-shine', title === 1 && 'border-[#F5D77A]')}>
        <div className="flex flex-wrap items-center gap-5">
          <TierEmblem tier={tier} title={title} size={96} />
          <div className="min-w-[12rem] flex-1">
            <TierName tier={tier} title={title} className="text-2xl sm:text-3xl" />
            {title && <p className="text-sm text-white/70">{TITLES[title - 1].sub}  {t('ranked.ranh')} {TIERS[tier].name}</p>}
            <p className="mt-1 text-4xl font-black tabular-nums text-white">{p.elo} <span className="text-base font-bold text-[#D4AF37]">ELO</span></p>
            {next && (
              <div className="mt-2 max-w-sm">
                <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F5D77A]" style={{ width: `${Math.max(3, progress)}%` }} /></div>
                <p className="mt-1 text-xs text-white/60">{t('ranked.do')} {next.name}: {next.min - p.elo} ELO</p>
              </div>
            )}
          </div>
          <div className="grid w-full grid-cols-3 gap-2 text-center sm:w-auto">
            <Stat label={t('ranked.svit')} value={me.position ? `#${me.position}` : '—'} hint={me.position ? '' : t('ranked.vid_5_matchiv')} />
            <Stat label={t('ranked.peremohy')} value={`${winRate(p)}%`} hint={t('ranked.v_p_n', { wins: p.wins, losses: p.losses, draws: p.draws })} />
            <Stat label={t('ranked.pik')} value={TIERS[me.peak_tier].name} hint={`${p.peak_elo} ELO`} small />
          </div>
        </div>
      </GoldCard>

      {err && <p className="rounded-2xl border border-red-400/40 bg-red-500/10 p-3 text-red-200">{err}</p>}

      {/* Режими */}
      <div className="grid gap-4 md:grid-cols-3">
        <GoldCard className={cx(!canBots && 'opacity-60')}>
          <p className="text-xs font-bold tracking-widest text-[#D4AF37]">RANKED · AI BOT</p>
          <p className="mt-1 text-xl font-extrabold">{t('ranked.match_z_botom')}</p>
          <p className="mt-1 text-sm text-white/65">{canBots ? t('ranked.supernyk_ai_10_zavdan', { name: TIERS[Math.min(tier, 3)].name, bots_today: me.bots_today }) : t('ranked.z_diamond_reitynh_lyshe')}</p>
          <select value={kind} onChange={e => setKind(e.target.value)} disabled={!canBots} aria-label={t('ranked.typ_zavdan')}
            className="mt-3 min-h-11 w-full rounded-xl border border-[#D4AF37]/30 bg-[#080808] px-3 text-base text-white">
            {RANK_KINDS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          <GoldBtn className="mt-3 w-full" disabled={!canBots || busy} onClick={startBot}>{busy ? t('ranked.hotuiemo_match') : t('ranked.hraty_proty_ai')}</GoldBtn>
        </GoldCard>
        <GoldCard className={cx(canPvp && 'border-[#F5D77A]/60')}>
          <p className="text-xs font-bold tracking-widest text-[#D4AF37]">RANKED · PvP</p>
          <p className="mt-1 text-xl font-extrabold">{t('ranked.realnyi_supernyk')}</p>
          <p className="mt-1 text-sm text-white/65">{canPvp ? t('ranked.pidbir_za_elo_odnakovi') : t('ranked.vidkryvaietsia_z_platinum_elo', { PVP_MIN: PVP_MIN, v1: PVP_MIN - p.elo })}</p>
          <GoldBtn className="mt-3 w-full" disabled={!canPvp} onClick={() => go({ v: 'search' })}>{canPvp ? t('ranked.znaity_supernyka') : t('ranked.zablokovano')}</GoldBtn>
        </GoldCard>
        <GoldCard>
          <p className="text-xs font-bold tracking-widest text-[#D4AF37]">{t('ranked.practice_bez_elo')}</p>
          <p className="mt-1 text-xl font-extrabold">{t('ranked.trenuvannia_z_ai')}</p>
          <p className="mt-1 text-sm text-white/65">{t('ranked.bud_iaka_skladnist_i')}</p>
          <GoldBtn kind="dark" className="mt-3 w-full" onClick={() => go({ v: 'practice' })}>{t('ranked.trenuvatysia')}</GoldBtn>
        </GoldCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        {/* Історія матчів */}
        <GoldCard>
          <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-extrabold">{t('ranked.istoriia_matchiv')}</h2><a href="/world" className="text-sm font-bold text-[#F5D77A]">WORLD RANKING →</a></div>
          {me.history.length === 0 ? <p className="text-white/60">{t('ranked.zihrai_pershyi_match_tut')}</p> : (
            <ul className="divide-y divide-white/10">{me.history.map(h => (
              <li key={h.id} className="flex items-center gap-3 py-2.5">
                <span className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-black', h.result === 'win' ? 'bg-[#D4AF37] text-black' : h.result === 'draw' ? 'bg-white/20' : 'bg-red-500/25 text-red-200')}>{h.result === 'win' ? 'W' : h.result === 'draw' ? 'D' : 'L'}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{h.opponent} {h.mode === 'bot' && <span className="ml-1 rounded bg-white/10 px-1.5 text-[10px] font-black text-white/70">AI</span>}</p>
                  <p className="text-xs text-white/55">{kindLabel(h.kind)} · {h.correct}/{h.n} · {h.at ? fmtDate(h.at) : ''}</p>
                </div>
                <span className={cx('font-black tabular-nums', h.delta > 0 ? 'text-[#F5D77A]' : h.delta < 0 ? 'text-red-300' : 'text-white/60')}>{h.delta > 0 ? '+' : ''}{h.delta}</span>
              </li>
            ))}</ul>
          )}
        </GoldCard>

        <div className="space-y-6">
          {/* Сезон */}
          <GoldCard>
            <p className="text-xs font-bold tracking-widest text-[#D4AF37]">{t('ranked.sezon')}</p>
            <p className="text-xl font-extrabold">{seasonName(me.season.name)}</p>
            <p className="text-sm text-white/65">{t('ranked.do_zavershennia')} {seasonLeft}  {t('ranked.dn_pislia_sezonu_top')}</p>
            {me.seasons.length > 0 && <ul className="mt-3 space-y-1 text-sm">{me.seasons.map(s => <li key={s.season_id} className="flex justify-between"><span>{seasonName(s.name)}</span><span className="font-bold text-[#F5D77A]">#{s.position} · {s.final_elo}{s.title ? ` · ${s.title}` : ''}</span></li>)}</ul>}
          </GoldCard>
          {/* Дисципліни */}
          <GoldCard>
            <h2 className="mb-3 text-lg font-extrabold">{t('ranked.statystyka_za_dystsyplinamy')}</h2>
            {Object.keys(p.stats).length === 0 ? <p className="text-white/60">{t('ranked.z_iavytsia_pislia_pershykh')}</p> : (
              <ul className="space-y-2.5">{RANK_KINDS.slice(1).filter(([k]) => p.stats[k]).map(([k, l]) => { const s = p.stats[k]; const pc = Math.round((s.c / s.t) * 100); return (
                <li key={k}><div className="mb-1 flex justify-between text-sm"><span>{l}</span><span className="font-bold text-[#F5D77A]">{pc}% · {s.c}/{s.t}</span></div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-[#D4AF37]" style={{ width: `${pc}%` }} /></div></li>); })}</ul>
            )}
          </GoldCard>
          {/* Досягнення */}
          <GoldCard>
            <h2 className="mb-3 text-lg font-extrabold">{t('ranked.dosiahnennia')}</h2>
            <div className="grid grid-cols-2 gap-2">{achievements(me).map(a => (
              <div key={a.t} className={cx('rounded-2xl border p-2.5', a.ok ? 'border-[#D4AF37]/60 bg-[#D4AF37]/10' : 'border-white/10 opacity-50')}>
                <p className="text-sm font-extrabold">{a.ok ? '🏅' : '🔒'} {a.t}</p><p className="text-[11px] text-white/60">{a.d}</p>
              </div>
            ))}</div>
          </GoldCard>
          {/* Нагороди сезону: рамки аватара за піковий ранг */}
          <GoldCard>
            <h2 className="text-lg font-extrabold">{t('ranked.ranked_nahorody')}</h2>
            <p className="mb-3 text-xs text-white/55">{t('ranked.kozhen_dosiahnutyi_ranh_vidkryvaie')}</p>
            <div className="grid grid-cols-3 gap-2">{TIERS.map((tx, i) => {
              const ok = me.peak_tier >= i;
              return (
                <div key={tx.name} className={cx('flex flex-col items-center rounded-xl border p-2 text-center', ok ? 'border-[#D4AF37]/50 bg-[#D4AF37]/5' : 'border-white/10 opacity-40')}>
                  <span className="grid h-10 w-10 place-items-center rounded-full p-[3px]" style={{ background: ok ? tx.color : '#333' }}><span className="grid h-full w-full place-items-center rounded-full bg-[#080808] text-xs">{ok ? '✓' : '🔒'}</span></span>
                  <span className="mt-1 text-[10px] font-black" style={{ color: tx.color }}>{tx.name}</span>
                </div>
              );
            })}</div>
            <a href="/progress" className="mt-3 inline-block text-sm font-bold text-[#F5D77A] underline">{t('ranked.obraty_avatar_u_profili')}</a>
          </GoldCard>
          {/* Ім'я */}
          <GoldCard>
            <h2 className="text-lg font-extrabold">{t('ranked.im_ia_v_reitynhu')}</h2>
            <form className="mt-2 flex gap-2" onSubmit={e => { e.preventDefault(); ranked.setName(name).then(load).catch(x => setErr(rankedError(x))); }}>
              <input value={name} onChange={e => setName(e.target.value)} maxLength={30} aria-label={t('ranked.im_ia_v_reitynhu')} className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#D4AF37]/30 bg-[#080808] px-3 text-base text-white" />
              <GoldBtn type="submit" kind="dark" disabled={!name.trim() || name === p.name}>{t('ranked.zberehty')}</GoldBtn>
            </form>
          </GoldCard>
        </div>
      </div>

      {/* Сходи рангів */}
      <GoldCard>
        <h2 className="mb-4 text-lg font-extrabold">{t('ranked.ranhy')}</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6 lg:grid-cols-12">
          {TIERS.map((tx, i) => (
            <div key={tx.name} className={cx('rounded-2xl p-2 text-center', i === tier && !title && 'bg-[#D4AF37]/15 ring-1 ring-[#D4AF37]')}>
              <div className="flex justify-center"><TierEmblem tier={i} size={44} /></div>
              <p className="mt-1 text-[10px] font-black" style={{ color: tx.color }}>{tx.name}</p>
              <p className="text-[10px] text-white/50">{tx.min}+</p>
            </div>
          ))}
          {TITLES.map(tx => (
            <div key={tx.name} className={cx('rounded-2xl p-2 text-center', title === tx.pos && 'bg-[#D4AF37]/15 ring-1 ring-[#D4AF37]')}>
              <div className="flex justify-center"><TierEmblem tier={8} title={tx.pos} size={44} /></div>
              <p className="mt-1 text-[10px] font-black leading-tight" style={{ color: tx.color }}>{tx.name}</p>
              <p className="text-[10px] text-white/50">{t('ranked.svit_2')}{tx.pos}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-white/55">{t('ranked.bronze_gold_lyshe_ai')}</p>
      </GoldCard>
    </div>
  );
}

export function achievements(me: Me) {
  const p = me.player;
  return [
    { t: t('ranked.pershyi_match'), d: t('ranked.zihrai_reitynhovyi_match'), ok: p.games >= 1 },
    { t: t('ranked.persha_peremoha'), d: t('ranked.vyhrai_reitynhovyi_match'), ok: p.wins >= 1 },
    { t: t('ranked.10_peremoh'), d: t('ranked.vyhrai_10_matchiv'), ok: p.wins >= 10 },
    { t: t('ranked.50_peremoh'), d: t('ranked.vyhrai_50_matchiv'), ok: p.wins >= 50 },
    { t: 'Silver', d: t('ranked.dosiahny_silver'), ok: me.peak_tier >= 1 },
    { t: 'Gold', d: t('ranked.dosiahny_gold'), ok: me.peak_tier >= 2 },
    { t: t('ranked.vidkryv_pvp'), d: t('ranked.dosiahny_platinum'), ok: me.peak_tier >= 3 },
    { t: t('ranked.dueliant'), d: t('ranked.zihrai_10_pvp_matchiv'), ok: p.pvp_games >= 10 },
    { t: 'Diamond', d: t('ranked.dosiahny_diamond'), ok: me.peak_tier >= 4 },
    { t: 'Master', d: t('ranked.dosiahny_master'), ok: me.peak_tier >= 5 },
    { t: 'Global', d: t('ranked.dosiahny_global'), ok: me.peak_tier >= 8 },
    { t: t('ranked.podium_svitu'), d: t('ranked.uviidy_v_top_3'), ok: !!me.position && me.position <= 3 || me.seasons.some(s => s.position <= 3) },
  ];
}

function Stat({ label, value, hint, small }: { label: string; value: string; hint?: string; small?: boolean }) {
  return <div className="rounded-2xl bg-[#080808] px-3 py-2"><p className="text-[10px] font-bold uppercase tracking-wider text-[#D4AF37]">{label}</p><p className={cx('font-black', small ? 'break-words text-[13px] leading-7' : 'text-xl')}>{value}</p>{hint && <p className="text-[10px] text-white/50">{hint}</p>}</div>;
}

function OpponentCard({ o, me }: { o: Opponent; me?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      {o.is_bot
        ? <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[#D4AF37]/40 bg-[#080808] text-xs font-black text-[#F5D77A]">AI</span>
        : <TierEmblem tier={o.tier} size={48} />}
      <div className="min-w-0">
        <p className="truncate font-extrabold">{o.name}{me && t('ranked.ty')}</p>
        <p className="text-xs text-white/60">{o.is_bot ? <span className="rounded bg-[#D4AF37] px-1.5 font-black text-black">BOT</span> : <TierName tier={o.tier} />} · {o.elo} ELO{o.games != null && !o.is_bot ? t('ranked.matchiv', { count: o.games }) : ''}</p>
      </div>
    </div>
  );
}

// ============================ ПОШУК СУПЕРНИКА ============================
function Search({ onMatch, onExit }: { onMatch: (id: string) => void; onExit: () => void }) {
  const [q, setQ] = useState<QueueState | null>(null);
  const [err, setErr] = useState('');
  const [pending, setPending] = useState<MatchState | null>(null);
  const [offset, setOffset] = useState(0);
  const [now, setNow] = useState(Date.now());
  const alive = useRef(true);
  const pendingRef = useRef<MatchState | null>(null);

  useEffect(() => {
    alive.current = true;
    ranked.join().then(setQ).catch(e => setErr(rankedError(e)));
    const tx = setInterval(async () => {
      setNow(Date.now());
      try {
        if (pendingRef.current) {
          const s = await ranked.state(pendingRef.current.match_id);
          if (!alive.current) return;
          if (s.status === 'active') { onMatch(s.match_id); return; }
          if (s.status === 'cancelled') { pendingRef.current = null; setPending(null); }
          else { pendingRef.current = s; setPending(s); return; }
        }
        const r = await ranked.poll();
        if (alive.current) setQ(r);
      } catch (e) { if (alive.current) setErr(rankedError(e)); }
    }, 2500);
    return () => { alive.current = false; clearInterval(tx); };
  }, []);

  const cancel = async () => { alive.current = false; try { await ranked.leave(); } catch { /* */ } onExit(); };
  const accept = async (ok: boolean) => {
    if (!q?.match_id) return;
    try {
      const s = await ranked.accept(q.match_id, ok);
      setOffset(new Date(s.server_now ?? Date.now()).getTime() - Date.now());
      if (!ok) { await ranked.leave(); onExit(); return; }
      if (s.status === 'active') { onMatch(s.match_id); return; }
      pendingRef.current = s; setPending(s);
    } catch (e) { setErr(rankedError(e)); }
  };

  const left = q?.accept_until ? Math.max(0, Math.ceil((new Date(q.accept_until).getTime() - now - offset) / 1000)) : 0;

  return (
    <div className="mx-auto max-w-xl space-y-5 text-center">
      <p className="text-sm font-bold tracking-[.25em] text-[#D4AF37]">RANKED · PvP</p>
      {err && <p className="rounded-2xl border border-red-400/40 bg-red-500/10 p-3 text-red-200">{err}</p>}
      {(!q || q.state === 'searching' || q.state === 'idle') && !pending && (
        <GoldCard glow>
          <div className="rk-pulse mx-auto grid h-28 w-28 place-items-center rounded-full border-2 border-[#D4AF37] bg-[#080808]">
            <span className="text-3xl font-black text-[#F5D77A] tabular-nums">{q?.waited ?? 0}s</span>
          </div>
          <p className="mt-5 text-2xl font-extrabold">{t('ranked.shukaiemo_supernyka')}</p>
          <p className="mt-1 text-white/65">{t('ranked.diapazon_poshuku')}{q?.range ?? 100}  {t('ranked.elo_rozshyriuietsia_z_chasom')}</p>
          <p className="mt-3 text-sm text-white/50">{t('ranked.my_nikoly_ne_pidstavliaiemo')}</p>
          <GoldBtn kind="dark" className="mt-5" onClick={cancel}>{t('ranked.skasuvaty_poshuk')}</GoldBtn>
        </GoldCard>
      )}
      {q?.state === 'found' && q.opponent && !pending && (
        <GoldCard glow className="border-[#F5D77A]">
          <p className="text-2xl font-black text-[#F5D77A]">{t('ranked.supernyka_znaideno')}</p>
          <div className="my-5 flex justify-center"><OpponentCard o={q.opponent} /></div>
          {q.opponent.games != null && <p className="text-sm text-white/60">{t('ranked.peremoh')} {q.opponent.games ? Math.round(((q.opponent.wins ?? 0) / q.opponent.games) * 100) : 0}%</p>}
          <p className="mt-2 text-white/70">{t('ranked.pidtverdy_za')} <b className="text-[#F5D77A]">{left}  {t('ranked.s')}</b></p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <GoldBtn kind="dark" onClick={() => accept(false)}>{t('ranked.vidkhylyty')}</GoldBtn>
            <GoldBtn onClick={() => accept(true)}>{t('ranked.pryiniaty')}</GoldBtn>
          </div>
        </GoldCard>
      )}
      {pending && (
        <GoldCard glow>
          <p className="text-xl font-extrabold">{t('ranked.ty_pryiniav_match')}</p>
          <p className="mt-2 text-white/65">{t('ranked.chekaiemo_pidtverdzhennia_vid')} {pending.opponent.name}…</p>
        </GoldCard>
      )}
    </div>
  );
}

// ================================ МАТЧ ================================
function MatchFlow({ id, onExit }: { id: string; onExit: () => void }) {
  const [s, setS] = useState<MatchState | null>(null);
  const [err, setErr] = useState('');
  const [offset, setOffset] = useState(0);
  const awarded = useRef(false);

  const apply = (st: MatchState) => {
    setOffset(new Date(st.server_now).getTime() - Date.now());
    setS(st);
    if (st.status === 'finished' && st.me && !awarded.current) {
      awarded.current = true;
      awardMatchXp(st.me.correct, st.n, st.result, st.mode === 'bot' ? t('ranked.ranked_z_ai') : `Ranked PvP vs ${st.opponent.name}`);
    }
  };
  const refresh = () => ranked.state(id).then(apply).catch(e => setErr(rankedError(e)));
  useEffect(() => { refresh(); }, [id]);

  // Опитування: чекаємо старту матчу або результату суперника
  useEffect(() => {
    if (!s) return;
    const waiting = (s.status === 'active' && (s.submitted || !s.questions)) || s.status === 'pending';
    if (!waiting) return;
    const tx = setInterval(refresh, 2500);
    return () => clearInterval(tx);
  }, [s?.status, s?.submitted, !!s?.questions]);

  if (err) return <GoldCard className="mx-auto max-w-xl"><p className="text-red-200">{err}</p><GoldBtn kind="dark" className="mt-4" onClick={onExit}>{t('ranked.nazad')}</GoldBtn></GoldCard>;
  if (!s) return <p className="mt-10 text-center text-white/60">{t('ranked.zavantazhennia_matchu')}</p>;
  if (s.status === 'cancelled') return <GoldCard className="mx-auto max-w-xl text-center"><p className="text-xl font-extrabold">{t('ranked.match_skasovano')}</p><p className="mt-1 text-white/65">{t('ranked.reitynh_ne_zminyvsia')}</p><GoldBtn className="mt-4" onClick={onExit}>{t('ranked.do_ranked')}</GoldBtn></GoldCard>;
  if (s.status === 'finished') return <Result s={s} onExit={onExit} />;
  if (s.status === 'active' && s.questions && !s.submitted) {
    return <Play s={s} offset={offset} onDone={async answers => {
      try { apply(await ranked.submit(s.match_id, answers)); } catch (e) { setErr(rankedError(e)); }
    }} />;
  }
  const startsIn = s.started_at ? Math.max(0, Math.ceil((new Date(s.started_at).getTime() - Date.now() - offset) / 1000)) : 0;
  return (
    <GoldCard glow className="mx-auto max-w-xl text-center">
      <div className="flex justify-center"><OpponentCard o={s.opponent} /></div>
      <p className="mt-5 text-2xl font-extrabold">{s.submitted ? t('ranked.vidpovidi_zdano') : s.status === 'pending' ? t('ranked.chekaiemo_pidtverdzhennia') : t('ranked.start_cherez', { startsIn: startsIn })}</p>
      {s.submitted && <p className="mt-1 text-white/65">{t('ranked.chekaiemo_poky')} {s.opponent.name}  {t('ranked.zavershyt_iakshcho_supernyk_ne')}</p>}
    </GoldCard>
  );
}

function Play({ s, offset, onDone }: { s: MatchState; offset: number; onDone: (answers: string[]) => void }) {
  const qs = s.questions!;
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<string[]>(() => qs.map(() => ''));
  const [val, setVal] = useState('');
  const [picked, setPicked] = useState<number[]>([]);
  const [now, setNow] = useState(Date.now());
  const sent = useRef(false);
  const end = new Date(s.started_at!).getTime() + s.time_limit_ms;
  const left = Math.max(0, Math.round((end - now - offset) / 1000));
  const q = qs[i];

  const finish = (a: string[]) => { if (sent.current) return; sent.current = true; stopSpeak(); onDone(a); };
  useEffect(() => { const tx = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(tx); }, []);
  useEffect(() => { if (left <= 0) finish(answers); }, [left]);
  useEffect(() => { setVal(''); setPicked([]); stopSpeak(); }, [i]);

  const commit = (v: string) => {
    const a = answers.slice(); a[i] = v; setAnswers(a);
    if (i + 1 >= qs.length) finish(a); else setI(i + 1);
  };
  const play = () => {
    const text = decodeAudio(q.audio);
    if (text.includes('\n')) speakLines(text.split('\n').map(l => { const k = l.indexOf(': '); return { s: l.slice(0, k), en: l.slice(k + 2) }; }), () => undefined, 0.9);
    else speak(text, { rate: 0.85 });
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <OpponentCard o={s.opponent} />
        <div className={cx('shrink-0 rounded-2xl border px-4 py-2 text-center', left <= 15 ? 'border-red-400 text-red-200' : 'border-[#D4AF37]/50 text-[#F5D77A]')}>
          <p className="text-[10px] font-bold tracking-widest">{t('ranked.chas')}</p>
          <p className="text-2xl font-black tabular-nums">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p>
        </div>
      </div>
      <div className="mb-4 flex gap-1.5">{qs.map((_, k) => <span key={k} className={cx('h-1.5 flex-1 rounded-full', k < i ? 'bg-[#D4AF37]' : k === i ? 'bg-[#F5D77A]' : 'bg-white/15')} />)}</div>
      <GoldCard glow>
        <p className="text-xs font-bold tracking-widest text-[#D4AF37]">{kindLabel(q.kind).toUpperCase()} · {i + 1}/{qs.length}</p>
        {q.audio && <GoldBtn kind="dark" className="mt-3" onClick={play}>{t('ranked.proslukhaty')}</GoldBtn>}
        {q.context && q.kind === 'reading' && <p className="mt-3 max-h-48 overflow-y-auto rounded-2xl bg-[#080808] p-3 text-sm leading-relaxed text-white/85">{q.context}</p>}
        {q.context && q.kind === 'listening' && <p className="mt-2 text-sm text-white/55">{rqContext(q.context)}</p>}
        <p className={cx('mt-3 text-xl font-extrabold leading-snug sm:text-2xl', q.kind === 'error' && 'text-red-200 line-through decoration-2')}>{rqPrompt(q.prompt, q.kind)}</p>
        <p className="mt-1 text-sm text-white/55">{q.format === 'order' ? t('ranked.sklady_rechennia_anhliiskoiu') : q.kind === 'translation' ? t('ranked.pereklady_anhliiskoiu') : q.kind === 'error' ? t('ranked.napyshy_pravylne_rechennia') : q.format === 'text' ? t('ranked.vpyshy_vidpovid') : ''}</p>

        {q.format === 'choice' && (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {(q.options ?? []).map(o => (
              <button key={o} onClick={() => commit(o)} className="min-h-12 rounded-2xl border border-[#D4AF37]/30 bg-[#080808] px-4 py-2 text-left font-semibold transition hover:border-[#F5D77A] hover:bg-[#D4AF37]/10">{rqOption(o)}</button>
            ))}
          </div>
        )}
        {q.format === 'text' && (
          <form className="mt-4" onSubmit={e => { e.preventDefault(); if (val.trim()) commit(val); }}>
            <input autoFocus value={val} onChange={e => setVal(e.target.value)} autoCapitalize="off" autoCorrect="off" spellCheck={false} autoComplete="off" aria-label={t('ranked.vidpovid')}
              className="min-h-12 w-full rounded-2xl border border-[#D4AF37]/40 bg-[#080808] px-4 text-base text-white outline-none focus:border-[#F5D77A]" />
            <div className="mt-3 flex gap-2"><GoldBtn type="submit" disabled={!val.trim()}>{t('ranked.dali')}</GoldBtn><GoldBtn kind="ghost" onClick={() => commit('')}>{t('ranked.propustyty')}</GoldBtn></div>
          </form>
        )}
        {q.format === 'order' && (
          <div className="mt-4">
            <div className="mb-3 flex min-h-14 flex-wrap gap-2 rounded-2xl border border-dashed border-[#D4AF37]/40 p-2">
              {picked.map((w, k) => <button key={k} onClick={() => setPicked(p => p.filter((_, j) => j !== k))} className="min-h-10 rounded-xl bg-[#D4AF37] px-3 font-bold text-black">{(q.options ?? [])[w]}</button>)}
            </div>
            <div className="flex flex-wrap gap-2">
              {(q.options ?? []).map((w, k) => <button key={k} disabled={picked.includes(k)} onClick={() => setPicked(p => [...p, k])} className="min-h-10 rounded-xl border border-[#D4AF37]/30 bg-[#080808] px-3 font-semibold disabled:opacity-20">{w}</button>)}
            </div>
            <div className="mt-3 flex gap-2"><GoldBtn disabled={picked.length !== (q.options ?? []).length} onClick={() => commit(picked.map(k => (q.options ?? [])[k]).join(' '))}>{t('ranked.dali')}</GoldBtn><GoldBtn kind="ghost" onClick={() => commit('')}>{t('ranked.propustyty')}</GoldBtn></div>
          </div>
        )}
      </GoldCard>
      <p className="mt-3 text-center text-xs text-white/45">{t('ranked.otsiniuietsia_pravylnist_i_shvydkist')}</p>
    </div>
  );
}

function Result({ s, onExit }: { s: MatchState; onExit: () => void }) {
  const me = s.me!, them = s.them!;
  const win = s.result === 'win', draw = s.result === 'draw';
  const after = me.elo_before + me.delta;
  const crossed = tierOf(after) !== tierOf(me.elo_before);
  const acc = Math.round((me.correct / s.n) * 100);
  const sec = (ms: number) => t('ranked.s_2', { v0: Math.round(ms / 1000) });
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <GoldCard glow className={cx('rk-shine text-center', win && 'border-[#F5D77A]')}>
        <p className="text-sm font-bold tracking-[.3em] text-[#D4AF37]">{s.mode === 'bot' ? 'RANKED · AI' : 'RANKED · PvP'}</p>
        <p className={cx('mt-1 text-5xl font-black', win ? 'text-[#F5D77A]' : draw ? 'text-white' : 'text-red-300')}>{win ? t('ranked.peremoha') : draw ? t('ranked.nichyia') : t('ranked.porazka')}</p>
        <p className={cx('mt-2 text-3xl font-black tabular-nums', me.delta > 0 ? 'text-[#F5D77A]' : me.delta < 0 ? 'text-red-300' : 'text-white/70')}>{me.delta > 0 ? '+' : ''}{me.delta} ELO</p>
        <p className="text-white/65">{me.elo_before} → {after} · +{me.correct * 2 + (win ? 10 : 0)} XP</p>
        {crossed && (tierOf(after) > tierOf(me.elo_before) ? (
          <div className="relative mt-5 overflow-hidden rounded-2xl border border-[#F5D77A]/60 bg-[#D4AF37]/10 py-5">
            <div className="fx-rays pointer-events-none absolute inset-0 opacity-60" aria-hidden />
            <p className="relative text-xs font-black uppercase tracking-[.35em] text-[#F5D77A]">{t('ranked.pidvyshchennia_ranhu')}</p>
            <div className="fx-levelup relative mt-2 flex items-center justify-center gap-3"><TierEmblem tier={tierOf(after)} size={72} /><p className="font-display text-2xl font-black"><TierName tier={tierOf(after)} /></p></div>
            <p className="relative mt-1 text-sm text-white/70">{t('ranked.vidkryto_novu_ramku_avatara')}</p>
          </div>
        ) : (
          <div className="mt-4 flex items-center justify-center gap-3 opacity-80"><TierEmblem tier={tierOf(after)} size={48} /><p className="font-bold">{t('ranked.ranh_znyzheno')} <TierName tier={tierOf(after)} /></p></div>
        ))}
        {s.flags.some(f => f.includes('too_fast')) && <p className="mt-3 text-sm text-red-200">{t('ranked.vidpovidi_nadiishly_nemozhlyvo_shvydko')}</p>}
        {s.flags.includes('repeat_pair') && <p className="mt-3 text-sm text-white/60">{t('ranked.povtornyi_match_z_tym')}</p>}
      </GoldCard>

      <GoldCard>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
          <p className="font-extrabold">{t('ranked.ty_2')}</p><span /><p className="truncate font-extrabold">{s.opponent.name} {s.opponent.is_bot && <span className="rounded bg-[#D4AF37] px-1 text-[10px] font-black text-black">BOT</span>}</p>
          {[[t('ranked.pravylno'), `${me.correct}/${s.n}`, `${them.correct}/${s.n}`], [t('ranked.tochnist'), `${acc}%`, `${Math.round((them.correct / s.n) * 100)}%`], [t('ranked.baly'), me.points, them.points], [t('ranked.chas_2'), sec(me.time_ms), sec(them.time_ms)],
            ...(them.delta != null ? [['ELO', `${me.delta > 0 ? '+' : ''}${me.delta}`, `${them.delta > 0 ? '+' : ''}${them.delta}`]] : [])].map(([l, a, b]) => (
            <Fragment key={String(l)}><p className="text-2xl font-black tabular-nums text-[#F5D77A]">{a}</p><p className="text-xs font-bold uppercase tracking-wider text-white/50">{l}</p><p className="text-2xl font-black tabular-nums">{b}</p></Fragment>
          ))}
        </div>
      </GoldCard>

      {s.review && (
        <GoldCard>
          <h2 className="mb-3 text-lg font-extrabold">{t('ranked.rozbir_vidpovidei')}</h2>
          <ol className="space-y-3">{s.review.map((r, k) => (
            <li key={k} className={cx('rounded-2xl border p-3', r.ok ? 'border-[#D4AF37]/30' : 'border-red-400/40 bg-red-500/5')}>
              <p className="text-xs font-bold text-[#D4AF37]">{k + 1}. {kindLabel(r.kind)}</p>
              <p className="font-semibold">{rqPrompt(r.prompt, r.kind)}</p>
              <p className="mt-1 text-sm">{r.ok ? <span className="text-[#F5D77A]">✓ {rqOption(r.given)}</span> : <><span className="text-red-300">✗ {(r.given && rqOption(r.given)) || t('ranked.bez_vidpovidi')}</span> · <span className="text-[#F5D77A]">{t('ranked.pravylno_2')} {rqOption(r.right)}</span></>}</p>
              {!r.ok && r.explanation && <p className="mt-1 text-sm text-white/65">{rqExplain(r.explanation)}</p>}
            </li>
          ))}</ol>
        </GoldCard>
      )}
      <div className="flex flex-wrap justify-center gap-3"><GoldBtn onClick={onExit}>{t('ranked.do_ranked')}</GoldBtn><a href="/world"><GoldBtn kind="dark">WORLD RANKING</GoldBtn></a></div>
    </div>
  );
}

// ============================ PRACTICE MODE ============================
const P_LEVELS: [string, string, number][] = [['easy', t('ranked.lehko_a0'), 0.45], ['medium', t('ranked.seredno_a0_a1'), 0.6], ['hard', t('ranked.skladno_a1'), 0.75]];
const P_KINDS: [string, string][] = [['mixed', t('ranked.zmishanyi')], ['choice', t('ranked.vybir_vidpovidi')], ['gap', t('ranked.propusky')], ['order', t('ranked.skladannia_rechen')], ['translate', t('ranked.pereklad')], ['fix', t('ranked.vypravlennia_pomylok')], ['vocab', t('ranked.slovnyk')]];

function PracticeMode({ onExit }: { onExit: () => void }) {
  const [lvl, setLvl] = useState('medium');
  const [kind, setKind] = useState('mixed');
  const [run, setRun] = useState(0);
  const [items, setItems] = useState<Item[] | null>(null);
  const [res, setRes] = useState<{ me: number; bot: number; n: number } | null>(null);

  const build = () => {
    const pool = allExercises().filter(e => (lvl === 'easy' ? e.level === 'A0' : lvl === 'hard' ? e.level !== 'A0' : true));
    const ex = kind === 'vocab' ? vocabQuiz(10, lvl === 'easy' ? 'A0' : undefined)
      : shuffle(kind === 'mixed' ? [...pool, ...vocabQuiz(15)] : pool.filter(e => e.t === kind)).slice(0, 10);
    setItems(ex); setRes(null); setRun(r => r + 1);
  };
  const botAcc = P_LEVELS.find(l => l[0] === lvl)![2];
  const botScore = useMemo(() => (items ? items.filter(() => Math.random() < botAcc).length : 0), [items, run]);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div><p className="text-sm font-bold tracking-[.25em] text-[#D4AF37]">PRACTICE MODE</p><h1 className="text-3xl font-black">{t('ranked.trenuvannia_z_ai')}</h1></div>
        <GoldBtn kind="dark" onClick={() => { setItems(null); onExit(); }}>{t('ranked.nazad_2')}</GoldBtn>
      </div>
      <p className="mb-4 text-sm text-white/60">{t('ranked.nereitynhovyi_rezhym_elo_ne')} <span className="rounded bg-[#D4AF37] px-1 text-[10px] font-black text-black">AI BOT</span>{t('ranked.pislia_kozhnoi_vidpovidi_poiasnennia')}</p>
      {!items ? (
        <GoldCard>
          <p className="mb-2 font-bold">{t('ranked.skladnist')}</p>
          <div className="mb-4 flex flex-wrap gap-2">{P_LEVELS.map(([k, l]) => <button key={k} onClick={() => setLvl(k)} className={cx('min-h-11 rounded-xl px-4 text-sm font-bold', lvl === k ? 'bg-[#D4AF37] text-black' : 'border border-[#D4AF37]/30')}>{l}</button>)}</div>
          <p className="mb-2 font-bold">{t('ranked.typ_zavdan')}</p>
          <div className="mb-5 flex flex-wrap gap-2">{P_KINDS.map(([k, l]) => <button key={k} onClick={() => setKind(k)} className={cx('min-h-11 rounded-xl px-4 text-sm font-bold', kind === k ? 'bg-[#D4AF37] text-black' : 'border border-[#D4AF37]/30')}>{l}</button>)}</div>
          <GoldBtn onClick={build}>{t('ranked.pochaty_trenuvannia')}</GoldBtn>
        </GoldCard>
      ) : (
        <div className="space-y-4">
          {/* Runner у світлій картці для читабельності вправ */}
          <div className="rounded-3xl bg-white p-5 text-slate-900">
            <Runner key={run} items={items} onFinish={(s, n) => { setRes({ me: s, bot: botScore, n }); awardMatchXp(s, n, null, t('ranked.practice_z_ai')); }}
              onExit={build} finishLabel={t('ranked.shche_odne_trenuvannia')} />
          </div>
          {res && (
            <GoldCard glow className="text-center">
              <p className="text-2xl font-black text-[#F5D77A]">{res.me > res.bot ? t('ranked.ty_peremih_ai') : res.me === res.bot ? t('ranked.nichyia_z_ai') : t('ranked.ai_tsoho_razu_sylnishyi')}</p>
              <p className="mt-1 text-white/70">{t('ranked.ty_3')} {res.me}/{res.n} · AI BOT: {res.bot}/{res.n}  {t('ranked.elo_ne_zminiuietsia')}</p>
              <GoldBtn kind="dark" className="mt-3" onClick={() => setItems(null)}>{t('ranked.zminyty_nalashtuvannia')}</GoldBtn>
            </GoldCard>
          )}
        </div>
      )}
    </div>
  );
}

