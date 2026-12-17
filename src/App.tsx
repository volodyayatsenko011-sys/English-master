import { useEffect, useState } from 'react';
import { useData } from './lib/store';
import { cx, stopSpeak } from './lib/util';
import { currentRoute, interceptLinks, NAV_EVENT } from './lib/nav';
import { pageMeta } from './lib/seo';
import { Home } from './pages/Home';
import { LessonPage } from './pages/Course';
import { Grammar, TopicPage } from './pages/Grammar';
import { Dictionary } from './pages/Dictionary';
import { Practice } from './pages/Practice';
import { Listening, Speaking } from './pages/AudioSkills';
import { Reading, TextPage, Writing, WritePage } from './pages/TextSkills';
import { Tests, TestPage } from './pages/Tests';
import { Profile } from './pages/Profile';
import { League } from './pages/League';
import { Ranked } from './pages/Ranked';
import { World } from './pages/World';
import { Journey } from './pages/Journey';
import { Play } from './pages/Play';
import { Verbs } from './pages/Verbs';
import { Teacher } from './pages/Teacher';
import { Search } from './pages/Search';
import { Trophies } from './pages/Trophies';
import { Stats } from './pages/Stats';
import { GameFx } from './components/GameFx';
import { Avatar } from './components/Player';
import { levelInfo } from './lib/game';
import { totalXp } from './lib/progress';
import { t } from './i18n';
import { LangSwitch, LangSync } from './components/LangSwitch';

const ICONS: Record<string, string> = {
  home: 'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  course: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7',
  grammar: 'M4 6h16M4 12h10M4 18h16M18 10l2 2-2 2',
  verbs: 'M4 7h4l3 10 3-10h6M6 17h12',
  teacher: 'M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2l.9-5.5-4-3.9 5.5-.8z',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5',
  dict: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM9 9h6M9 13h4',
  practice: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z',
  listening: 'M4 14a8 8 0 0 1 16 0v4a2 2 0 0 1-2 2h-1v-6h3M4 14v4a2 2 0 0 0 2 2h1v-6H4',
  speaking: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
  reading: 'M2 5c3-1 7-1 10 1 3-2 7-2 10-1v14c-3-1-7-1-10 1-3-2-7-2-10-1zM12 6v14',
  writing: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  tests: 'M9 4h6v3H9zM7 5H5v16h14V5h-2M8 12l2 2 4-4M8 17h8',
  progress: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  trophies: 'M12 15a5 5 0 0 0 5-5V3H7v7a5 5 0 0 0 5 5zM9 21h6M12 15v6M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3',
  stats: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  ranked: 'M12 2l3 6 6 .9-4.5 4.3 1 6.3L12 16.6 6.5 19.5l1-6.3L3 8.9 9 8z',
  world: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z',
  league: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
};

export function Icon({ name, className = '' }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={cx('h-5 w-5', className)} aria-hidden>
      <path d={ICONS[name]} />
    </svg>
  );
}

/** Навігація, згрупована як у ігровому лаунчері. */
export const NAV_GROUPS: { title: string; items: [string, string][] }[] = [
  { title: t('app.hraty'), items: [['home', t('app.lobi')], ['ranked', t('app.ranked_arena')], ['world', 'World Ranking'], ['league', t('app.lihy')]] },
  { title: t('app.navchannia'), items: [['course', t('app.kampaniia')], ['teacher', t('nav.teacher')], ['search', t('nav.search')], ['grammar', t('app.derevo_hramatyky')], ['verbs', t('nav.verbs')], ['dict', t('app.kolektsiia_sliv')], ['practice', t('app.trenuvannia')], ['listening', 'Listening'], ['speaking', 'Speaking'], ['reading', 'Reading'], ['writing', 'Writing'], ['tests', t('app.vyprobuvannia')]] },
  { title: t('app.hravets'), items: [['progress', t('app.profil')], ['trophies', t('app.trofei')], ['stats', t('app.statystyka')]] },
];
export const NAV: [string, string][] = NAV_GROUPS.flatMap(g => g.items);
const MOBILE: [string, string][] = [['home', t('app.lobi')], ['course', t('app.kampaniia')], ['ranked', t('app.arena')], ['progress', t('app.profil')]];
const SECTION: Record<string, string> = { lesson: 'course', topic: 'grammar', text: 'reading', write: 'writing', test: 'tests' };

