import { useState } from 'react';
import { useData, setSettings, store, isLearned } from '../lib/store';
import { courseStats, currentLevel, levelStats, weakTopics, streak, wordStats, totalXp, totalEx, nextLessons, topicAccuracy } from '../lib/progress';
import { LESSONS } from '../data/course';
import { GRAMMAR } from '../data/grammar';
import { wordById } from '../data/vocab';
import { Card, Btn, Pill, Bar, Ring, Empty } from '../components/ui';
import { Avatar, AVATARS, useRankedMe } from '../components/Player';
import { TierEmblem, TierName } from '../components/RankBadge';
import { TIERS, TITLES, kindLabel, winRate } from '../lib/ranked';
import { LEAGUES, currentLeague } from '../lib/league';
import { levelInfo, levelTitle, TROPHIES, RARITY } from '../lib/game';
import { useCloud } from '../lib/cloud';
import { CalendarCard } from './Home';
import { AccountCard } from '../components/Account';
import { RankedCard } from '../components/RankedCard';
import { overwriteCloud } from '../lib/cloud';
import { cx, fmtDate, pct } from '../lib/util';
import { t, locale } from '../i18n';
import { LangSwitch } from '../components/LangSwitch';

export function Profile() {
  const d = useData();
  const cs = courseStats(d);
  const ws = wordStats(d);
  const weak = weakTopics(d);
  const [confirm, setConfirm] = useState(false);
  const learned = Object.entries(d.words).filter(([, w]) => isLearned(w.box)).map(([id]) => wordById(id)).filter(Boolean);
  const practiced = GRAMMAR.map(tx => ({ t: tx, acc: topicAccuracy(d, tx.id) })).filter(x => x.acc != null);

  return (
    <div className="space-y-6">
      <ProfileBanner />
      <AvatarPicker />
      <AccountCard />
      <RankedCard />
      <TrophyShowcase />
      <MatchHistory />

      <div className="grid gap-4 md:grid-cols-[auto_minmax(0,1fr)]">
        <Card className="flex items-center gap-5">
          <Ring value={cs.pct} size={120} label={t('profile.kursu')} />
          <div>
            <p className="text-sm text-slate-500">{t('profile.potochnyi_riven')}</p>
            <p className="font-display text-4xl font-black text-[#F5D77A]">{currentLevel(d)}</p>
            <p className="text-sm text-slate-500">{t('profile.z')} {new Date(d.createdAt).toLocaleDateString(locale)}</p>
          </div>
        </Card>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {([[t('profile.urokiv_proideno'), `${cs.passed}/${cs.total}`], [t('profile.vyvcheno_sliv'), `${ws.learned}`], [t('profile.seriia_dniv'), `${streak(d)}`], [t('profile.usoho_xp'), `${totalXp(d)}`], [t('profile.vidpovidei_dano'), `${totalEx(d)}`], [t('profile.testiv_skladeno'), `${d.tests.length}`]] as const).map(([l, v]) => (
            <Card key={l} className="!p-4"><p className="text-xs font-semibold text-slate-500">{l}</p><p className="text-2xl font-extrabold tabular-nums">{v}</p></Card>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 text-xl font-bold">{t('profile.profil_i_nalashtuvannia')}</h2>
          <label className="block text-sm font-semibold">{t('profile.iak_do_tebe_zvertatysia')}<input value={d.settings.name} onChange={e => setSettings({ name: e.target.value.slice(0, 30) })} placeholder={t('profile.im_ia')}
              className="mt-1 min-h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base font-normal outline-none focus:border-violet-500 dark:border-white/10 dark:bg-white/5" />
          </label>
          <div className="mt-4"><p className="mb-1 text-sm font-semibold">{t('lang.label')}</p><LangSwitch full /><p className="mt-1 text-xs text-white/50">{t('lang.hint')}</p></div>
          <Setting label={t('profile.vymova')} value={d.settings.accent} items={[['en-GB', t('profile.brytanska')], ['en-US', t('profile.amerykanska')]]} onChange={v => setSettings({ accent: v as 'en-GB' })} />
          <Setting label={t('profile.tsil_na_den_xp')} value={String(d.settings.dailyGoal)} items={[['20', '20'], ['30', '30'], ['50', '50'], ['80', '80']]} onChange={v => setSettings({ dailyGoal: +v })} />
        </Card>

        <Card>
          <h2 className="mb-3 text-xl font-bold">{t('profile.rekomendatsii')}</h2>
          <ul className="space-y-2.5">
            {nextLessons(d, 2).map(l => <Rec key={l.id} href={`/lesson-${l.id}`} tag={t('profile.urok')} text={`${l.level} · ${l.title}`} />)}
            {weak.slice(0, 3).map(w => <Rec key={w.id} href={`/topic-${w.id}`} tag={t('profile.povtoryty')} text={t('profile.tochnist', { title: w.topic!.title, v1: Math.round(w.acc * 100) })} tone="amber" />)}
            {ws.due.length > 0 && <Rec href="/dict" tag={t('profile.slova')} text={t('profile.sliv_na_povtorennia', { count: ws.due.length })} tone="cyan" />}
            {!d.placement && <Rec href="/test-placement" tag={t('profile.test')} text={t('profile.vyznach_svii_riven')} />}
          </ul>
        </Card>
      </div>

      <Card>
        <h2 className="mb-4 text-xl font-bold">{t('profile.prohres_za_rivniamy')}</h2>
        <div className="space-y-3">{(['A0', 'A1'] as const).map(l => { const s = levelStats(d, l); return (
          <div key={l}><div className="mb-1 flex justify-between text-sm font-semibold"><span>{l}</span><span>{s.passed}/{s.total}  {t('profile.urokiv')} {s.pct}%</span></div><Bar value={s.pct} /></div>); })}
          <p className="text-sm text-slate-500">{t('profile.a2_c2_uroky_z')}</p>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 text-xl font-bold">{t('profile.proideni_uroky')}</h2>
          {Object.keys(d.lessons).length === 0 ? <p className="text-slate-500">{t('profile.shche_nemaie')}</p> : (
            <ul className="divide-y divide-slate-100 dark:divide-white/10">{LESSONS.filter(l => d.lessons[l.id]).map(l => { const r = d.lessons[l.id]; return (
              <li key={l.id} className="flex items-center justify-between gap-2 py-2"><a href={`/lesson-${l.id}`} className="min-w-0 font-semibold hover:underline">{l.level} · {l.title}</a><Pill tone={pct(r.score, r.total) >= 70 ? 'green' : 'amber'}>{r.score}/{r.total}</Pill></li>); })}</ul>
          )}
        </Card>
        <Card>
          <h2 className="mb-1 text-xl font-bold">{t('profile.tochnist_za_temamy')}</h2>
          <p className="mb-3 text-sm text-slate-500">{t('profile.slabki_temy_tochnist_nyzhche')}</p>
          {practiced.length === 0 ? <p className="text-slate-500">{t('profile.pochny_vykonuvaty_vpravy_tut')}</p> : (
            <ul className="space-y-2.5">{practiced.sort((a, b) => a.acc! - b.acc!).map(({ t: tx, acc }) => (
              <li key={tx.id}><div className="mb-1 flex justify-between gap-2 text-sm"><a href={`/topic-${tx.id}`} className="min-w-0 font-semibold hover:underline">{tx.title}</a><span className={cx('font-bold', acc! < 70 ? 'text-amber-600' : 'text-emerald-600')}>{acc}%</span></div><Bar value={acc!} /></li>
            ))}</ul>
          )}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <CalendarCard />
        <Card>
          <h2 className="mb-3 text-xl font-bold">{t('profile.vyvcheni_slova')}{learned.length})</h2>
          {learned.length === 0 ? <p className="text-slate-500">{t('profile.slovo_vvazhaietsia_vyvchenym_pislia')}</p>
            : <div className="flex flex-wrap gap-2">{learned.map(w => <Pill key={w!.id} tone="green">{w!.en}</Pill>)}</div>}
        </Card>
      </div>

      <Card>
        <h2 className="mb-3 text-xl font-bold">{t('profile.istoriia_navchannia')}</h2>
        {d.history.length === 0 ? <Empty title={t('profile.porozhno')} text={t('profile.tvoi_dii_z_iavliatsia')} /> : (
          <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto dark:divide-white/10">{d.history.map((h, i) => (
            <li key={i} className="flex justify-between gap-3 py-2 text-sm"><span className="min-w-0">{h.text}</span><span className="shrink-0 text-slate-500">{fmtDate(h.at)}</span></li>
          ))}</ul>
        )}
      </Card>

      <Card>
        <h2 className="text-xl font-bold">{t('profile.skynuty_prohres')}</h2>
        <p className="mb-3 text-sm text-slate-500">{t('profile.vydaliaie_vsi_rezultaty_slovnyk')}</p>
        {!confirm ? <Btn kind="soft" onClick={() => setConfirm(true)}>{t('profile.skynuty_prohres_2')}</Btn> : (
          <div className="flex flex-wrap gap-2"><Btn kind="bad" onClick={() => { store.reset(); overwriteCloud(); setConfirm(false); }}>{t('profile.tak_vydalyty_vse')}</Btn><Btn kind="ghost" onClick={() => setConfirm(false)}>{t('profile.skasuvaty')}</Btn></div>
        )}
      </Card>
    </div>
  );
}

