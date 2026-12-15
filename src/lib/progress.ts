// ===== Обчислення статистики й рекомендацій зі справжніх даних користувача =====
import type { UserData } from './store';
import { isLearned, today } from './store';
import { LESSONS } from '../data/course';
import { GRAMMAR, topicById } from '../data/grammar';
import type { Level, Lesson } from '../types';

export const PASS = 0.7; // урок зараховано, якщо ≥70%

export const lessonPassed = (d: UserData, id: string) => {
  const r = d.lessons[id];
  return !!r && r.score / r.total >= PASS;
};

export function courseStats(d: UserData) {
  const passed = LESSONS.filter(l => lessonPassed(d, l.id)).length;
  return { passed, total: LESSONS.length, pct: Math.round((passed / LESSONS.length) * 100) };
}

export function levelStats(d: UserData, level: Level) {
  const ls = LESSONS.filter(l => l.level === level);
  const passed = ls.filter(l => lessonPassed(d, l.id)).length;
  return { passed, total: ls.length, pct: ls.length ? Math.round((passed / ls.length) * 100) : 0 };
}

/** Поточний рівень: найвищий рівень, де пройдено всі уроки, або результат тесту визначення рівня. */
export function currentLevel(d: UserData): string {
  const order: Level[] = ['A0', 'A1'];
  let lvl = d.placement?.level ?? 'A0';
  for (const l of order) {
    const s = levelStats(d, l);
    if (s.total && s.passed === s.total) {
      const next = l === 'A0' ? 'A1' : 'A2';
      if (rank(next) > rank(lvl)) lvl = next;
    }
  }
  return lvl;
}
const rank = (l: string) => ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'].indexOf(l);

export function nextLessons(d: UserData, n = 3): Lesson[] {
  const lvl = currentLevel(d);
  const start = rank(lvl) <= 1 ? LESSONS.findIndex(l => rank(l.level) >= rank(lvl)) : 0;
  const pool = [...LESSONS.slice(Math.max(0, start)), ...LESSONS.slice(0, Math.max(0, start))];
  return pool.filter(l => !lessonPassed(d, l.id)).slice(0, n);
}

/** Слабкі теми: точність < 70% при мінімум 3 відповідях. */
export function weakTopics(d: UserData) {
  return Object.entries(d.topics)
    .map(([id, s]) => ({ id, topic: topicById(id), acc: s.right / (s.right + s.wrong), n: s.right + s.wrong }))
    .filter(t => t.topic && t.n >= 3 && t.acc < 0.7)
    .sort((a, b) => a.acc - b.acc);
}

export function topicAccuracy(d: UserData, id: string) {
  const s = d.topics[id];
  return s && s.right + s.wrong > 0 ? Math.round((s.right / (s.right + s.wrong)) * 100) : null;
}

export function streak(d: UserData) {
  let n = 0;
  const day = new Date();
  if (!d.days[today(day)]) day.setDate(day.getDate() - 1); // сьогодні ще не займався — рахуємо до вчора
  while (d.days[today(day)]?.ex || d.days[today(day)]?.xp) { n++; day.setDate(day.getDate() - 1); }
  return n;
}

export function wordStats(d: UserData) {
  const all = Object.values(d.words);
  const due = Object.entries(d.words).filter(([, w]) => w.due <= today()).map(([id]) => id);
  return { saved: all.length, learned: all.filter(w => isLearned(w.box)).length, due };
}

export const totalXp = (d: UserData) => Object.values(d.days).reduce((a, x) => a + x.xp, 0);
export const totalEx = (d: UserData) => Object.values(d.days).reduce((a, x) => a + x.ex, 0);

export const grammarCount = () => GRAMMAR.length;
