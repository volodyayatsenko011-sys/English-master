import { useEffect, useState } from 'react';
import { useData } from './lib/store';
import { cx, stopSpeak } from './lib/util';
import { currentRoute, interceptLinks, NAV_EVENT } from './lib/nav';
import { pageMeta } from './lib/seo';
import { Home } from './pages/Home';
import { Course, LessonPage } from './pages/Course';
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

const ICONS: Record<string, string> = {
  home: 'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  course: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7',
  grammar: 'M4 6h16M4 12h10M4 18h16M18 10l2 2-2 2',
  dict: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM9 9h6M9 13h4',
  practice: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z',
  listening: 'M4 14a8 8 0 0 1 16 0v4a2 2 0 0 1-2 2h-1v-6h3M4 14v4a2 2 0 0 0 2 2h1v-6H4',
  speaking: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
  reading: 'M2 5c3-1 7-1 10 1 3-2 7-2 10-1v14c-3-1-7-1-10 1-3-2-7-2-10-1zM12 6v14',
  writing: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  tests: 'M9 4h6v3H9zM7 5H5v16h14V5h-2M8 12l2 2 4-4M8 17h8',
  progress: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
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

export const NAV: [string, string][] = [
  ['home', 'Головна'], ['course', 'Курс'], ['grammar', 'Граматика'], ['dict', 'Словник'], ['practice', 'Практика'],
  ['listening', 'Listening'], ['speaking', 'Speaking'], ['reading', 'Reading'], ['writing', 'Writing'], ['tests', 'Тести'], ['ranked', 'Ranked'], ['world', 'World Ranking'], ['league', 'Ліга'], ['progress', 'Мій прогрес'],
];
const MOBILE = ['home', 'course', 'grammar', 'practice'];
const SECTION: Record<string, string> = { lesson: 'course', topic: 'grammar', text: 'reading', write: 'writing', test: 'tests' };

function useRoute() {
  const [r, setR] = useState(currentRoute);
  useEffect(() => {
    const f = () => { setR(currentRoute()); stopSpeak(); window.scrollTo({ top: 0 }); };
    addEventListener(NAV_EVENT, f);
    addEventListener('popstate', f);
    addEventListener('hashchange', f);
    const off = interceptLinks();
    return () => { removeEventListener(NAV_EVENT, f); removeEventListener('popstate', f); removeEventListener('hashchange', f); off(); };
  }, []);
  return r;
}

function useTheme(pref: 'system' | 'light' | 'dark') {
  const [sys, setSys] = useState(() => {
    const v = document.documentElement.dataset.theme;
    if (v === 'dark' || v === 'light') return v === 'dark';
    try { return matchMedia('(prefers-color-scheme: dark)').matches; } catch { return true; }
  });
  useEffect(() => {
    try {
      const m = matchMedia('(prefers-color-scheme: dark)');
      const f = () => setSys(m.matches);
      m.addEventListener('change', f);
      return () => m.removeEventListener('change', f);
    } catch { return undefined; }
  }, []);
  // Black & Gold: темна тема — основна; світла лише якщо обрана явно
  void sys;
  return pref !== 'light';
}

export function App() {
  const route = useRoute();
  const d = useData();
  const dark = useTheme(d.settings.theme);
  const [more, setMore] = useState(false);
  const dash = route.indexOf('-');
  const head = dash > 0 ? route.slice(0, dash) : route;
  const arg = dash > 0 ? route.slice(dash + 1) : '';
  const section = SECTION[head] ?? head;

  useEffect(() => setMore(false), [route]);
  useEffect(() => pageMeta(head, arg), [route]);

  let page;
  switch (head) {
    case 'course': page = <Course />; break;
    case 'lesson': page = <LessonPage id={arg} />; break;
    case 'grammar': page = <Grammar />; break;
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
    default: page = <Home />;
  }

  return (
    <div className={cx(dark && 'dark')}>
      <div className="min-h-dvh bg-[#F7F4EC] text-slate-900 dark:bg-[#080808] dark:text-slate-100">
        {/* Бічна панель (комп'ютер) */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white/80 px-4 py-6 backdrop-blur lg:flex dark:border-white/10 dark:bg-[#0c0c0c]/85">
          <a href="/home" className="mb-8 flex items-center gap-2.5 px-2">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-[#F5D77A] to-[#B8962B] text-lg font-black text-black">E</span>
            <span className="text-lg font-black tracking-tight">ENGLISH<br /><span className="text-violet-700 dark:text-cyan-300">MASTER</span></span>
          </a>
          <nav className="flex flex-col gap-1 overflow-y-auto" aria-label="Розділи">
            {NAV.map(([k, label]) => (
              <a key={k} href={`/${k}`} aria-current={section === k ? 'page' : undefined}
                className={cx('flex min-h-11 items-center gap-3 rounded-2xl px-3 font-semibold transition',
                  section === k ? 'bg-gradient-to-b from-[#F5D77A] to-[#D4AF37] text-black shadow-md shadow-[#D4AF37]/30' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5')}>
                <Icon name={k === 'progress' ? 'progress' : k} /> {label}
              </a>
            ))}
          </nav>
        </aside>

        {/* Верхня панель (телефон) */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white/85 px-4 backdrop-blur lg:hidden dark:border-white/10 dark:bg-[#0c0c0c]/90" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
          <a href="/home" className="flex items-center gap-2 font-black tracking-tight">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-[#F5D77A] to-[#B8962B] text-black">E</span>
            ENGLISH <span className="text-violet-700 dark:text-cyan-300">MASTER</span>
          </a>
          <a href="/progress" className="grid h-11 w-11 place-items-center rounded-full text-slate-600 dark:text-slate-300" aria-label="Мій прогрес"><Icon name="progress" /></a>
        </header>

        <main className="pb-32 pt-6 lg:pb-16 lg:pl-64 lg:pt-10">
          <div key={route} className="fade mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">{page}</div>
        </main>

        {/* Нижня навігація (телефон) */}
        <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/90 backdrop-blur lg:hidden dark:border-white/10 dark:bg-[#0c0c0c]/95" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }} aria-label="Основна навігація">
          <div className="grid grid-cols-5">
            {MOBILE.map(k => (
              <a key={k} href={`/${k}`} className={cx('flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold', section === k ? 'text-violet-700 dark:text-cyan-300' : 'text-slate-500 dark:text-slate-400')}>
                <Icon name={k} className="h-6 w-6" />{NAV.find(n => n[0] === k)![1]}
              </a>
            ))}
            <button onClick={() => setMore(m => !m)} aria-expanded={more}
              className={cx('flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold', more || !MOBILE.includes(section) ? 'text-violet-700 dark:text-cyan-300' : 'text-slate-500 dark:text-slate-400')}>
              <Icon name="more" className="h-6 w-6" />Ще
            </button>
          </div>
        </nav>
        {more && (
          <div className="fixed inset-0 z-20 bg-black/40 lg:hidden" onClick={() => setMore(false)}>
            <div className="absolute inset-x-3 rounded-3xl bg-white p-3 shadow-2xl dark:bg-[#171717]" style={{ bottom: 'calc(76px + env(safe-area-inset-bottom))' }} onClick={e => e.stopPropagation()}>
              <div className="grid grid-cols-3 gap-2">
                {NAV.filter(([k]) => !MOBILE.includes(k)).map(([k, label]) => (
                  <a key={k} href={`/${k}`} className={cx('flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-2xl text-xs font-semibold', section === k ? 'bg-violet-500 text-black' : 'bg-slate-100 dark:bg-white/5')}>
                    <Icon name={k} className="h-6 w-6" />{label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