function Setting({ label, value, items, onChange }: { label: string; value: string; items: [string, string][]; onChange: (v: string) => void }) {
  return (
    <div className="mt-4">
      <p className="mb-1 text-sm font-semibold">{label}</p>
      <div className="flex flex-wrap gap-1.5">{items.map(([k, l]) => (
        <button key={k} onClick={() => onChange(k)} className={cx('min-h-10 rounded-xl px-3 text-sm font-semibold', value === k ? 'bg-[#D4AF37] text-black' : 'bg-white/10')}>{l}</button>
      ))}</div>
    </div>
  );
}

function Rec({ href, tag, text, tone = 'violet' }: { href: string; tag: string; text: string; tone?: 'violet' | 'amber' | 'cyan' }) {
  return <li><a href={href} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 hover:bg-violet-50 dark:bg-white/5 dark:hover:bg-white/10"><Pill tone={tone}>{tag}</Pill><span className="min-w-0 font-semibold">{text}</span></a></li>;
}

/** Банер кіберспортивного профілю: аватар з рамкою пікового рангу, рівень, ранг, ліга. */
function ProfileBanner() {
  const d = useData();
  const c = useCloud();
  const me = useRankedMe();
  const l = levelInfo(totalXp(d));
  const name = d.settings.name || me?.player.name || c.user?.email?.split('@')[0] || t('profile.hravets');
  const lg = currentLeague();
  const title = me?.position && me.position <= 3 ? TITLES.find(tx => tx.pos === me.position) : undefined;
  const got = Object.keys(d.trophies ?? {}).length;
  return (
    <section className="clip-hud hud-grid relative overflow-hidden border border-[#D4AF37]/40 bg-gradient-to-br from-[#241a05] via-[#0f0c05] to-[#080808] p-6 sm:p-8">
      <div className="pointer-events-none absolute -left-10 -top-20 h-72 w-72 rounded-full bg-[#D4AF37]/15 blur-3xl" />
      <div className="relative flex flex-wrap items-center gap-5 sm:gap-7">
        <Avatar name={name} level={l.level} size={112} frame={me ? TIERS[me.peak_tier].color : undefined} />
        <div className="min-w-[12rem] flex-1">
          <p className="text-xs font-bold uppercase tracking-[.3em] text-[#D4AF37]">{t('profile.profil_hravtsia')} {levelTitle(l.level)}</p>
          <h1 className="font-display text-4xl font-black break-words">{name}</h1>
          {title && <p className="mt-1 font-display font-black tracking-wider" style={{ color: title.color }}>★ {title.name}</p>}
          <div className="mt-3 h-2 max-w-sm overflow-hidden rounded-full bg-white/10"><div className="fx-bar h-full rounded-full bg-gradient-to-r from-[#8C6D1A] to-[#F5D77A]" style={{ width: `${Math.max(2, l.pct)}%` }} /></div>
          <p className="mt-1 text-xs text-white/55">{t('profile.riven')} {l.level} · {l.into}/{l.need}  {t('profile.xp_z')} {new Date(d.createdAt).toLocaleDateString(locale)}</p>
        </div>
      </div>
      <div className="relative mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-black/40 p-3">
          <p className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37]">{t('profile.ranh')}</p>
          {me ? <div className="flex items-center gap-2"><TierEmblem tier={me.tier} title={title?.pos} size={34} /><div><p className="text-sm font-black"><TierName tier={me.tier} /></p><p className="text-xs text-white/55">{me.player.elo} ELO{me.position ? ` · #${me.position}` : ''}</p></div></div>
            : <p className="text-sm text-white/55"><a href="/ranked" className="text-[#F5D77A] underline">{t('profile.ranked_arena')}</a></p>}
        </div>
        <div className="rounded-xl border border-white/10 bg-black/40 p-3"><p className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37]">{t('profile.liha')}</p><p className="font-black">{lg != null ? `${LEAGUES[lg].name}` : '—'}</p><p className="text-xs text-white/55">{lg != null ? t('profile.tsoho_tyzhnia') : t('profile.uviidy_shchob_zmahatysia')}</p></div>
        <div className="rounded-xl border border-white/10 bg-black/40 p-3"><p className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37]">{t('profile.peremohy')}</p><p className="font-black">{me && me.player.games ? `${winRate(me.player)}%` : '—'}</p><p className="text-xs text-white/55">{me ? t('profile.matchiv', { count: me.player.games }) : t('profile.shche_bez_matchiv')}</p></div>
        <div className="rounded-xl border border-white/10 bg-black/40 p-3"><p className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37]">{t('profile.trofei')}</p><p className="font-black">{got}/{TROPHIES.length}</p><p className="text-xs text-white/55">{t('profile.seriia')} {streak(d)}  {t('profile.dn')}</p></div>
      </div>
    </section>
  );
}

