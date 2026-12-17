// ===== Сховище даних користувача =====
// Уся робота з даними йде через інтерфейс ProgressRepository.
// Зараз — LocalStorage. Для бази даних достатньо написати іншу
// реалізацію (наприклад, ApiRepository з fetch до сервера) і передати її в createStore().

import { useSyncExternalStore } from 'react';
import { t } from '../i18n';

export interface Settings {
  theme: 'system' | 'light' | 'dark';
  accent: 'en-GB' | 'en-US';
  dailyGoal: number; // XP на день
  name: string;
  avatar?: string; // емблема аватара (components/Player AVATARS)
  sound?: boolean; // звуки в уроках (за замовчуванням увімкнено)
  lang?: 'uk' | 'ru' | 'en'; // мова інтерфейсу і пояснень (src/i18n)
  langAt?: string; // коли мову змінено — для розв'язання конфліктів синхронізації
}

export interface UserData {
  version: 1;
  createdAt: string;
  updatedAt?: string; // час останньої зміни (для синхронізації між пристроями)
  settings: Settings;
  lessons: Record<string, { score: number; total: number; at: string }>;
  topics: Record<string, { right: number; wrong: number }>;
  tests: { id: string; title: string; score: number; total: number; at: string; level?: string }[];
  words: Record<string, WordState>;
  vfav?: Record<string, { on: boolean; at: string }>; // обрані слова (останній запис перемагає при синхронізації)
  days: Record<string, Day>;
  trophies?: Record<string, string>;   // id трофея → дата отримання
  claims?: Record<string, string[]>;   // дата → отримані нагороди щоденних місій
  mistakes?: Record<string, { n: number; last: string; wrong: string; right: string }>; // повторювані помилки (AI-аналіз): тег → лічильник
  ai?: { sessions: number; best: number }; // AI-розмови: завершені сесії, найкраща оцінка
  game?: GameState; // ігровий шлях: результати вузлів, енергія, захист від повторних нагород
  history: { at: string; text: string }[];
  placement?: { level: string; at: string };
  done: Record<string, number>; // reading / listening / writing / grammar-практика: id -> найкращий %
}

/** Слово в особистому словнику: Лейтнер (box/due) + помилки й дата, коли слово стало вивченим. */
export interface WordState { added: string; box: number; due: string; miss?: number; learned?: string }

/** Стан ігрового шляху (src/game). */
export interface GameState {
  nodes: Record<string, { stars: number; best: number; at: string; runs: number }>;
  hearts: number; heartsAt: string; // енергія і момент останньої зміни (для відновлення)
  runs: string[];                   // id завершених спроб — повторна нагорода за ту саму спробу неможлива
}

/** Статистика дня (поля, крім xp/ex, додано для щоденних місій; старі дані сумісні). */
export interface Day { xp: number; ex: number; ok?: number; lessons?: number; reviews?: number; sets?: number; tests?: number; matches?: number; wins?: number; verbs?: number; ai?: number; perfect?: number; boss?: number; review?: number }
export type DayCounter = 'ok' | 'lessons' | 'reviews' | 'sets' | 'tests' | 'matches' | 'wins' | 'verbs' | 'ai' | 'perfect' | 'boss' | 'review';

export interface ProgressRepository {
  load(): UserData | null;
  save(data: UserData): void;
  clear(): void;
}

const KEY = 'english-master-v1';

export class LocalStorageRepository implements ProgressRepository {
  load(): UserData | null {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as UserData) : null;
    } catch {
      return null;
    }
  }
  save(data: UserData) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* приватний режим — працюємо в пам'яті */ }
  }
  clear() {
    try { localStorage.removeItem(KEY); } catch { /* */ }
  }
}

