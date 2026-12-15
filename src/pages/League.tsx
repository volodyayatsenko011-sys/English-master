import { useEffect, useState } from 'react';
import { useCloud } from '../lib/cloud';
import { useData, setSettings } from '../lib/store';
import { LEAGUES, PROMOTE, DEMOTE, MIN_FOR_DEMOTE, weekEnd, weekXp, displayName, loadLeague, loadAllTime, publishStats, type Row, type PlayerRow } from '../lib/league';
import { Card, Btn, Tabs, Empty } from '../components/ui';
import { cx } from '../lib/util';
import { t } from '../i18n';

function useCountdown() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const tx = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(tx); }, []);
  const ms = Math.max(0, weekEnd().getTime() - now);
  const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60;
  return d > 0 ? t('league.dn_hod', { d: d, h: h }) : t('league.hod_khv', { h: h, m: m });
}

/** Унікальна емблема кожної ліги: форма ускладнюється з кожним рівнем. */
const SHAPES = [
  'M24 4 40 10v12c0 10-7 18-16 22C15 40 8 32 8 22V10z',                          // щит
  'M24 3 41 9v13c0 11-7.6 19-17 23C14.6 41 7 33 7 22V9zM2 14l5 2v9l-5-3zM46 14l-5 2v9l5-3z', // щит з крилами
  'M8 36 6 14l10 8 8-14 8 14 10-8-2 22z',                                           // корона
  'M24 2 44 16 37 44H11L4 16z',                                                      // п'ятикутний кристал
  'M12 6h24l10 12-22 28L2 18z',                                                      // діамант
];
export function Shield({ i, size = 56, glow }: { i: number; size?: number; glow?: boolean }) {
  const L = LEAGUES[i];
  const id = `lg${i}`;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden className={glow ? 'fx-glow rounded-full' : undefined}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset=".45" stopColor={L.color} /><stop offset="1" stopColor="#000" stopOpacity=".55" /></linearGradient></defs>
      <path d={SHAPES[i]} fill={L.color} />
      <path d={SHAPES[i]} fill={`url(#${id})`} stroke="#F5D77A" strokeOpacity=".6" strokeWidth="1" />
      {i === 4 && <path d="M12 6l6 12h12l6-12M2 18h44M18 18l6 28 6-28" fill="none" stroke="#fff" strokeOpacity=".5" />}
      <text x="24" y={i === 2 ? 31 : 28} textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff" fontFamily="Exo 2, sans-serif">{['I', 'II', 'III', 'IV', 'V'][i]}</text>
    </svg>
  );
}