function AvatarPicker() {
  const d = useData();
  const me = useRankedMe();
  const cur = d.settings.avatar ?? 'letter';
  const l = levelInfo(totalXp(d));
  return (
    <Card>
      <h2 className="text-xl font-bold">{t('profile.avatar')}</h2>
      <p className="mb-3 text-sm text-white/55">{t('profile.ramka_avatara_nahoroda_za')}{me ? `: ${TIERS[me.peak_tier].name}` : ''}.</p>
      <div className="flex gap-3 overflow-x-auto pb-1" role="radiogroup" aria-label={t('profile.obraty_avatar')}>
        {AVATARS.map(a => (
          <button key={a.id} role="radio" aria-checked={cur === a.id} aria-label={a.name} onClick={() => setSettings({ avatar: a.id })}
            className={cx('flex shrink-0 flex-col items-center gap-1 rounded-2xl border p-2 transition', cur === a.id ? 'border-[#F5D77A] bg-[#D4AF37]/15' : 'border-white/10 hover:border-[#D4AF37]/50')}>
            <Avatar name={d.settings.name || t('profile.h')} level={l.level} size={56} badge={false} avatar={a.id} frame={me ? TIERS[me.peak_tier].color : undefined} />
            <span className="text-[11px] font-semibold text-white/70">{a.name}</span>
          </button>
        ))}
      </div>
    </Card>
  );
}