/** Маршрут + рядок запиту на момент переходу (зміни через replaceState — набір у полі пошуку — не перемонтовують сторінку). */
let navSearch = typeof location === 'undefined' ? '' : location.search;
function useRoute() {
  const [r, setR] = useState(currentRoute);
  const [, setS] = useState(navSearch);
  useEffect(() => {
    const f = () => { navSearch = location.search; setS(navSearch); setR(currentRoute()); stopSpeak(); window.scrollTo({ top: 0 }); };
    addEventListener(NAV_EVENT, f);
    addEventListener('popstate', f);
    addEventListener('hashchange', f);
    const off = interceptLinks();
    return () => { removeEventListener(NAV_EVENT, f); removeEventListener('popstate', f); removeEventListener('hashchange', f); off(); };
  }, []);
  return r;
}

export function App() {
  const route = useRoute();
  const d = useData();
  const lvl = levelInfo(totalXp(d)).level;
  const [more, setMore] = useState(false);
  const dash = route.indexOf('-');
  const head = dash > 0 ? route.slice(0, dash) : route;
  const arg = dash > 0 ? route.slice(dash + 1) : '';
  const section = SECTION[head] ?? head;

  useEffect(() => setMore(false), [route]);
  useEffect(() => pageMeta(head, arg), [route]);

  let page;
  switch (head) {
    case 'course': page = <Journey />; break;
    case 'play': page = <Play id={arg} />; break;
    case 'lesson': page = <LessonPage id={arg} />; break;
    case 'grammar': page = <Grammar />; break;
    case 'verbs': page = <Verbs />; break;
    case 'teacher': page = <Teacher />; break;
    case 'search': page = <Search />; break;
    case 'topic': page = <TopicPage id={arg} />; break;
    case 'dict': page = <Dictionary />; break;
    case 'practice': page = <Practice />; break;
    case 'listening': page = <Listening />; break;
    case 'speaking': page = <Speaking />; break;
    case 'reading': page = <Reading />; break;
    case 'text': page = <TextPage id={arg} />; break;
    case 'writing': page = <Writing />; break;
    case 'write': page = <WritePage id={arg} />; break;
    case 'tests': page = <Tests />; break;
    case 'test': page = <TestPage id={arg} />; break;
    case 'progress': page = <Profile />; break;
    case 'league': page = <League />; break;
    case 'ranked': page = <Ranked />; break;
    case 'world': page = <World />; break;
    case 'trophies': page = <Trophies />; break;
    case 'stats': page = <Stats />; break;
    default: page = <Home />;
  }

  return (
    <div className="dark">
      <div className="min-h-dvh bg-[#080808] text-slate-100">
        <GameFx />
        <LangSync />
        {/* Бічна панель (комп'ютер) — як у ігровому лаунчері */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[#D4AF37]/15 bg-[#0b0b0b] lg:flex">
          <a href="/home" className="flex items-center gap-2.5 px-5 pb-4 pt-6">
            <span className="grid h-10 w-10 place-items-center rounded-xl border border-[#D4AF37]/60 bg-[#080808] font-display text-xl font-black text-[#F5D77A]">E</span>
            <span className="font-display text-lg font-black leading-tight tracking-wide">ENGLISH<br /><span className="text-[#D4AF37]">MASTER</span></span>
          </a>
          <div className="mx-4 mb-3"><LangSwitch full className="w-full" /></div>
          <a href="/progress" className="mx-4 mb-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#141414] p-3 transition hover:border-[#D4AF37]/50">
            <Avatar name={d.settings.name || t('app.hravets')} level={lvl} size={44} badge={false} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold">{d.settings.name || t('app.hravets')}</span>
              <span className="block text-[11px] font-bold text-[#D4AF37]">{t('app.riven')} {lvl}</span>
              <MiniXp xp={totalXp(d)} />
            </span>
          </a>
          <nav className="flex-1 overflow-y-auto px-3 pb-6" aria-label={t('app.rozdily')}>
            {NAV_GROUPS.map(g => (
              <div key={g.title} className="mb-3">
                <p className="px-3 pb-1 pt-2 text-[10px] font-black uppercase tracking-[.3em] text-white/35">{g.title}</p>
                {g.items.map(([k, label]) => (
                  <a key={k} href={`/${k}`} aria-current={section === k ? 'page' : undefined}
                    className={cx('relative flex min-h-10 items-center gap-3 rounded-xl px-3 text-[15px] font-semibold transition',
                      section === k ? 'bg-gradient-to-r from-[#D4AF37]/25 to-transparent text-[#F5D77A]' : 'text-slate-400 hover:bg-white/5 hover:text-white')}>
                    {section === k && <span className="absolute inset-y-1.5 left-0 w-1 rounded-r bg-[#D4AF37]" />}
                    <Icon name={k} /> {label}
                  </a>
                ))}
              </div>
            ))}
          </nav>
        </aside>

        {/* Верхня панель (телефон) */}
        <header className="sticky top-0 z-20 border-b border-[#D4AF37]/15 bg-[#0b0b0b]/90 backdrop-blur lg:hidden" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
          <div className="flex h-14 items-center justify-between px-4">
            <a href="/home" className="flex items-center gap-2 font-display font-black tracking-wide">
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-[#D4AF37]/60 font-display text-[#F5D77A]">E</span>
              <span className="hidden min-[370px]:inline">ENGLISH <span className="text-[#D4AF37]">MASTER</span></span>
            </a>
            <div className="flex items-center gap-2">
            <LangSwitch />
            <a href="/progress" className="flex items-center gap-2" aria-label={t('app.profil_riven', { lvl: lvl })}>
              <span className="text-right leading-tight"><span className="block font-display text-xs font-black text-[#F5D77A]">LV {lvl}</span><MiniXp xp={totalXp(d)} w="w-14" /></span>
              <Avatar name={d.settings.name || t('app.hravets')} level={lvl} size={36} badge={false} />
            </a>
            </div>
          </div>
        </header>

        <main className="pb-32 pt-5 lg:pb-16 lg:pl-64 lg:pt-8">
          <div key={route + navSearch} className="fade mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">{page}</div>
        </main>

        {/* Нижня навігація (телефон) */}
        <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[#D4AF37]/20 bg-[#0b0b0b]/95 backdrop-blur lg:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }} aria-label={t('app.osnovna_navihatsiia')}>
          <div className="grid grid-cols-5">
            {MOBILE.map(([k, label]) => (
              <a key={k} href={`/${k}`} className={cx('relative flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-bold', section === k ? 'text-[#F5D77A]' : 'text-slate-500')}>
                {section === k && <span className="absolute inset-x-5 top-0 h-0.5 rounded-b bg-[#D4AF37] shadow-[0_0_12px_rgba(212,175,55,.9)]" />}
                <Icon name={k} className="h-6 w-6" />{label}
              </a>
            ))}
            <button onClick={() => setMore(m => !m)} aria-expanded={more}
              className={cx('flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-bold', more || !MOBILE.some(([k]) => k === section) ? 'text-[#F5D77A]' : 'text-slate-500')}>
              <Icon name="more" className="h-6 w-6" />{t('app.shche')}</button>
          </div>
        </nav>
        {more && (
          <div className="fixed inset-0 z-20 bg-black/70 backdrop-blur-sm lg:hidden" onClick={() => setMore(false)}>
            <div className="fx-toast absolute inset-x-3 max-h-[70dvh] overflow-y-auto rounded-3xl border border-[#D4AF37]/30 bg-[#111] p-3 shadow-2xl" style={{ bottom: 'calc(76px + env(safe-area-inset-bottom))' }} onClick={e => e.stopPropagation()}>
              {NAV_GROUPS.map(g => (
                <div key={g.title} className="mb-2">
                  <p className="px-1 pb-1.5 pt-1 text-[10px] font-black uppercase tracking-[.3em] text-white/40">{g.title}</p>
                  <div className="grid grid-cols-3 gap-2">
                    {g.items.map(([k, label]) => (
                      <a key={k} href={`/${k}`} className={cx('flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-2xl border px-1 text-center text-[11px] font-bold leading-tight', section === k ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#F5D77A]' : 'border-white/5 bg-white/[.04] text-slate-300')}>
                        <Icon name={k} className="h-6 w-6" />{label}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MiniXp({ xp, w = 'w-full' }: { xp: number; w?: string }) {
  const l = levelInfo(xp);
  return <span className={cx('mt-1 block h-1 overflow-hidden rounded-full bg-white/10', w)}><span className="block h-full rounded-full bg-gradient-to-r from-[#B8962B] to-[#F5D77A]" style={{ width: `${Math.max(3, l.pct)}%` }} /></span>;
}