export function League() {
  const c = useCloud();
  const d = useData();
  const [tab, setTab] = useState<'week' | 'all'>('week');
  const [data, setData] = useState<{ league: number; rows: Row[] } | null>(null);
  const [all, setAll] = useState<PlayerRow[] | null>(null);
  const [err, setErr] = useState('');
  const [name, setName] = useState(d.settings.name);
  const left = useCountdown();

  const refresh = () => {
    setErr('');
    loadLeague().then(setData).catch(e => setErr(e instanceof Error ? e.message : t('league.ne_vdalosia_zavantazhyty_reitynh')));
    loadAllTime().then(setAll).catch(() => undefined);
  };
  useEffect(() => { if (c.user?.id) refresh(); }, [c.user?.id]);

  if (!c.enabled) return <Empty title={t('league.reitynh_nedostupnyi')} text={t('league.khmaru_shche_ne_pidkliucheno')} />;
  if (!c.user) {
    return (
      <div>
        <section className="clip-hud hud-grid relative mb-6 overflow-hidden border border-[#D4AF37]/40 bg-gradient-to-br from-[#1c1505] to-[#080808] p-6">
          <p className="text-xs font-bold uppercase tracking-[.3em] text-[#D4AF37]">{t('league.tyzhnevi_lihy')}</p>
          <h1 className="font-display text-4xl font-black">{t('league.lihy')}</h1>
          <p className="mt-1 max-w-2xl text-white/65">{t('league.intro', { n: PROMOTE })}</p>
          <ol className="mt-5 grid grid-cols-5 gap-1">{LEAGUES.map((x, i) => <li key={i} className="flex flex-col items-center text-center"><Shield i={i} size={52} /><span className="mt-1 w-full truncate text-[9px] font-bold text-white/60 sm:text-[11px]">{x.name}</span></li>)}</ol>
        </section>
        <Empty title={t('league.uviidy_shchob_zmahatysia')} text={t('league.reitynh_dostupnyi_dlia_zareiestrovanykh')} action={<a href="/progress"><Btn>{t('league.uviity_abo_zareiestruvatysia')}</Btn></a>} />
      </div>
    );
  }

  const myId = c.user.id;
  const rows = data?.rows ?? [];
  const n = rows.length;
  const L = data ? LEAGUES[data.league] : LEAGUES[0];
  const myRank = rows.findIndex(r => r.user_id === myId) + 1;
  const zone = (rank: number, xp: number) =>
    data && rank <= PROMOTE && xp > 0 && data.league < LEAGUES.length - 1 ? 'up' :
    data && n >= MIN_FOR_DEMOTE && rank > n - DEMOTE && data.league > 0 ? 'down' : '';

  return (
    <div>
      <section className="clip-hud hud-grid relative mb-6 overflow-hidden border border-[#D4AF37]/40 bg-gradient-to-br from-[#1c1505] to-[#080808] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 rounded-full blur-3xl" style={{ background: `${L.color}33` }} />
        <div className="relative flex flex-wrap items-center gap-5">
          {data && <span className="fx-spin-in"><Shield i={data.league} size={96} glow /></span>}
          <div className="min-w-[11rem] flex-1">
            <p className="text-xs font-bold uppercase tracking-[.3em] text-[#D4AF37]">{t('league.liha_tyzhnia')}</p>
            <h1 className="font-display text-4xl font-black">{data ? t('league.liha', { name: L.name }) : t('league.zavantazhennia')}</h1>
            <p className="mt-1 text-white/70">{t('league.sezon_zavershytsia_cherez')} <b className="text-[#F5D77A]">{left}</b></p>
          </div>
          <div className="flex w-full items-center justify-between gap-4 rounded-2xl border border-white/10 bg-black/40 px-5 py-3 sm:block sm:w-auto sm:text-center">
            <p className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37]">{t('league.tvoie_mistse')}<span className="block text-sm font-normal normal-case tracking-normal text-white/70">{weekXp(d)}  {t('league.xp_za_tyzhden')}</span></p>
            <p className="font-display text-4xl font-black">{myRank ? `#${myRank}` : '—'}</p>
          </div>
        </div>
        {/* Драбина ліг з анімованим прогресом */}
        <div className="relative mt-6">
          <div className="absolute left-[10%] right-[10%] top-6 h-1 rounded-full bg-white/10" />
          {data && <div className="fx-bar absolute left-[10%] top-6 h-1 rounded-full bg-gradient-to-r from-[#8C6D1A] to-[#F5D77A]" style={{ width: `${(data.league / (LEAGUES.length - 1)) * 80}%` }} />}
          <ol className="relative grid grid-cols-5">{LEAGUES.map((x, i) => {
            const on = data?.league === i, past = data ? i < data.league : false;
            return (
              <li key={i} className={cx('flex flex-col items-center text-center', !on && !past && 'opacity-45')}>
                <Shield i={i} size={on ? 52 : 44} />
                <span className={cx('mt-1 w-full truncate text-[9px] font-bold sm:text-[11px]', on ? 'text-[#F5D77A]' : 'text-white/60')}>{x.name}</span>
              </li>
            );
          })}</ol>
        </div>
        {data && myRank > 0 && (
          <p className="relative mt-4 text-center text-sm text-white/70">
            {zone(myRank, weekXp(d)) === 'up' ? <>{t('league.ty_v_zoni_pidvyshchennia')}</> :
             zone(myRank, weekXp(d)) === 'down' ? <>{t('league.ty_v_zoni_ponyzhennia')}</> :
             data.league < LEAGUES.length - 1 ? <>{t('league.top_move_to', { n: PROMOTE, name: LEAGUES[data.league + 1].name })}</> : <>{t('league.ty_u_naivyshchii_lizi')}</>}
          </p>
        )}
      </section>

      <Tabs value={tab} onChange={setTab} items={[['week', t('league.moia_liha')], ['all', t('league.za_ves_chas')]]} />
      {err && <p className="mb-4 rounded-2xl bg-rose-50 p-3 text-rose-900 dark:bg-rose-500/15 dark:text-rose-100">{err} <button className="font-bold underline" onClick={refresh}>{t('league.sprobuvaty_shche')}</button></p>}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card className="!p-0 overflow-hidden">
          {tab === 'week' ? (
            !data ? <p className="p-6 text-slate-500">{t('league.zavantazhennia_reitynhu')}</p> :
            n === 0 ? <p className="p-6 text-slate-500">{t('league.u_lizi_poky_nikoho')}</p> : (
              <ol>
                {rows.map((r, i) => {
                  const rank = i + 1, z = zone(rank, r.xp), me = r.user_id === myId;
                  return (
                    <li key={r.user_id}>
                      {z === 'down' && rank === n - DEMOTE + 1 && <Divider tone="down" text={t('league.zona_ponyzhennia')} />}
                      <div className={cx('flex items-center gap-3 px-5 py-3', me && 'bg-[#D4AF37]/12 shadow-[inset_3px_0_0_#D4AF37]')}>
                        <span className={cx('w-8 shrink-0 text-center text-lg font-black', rank === 1 ? 'text-[#F5D77A]' : rank === 2 ? 'text-slate-300' : rank === 3 ? 'text-[#c2783f]' : 'text-white/40')}>{rank}</span>
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#F5D77A] to-[#B8962B] font-bold text-black">{r.name.slice(0, 1).toUpperCase()}</span>
                        <span className="min-w-0 flex-1 truncate font-semibold">{r.name}{me && <span className="text-[#F5D77A]">  {t('league.ty')}</span>}</span>
                        <span className="shrink-0 font-bold tabular-nums">{r.xp} XP</span>
                      </div>
                      {z === 'up' && rank === Math.min(PROMOTE, n) && <Divider tone="up" text={t('league.zona_pidvyshchennia', { name: LEAGUES[data.league + 1].name })} />}
                    </li>
                  );
                })}
              </ol>
            )
          ) : (
            !all ? <p className="p-6 text-slate-500">{t('league.zavantazhennia')}</p> : (
              <ol>{all.map((p, i) => (
                <li key={p.user_id} className={cx('flex items-center gap-3 border-b border-slate-100 px-5 py-3 last:border-0 dark:border-white/10', p.user_id === myId && 'bg-[#D4AF37]/12 shadow-[inset_3px_0_0_#D4AF37]')}>
                  <span className="w-8 shrink-0 text-center text-lg font-black text-slate-500">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate font-semibold">{p.name}{p.user_id === myId && <span className="text-[#F5D77A]">  {t('league.ty')}</span>}</span>
                  <span className="shrink-0 text-sm text-slate-500">🔥 {p.streak}</span>
                  <span className="w-24 shrink-0 text-right font-bold tabular-nums">{p.total_xp} XP</span>
                </li>
              ))}</ol>
            )
          )}
        </Card>

        <div className="space-y-6">
          <Card>
            <h2 className="mb-1 text-lg font-bold">{t('league.im_ia_v_reitynhu')}</h2>
            <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">{t('league.ioho_bachat_inshi_uchni')}</p>
            <form className="flex gap-2" onSubmit={e => { e.preventDefault(); setSettings({ name: name.trim().slice(0, 30) }); setTimeout(() => publishStats().then(refresh).catch(() => undefined), 300); }}>
              <input value={name} onChange={e => setName(e.target.value)} maxLength={30} placeholder={displayName(d, c.user.email)} aria-label={t('league.im_ia_v_reitynhu')}
                className="min-h-11 min-w-0 flex-1 rounded-2xl border-2 border-slate-200 bg-white px-4 text-base outline-none focus:border-violet-500 dark:border-white/10 dark:bg-white/5" />
              <Btn type="submit" disabled={!name.trim()}>{t('league.zberehty')}</Btn>
            </form>
          </Card>
          <Card>
            <h2 className="mb-2 text-lg font-bold">{t('league.iak_pratsiuie_liha')}</h2>
            <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
              <li>{t('league.xp_2_za_pravylnu')}</li>
              <li>{t('league.tyzhden_tryvaie_z_ponedilka')}</li>
              <li>{t('league.rule_up', { n: PROMOTE })}</li>
              <li>{t('league.rule_down', { n: DEMOTE, min: MIN_FOR_DEMOTE })}</li>
              <li>{t('league.lihy_2')} {LEAGUES.map(l => l.name).join(' → ')}.</li>
            </ul>
            <Btn kind="soft" className="mt-4" onClick={refresh}>{t('league.onovyty_reitynh')}</Btn>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Divider({ tone, text }: { tone: 'up' | 'down'; text: string }) {
  return <div className={cx('px-5 py-1.5 text-center text-xs font-bold uppercase', tone === 'up' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300')}>{text}</div>;
}