function TrophyShowcase() {
  const d = useData();
  const order = ['legendary', 'epic', 'rare', 'common'];
  const got = TROPHIES.filter(tx => d.trophies?.[tx.id]).sort((a, b) => order.indexOf(a.rarity) - order.indexOf(b.rarity)).slice(0, 6);
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between"><h2 className="text-xl font-bold">{t('profile.vitryna_trofeiv')}</h2><a href="/trophies" className="text-sm font-bold text-[#F5D77A] underline">{t('profile.usi_trofei')}</a></div>
      {got.length === 0 ? <p className="text-white/55">{t('profile.pershyi_trofei_za_pershyi')}</p> : (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">{got.map(tx => (
          <a key={tx.id} href="/trophies" className="flex flex-col items-center rounded-2xl border border-white/10 bg-black/30 p-2 text-center hover:border-[#D4AF37]/50">
            <span className="grid h-12 w-12 place-items-center font-display font-black text-black" style={{ background: `linear-gradient(180deg, ${RARITY[tx.rarity].color}, #8C6D1A)`, clipPath: 'polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)' }}>{tx.icon}</span>
            <span className="mt-1 line-clamp-2 text-[11px] font-bold leading-tight">{tx.title}</span>
          </a>
        ))}</div>
      )}
    </Card>
  );
}

function MatchHistory() {
  const me = useRankedMe();
  if (!me || me.history.length === 0) return null;
  return (
    <Card>
      <h2 className="mb-3 text-xl font-bold">{t('profile.istoriia_matchiv')}</h2>
      <ul className="divide-y divide-white/10">{me.history.slice(0, 10).map(h => (
        <li key={h.id} className="flex items-center gap-3 py-2.5">
          <span className={cx('w-1 self-stretch rounded-full', h.result === 'win' ? 'bg-[#F5D77A]' : h.result === 'loss' ? 'bg-red-400' : 'bg-white/40')} />
          <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{h.result === 'win' ? t('profile.peremoha') : h.result === 'loss' ? t('profile.porazka') : t('profile.nichyia')} · {h.opponent}</span>
            <span className="block text-xs text-white/50">{h.mode === 'pvp' ? 'PvP' : 'AI'} · {kindLabel(h.kind)} · {h.correct}/{h.n} · {fmtDate(h.at)}</span></span>
          <span className={cx('shrink-0 font-black tabular-nums', h.delta > 0 ? 'text-[#F5D77A]' : h.delta < 0 ? 'text-red-300' : 'text-white/60')}>{h.delta > 0 ? '+' : ''}{h.delta}</span>
        </li>
      ))}</ul>
    </Card>
  );
}