/** Локальна дата YYYY-MM-DD (не UTC). */
export function today(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function fresh(): UserData {
  return {
    version: 1,
    createdAt: new Date().toISOString(),
    settings: { theme: 'dark', accent: 'en-GB', dailyGoal: 30, name: '' },
    lessons: {}, topics: {}, tests: [], words: {}, days: {}, history: [], done: {},
  };
}

function createStore(repo: ProgressRepository) {
  const loaded = repo.load();
  let data: UserData = { ...fresh(), ...(loaded ?? {}), settings: { ...fresh().settings, ...(loaded?.settings ?? {}) } };
  const subs = new Set<() => void>();
  const emit = () => { repo.save(data); subs.forEach(f => f()); };

  return {
    get: () => data,
    subscribe(f: () => void) { subs.add(f); return () => { subs.delete(f); }; },
    update(fn: (d: UserData) => void) {
      const copy: UserData = JSON.parse(JSON.stringify(data));
      fn(copy);
      copy.updatedAt = new Date().toISOString();
      data = copy;
      emit();
    },
    /** Повна заміна даних (використовується синхронізацією з хмарою). */
    replace(next: UserData) { data = { ...fresh(), ...next }; emit(); },
    reset() { repo.clear(); data = { ...fresh(), updatedAt: new Date().toISOString() }; emit(); },
  };
}

export const store = createStore(new LocalStorageRepository());

export function useData(): UserData {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}

// ---------- дії ----------
function log(d: UserData, text: string) {
  d.history.unshift({ at: new Date().toISOString(), text });
  if (d.history.length > 300) d.history.length = 300;
}

export function addXp(d: UserData, xp: number, ex = 0, counters: Partial<Record<DayCounter, number>> = {}) {
  const k = today();
  const day: Day = d.days[k] ?? { xp: 0, ex: 0 };
  day.xp += xp; day.ex += ex;
  for (const [c, n] of Object.entries(counters) as [DayCounter, number][]) day[c] = (day[c] ?? 0) + n;
  d.days[k] = day;
}

/** Відповідь на вправу: XP + статистика теми (для «слабких тем»). */
export function recordAnswer(topic: string | undefined, ok: boolean) {
  store.update(d => {
    addXp(d, ok ? 2 : 0, 1, { ok: ok ? 1 : 0, ...(topic?.startsWith('verb:') ? { verbs: 1 } : {}) });
    if (topic) {
      const tx = d.topics[topic] ?? { right: 0, wrong: 0 };
      if (ok) tx.right++; else tx.wrong++;
      d.topics[topic] = tx;
    }
  });
}

export function finishLesson(id: string, title: string, score: number, total: number) {
  store.update(d => {
    const prev = d.lessons[id];
    if (!prev || score >= prev.score) d.lessons[id] = { score, total, at: new Date().toISOString() };
    addXp(d, 10, 0, { lessons: 1 });
    log(d, t('store.urok', { title: title, score: score, total: total }));
  });
}

export function finishTest(id: string, title: string, score: number, total: number, level?: string) {
  store.update(d => {
    d.tests.unshift({ id, title, score, total, at: new Date().toISOString(), level });
    if (d.tests.length > 100) d.tests.length = 100;
    addXp(d, 15, 0, { tests: 1 });
    log(d, `${title}: ${score}/${total}`);
  });
}

export function setPlacement(level: string) {
  store.update(d => { d.placement = { level, at: new Date().toISOString() }; });
}

export function markDone(id: string, title: string, pct: number) {
  store.update(d => {
    d.done[id] = Math.max(pct, d.done[id] ?? 0);
    addXp(d, 5, 0, { sets: 1 });
    log(d, `${title}: ${pct}%`);
  });
}

// ---------- особистий словник (інтервальне повторення, система Лейтнера) ----------
const BOX_DAYS = [0, 1, 3, 7, 14, 30];

export function toggleWord(id: string) {
  store.update(d => {
    if (d.words[id]) delete d.words[id];
    else d.words[id] = { added: today(), box: 0, due: today() };
  });
}

export function reviewWord(id: string, ok: boolean) {
  store.update(d => {
    const w = d.words[id];
    if (!w) return;
    w.box = ok ? Math.min(w.box + 1, BOX_DAYS.length - 1) : 0;
    if (!ok) w.miss = (w.miss ?? 0) + 1;
    if (ok && isLearned(w.box) && !w.learned) w.learned = today();
    const due = new Date();
    due.setDate(due.getDate() + BOX_DAYS[w.box]);
    w.due = today(due);
    addXp(d, ok ? 1 : 0, 1, { reviews: 1 });
  });
}

/** Слово вважається вивченим, коли воно в 3-й коробці або вище (пройшло ≥3 успішні повторення). */
export const isLearned = (box: number) => box >= 3;

/** Обране слово: перемикач із часом зміни (щоб синхронізація не повертала зняті позначки). */
export function toggleFav(id: string) {
  store.update(d => { const f = (d.vfav ??= {}); f[id] = { on: !f[id]?.on, at: new Date().toISOString() }; });
}
/** Додати слова в особистий словник (якщо їх там ще немає). */
export function addWords(ids: string[]) {
  store.update(d => { for (const id of ids) if (!d.words[id]) d.words[id] = { added: today(), box: 0, due: today() }; });
}

/** Отримати нагороду щоденної місії (один раз на день). */
export function claimMission(id: string, xp: number, title: string) {
  store.update(d => {
    const k = today();
    const list = (d.claims ??= {})[k] ?? [];
    if (list.includes(id)) return;
    d.claims[k] = [...list, id];
    addXp(d, xp);
    log(d, t('store.misiia_xp', { title: title, xp: xp }));
  });
}

/** Зафіксувати нові трофеї (дата першого отримання). */
export function unlockTrophies(ids: string[]) {
  if (!ids.length) return;
  store.update(d => {
    const tx = (d.trophies ??= {});
    for (const id of ids) if (!tx[id]) { tx[id] = new Date().toISOString(); log(d, t('store.trofei_otrymano')); }
  });
}

export function setSettings(p: Partial<Settings>) {
  store.update(d => { d.settings = { ...d.settings, ...p }; });
}
