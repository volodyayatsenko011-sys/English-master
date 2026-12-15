// ===== Сховище даних користувача =====
// Уся робота з даними йде через інтерфейс ProgressRepository.
// Зараз — LocalStorage. Для бази даних достатньо написати іншу
// реалізацію (наприклад, ApiRepository з fetch до сервера) і передати її в createStore().

import { useSyncExternalStore } from 'react';

export interface Settings {
  theme: 'system' | 'light' | 'dark';
  accent: 'en-GB' | 'en-US';
  dailyGoal: number; // XP на день
  name: string;
}

export interface UserData {
  version: 1;
  createdAt: string;
  updatedAt?: string; // час останньої зміни (для синхронізації між пристроями)
  settings: Settings;
  lessons: Record<string, { score: number; total: number; at: string }>;
  topics: Record<string, { right: number; wrong: number }>;
  tests: { id: string; title: string; score: number; total: number; at: string; level?: string }[];
  words: Record<string, { added: string; box: number; due: string }>;
  days: Record<string, { xp: number; ex: number }>;
  history: { at: string; text: string }[];
  placement?: { level: string; at: string };
  done: Record<string, number>; // reading / listening / writing / grammar-практика: id -> найкращий %
}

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
    settings: { theme: 'system', accent: 'en-GB', dailyGoal: 30, name: '' },
    lessons: {}, topics: {}, tests: [], words: {}, days: {}, history: [], done: {},
  };
}

function createStore(repo: ProgressRepository) {
  let data: UserData = { ...fresh(), ...(repo.load() ?? {}) };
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

function addXp(d: UserData, xp: number, ex = 0) {
  const k = today();
  const day = d.days[k] ?? { xp: 0, ex: 0 };
  day.xp += xp; day.ex += ex;
  d.days[k] = day;
}

/** Відповідь на вправу: XP + статистика теми (для «слабких тем»). */
export function recordAnswer(topic: string | undefined, ok: boolean) {
  store.update(d => {
    addXp(d, ok ? 2 : 0, 1);
    if (topic) {
      const t = d.topics[topic] ?? { right: 0, wrong: 0 };
      if (ok) t.right++; else t.wrong++;
      d.topics[topic] = t;
    }
  });
}

export function finishLesson(id: string, title: string, score: number, total: number) {
  store.update(d => {
    const prev = d.lessons[id];
    if (!prev || score >= prev.score) d.lessons[id] = { score, total, at: new Date().toISOString() };
    addXp(d, 10);
    log(d, `Урок «${title}»: ${score}/${total}`);
  });
}

export function finishTest(id: string, title: string, score: number, total: number, level?: string) {
  store.update(d => {
    d.tests.unshift({ id, title, score, total, at: new Date().toISOString(), level });
    if (d.tests.length > 100) d.tests.length = 100;
    addXp(d, 15);
    log(d, `${title}: ${score}/${total}`);
  });
}

export function setPlacement(level: string) {
  store.update(d => { d.placement = { level, at: new Date().toISOString() }; });
}

export function markDone(id: string, title: string, pct: number) {
  store.update(d => {
    d.done[id] = Math.max(pct, d.done[id] ?? 0);
    addXp(d, 5);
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
    const due = new Date();
    due.setDate(due.getDate() + BOX_DAYS[w.box]);
    w.due = today(due);
    addXp(d, ok ? 1 : 0, 1);
  });
}

/** Слово вважається вивченим, коли воно в 3-й коробці або вище (пройшло ≥3 успішні повторення). */
export const isLearned = (box: number) => box >= 3;

export function setSettings(p: Partial<Settings>) {
  store.update(d => { d.settings = { ...d.settings, ...p }; });
}
