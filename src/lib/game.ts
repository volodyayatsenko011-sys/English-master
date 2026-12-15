// ===== Ігрова прогресія: рівні, щоденні місії, трофеї =====
// Усе обчислюється зі справжніх даних користувача (UserData). Нічого не вигадується.
import type { UserData, Day } from './store';
import { today, isLearned } from './store';
import { LESSONS } from '../data/course';
import { GRAMMAR } from '../data/grammar';
import { streak, totalXp, lessonPassed } from './progress';

// ---------------- Рівень гравця ----------------
/** XP, потрібний для переходу з рівня L на L+1: 100, 150, 200, … */
export const xpToNext = (level: number) => 100 + 50 * (level - 1);

export function levelInfo(xp: number) {
  let level = 1, rest = xp;
  while (rest >= xpToNext(level)) { rest -= xpToNext(level); level++; }
  const need = xpToNext(level);
  return { level, into: rest, need, pct: Math.round((rest / need) * 100) };
}

export const LEVEL_TITLES: [number, string][] = [[1, 'Новачок'], [5, 'Учень'], [10, 'Знавець'], [15, 'Експерт'], [20, 'Майстер'], [30, 'Гросмейстер'], [40, 'Легенда']];
export const levelTitle = (lvl: number) => [...LEVEL_TITLES].reverse().find(([l]) => lvl >= l)![1];

// ---------------- Щоденні місії ----------------
export interface Mission { id: string; title: string; desc: string; goal: number; xp: number; value: (d: Day, u: UserData) => number }

const POOL: Mission[] = [
  { id: 'answers', title: 'Розминка', desc: 'Дай 20 відповідей у будь-яких вправах', goal: 20, xp: 20, value: d => d.ex },
  { id: 'correct', title: 'Снайпер', desc: 'Дай 15 правильних відповідей', goal: 15, xp: 25, value: d => d.ok ?? 0 },
  { id: 'lesson', title: 'Місія кампанії', desc: 'Пройди 1 урок', goal: 1, xp: 25, value: d => d.lessons ?? 0 },
  { id: 'reviews', title: 'Колекціонер', desc: 'Повтори 10 слів зі свого словника', goal: 10, xp: 20, value: d => d.reviews ?? 0 },
  { id: 'goal', title: 'Денна норма', desc: 'Виконай щоденну ціль XP', goal: 1, xp: 15, value: (d, u) => (d.xp >= u.settings.dailyGoal ? 1 : 0) },
  { id: 'ranked', title: 'Арена', desc: 'Зіграй 1 рейтинговий матч', goal: 1, xp: 30, value: d => d.matches ?? 0 },
  { id: 'sets', title: 'Тренування навичок', desc: 'Заверши 2 набори вправ', goal: 2, xp: 20, value: d => d.sets ?? 0 },
  { id: 'xp100', title: 'Марафон', desc: 'Набери 100 XP за день', goal: 100, xp: 30, value: d => d.xp },
];

/** 4 місії на день: «Розминка» завжди + 3 інші, однакові протягом дня. */
export function dailyMissions(date = today()): Mission[] {
  let seed = [...date].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
  const rest = POOL.slice(1);
  const out = [POOL[0]];
  while (out.length < 4) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const m = rest.splice(seed % rest.length, 1)[0];
    out.push(m);
  }
  return out;
}

export function missionState(u: UserData, m: Mission) {
  const k = today();
  const day: Day = u.days[k] ?? { xp: 0, ex: 0 };
  const v = Math.min(m.goal, m.value(day, u));
  return { value: v, done: v >= m.goal, claimed: (u.claims?.[k] ?? []).includes(m.id) };
}

// ---------------- Трофеї ----------------
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';
export const RARITY: Record<Rarity, { name: string; color: string }> = {
  common: { name: 'Звичайний', color: '#B9B9B9' },
  rare: { name: 'Рідкісний', color: '#6EC1FF' },
  epic: { name: 'Епічний', color: '#C084FC' },
  legendary: { name: 'Легендарний', color: '#F5D77A' },
};
export interface Trophy { id: string; title: string; desc: string; rarity: Rarity; icon: string; progress: (u: UserData) => [number, number] }

const sum = (u: UserData, f: keyof Day) => Object.values(u.days).reduce((a, d) => a + ((d[f] as number | undefined) ?? 0), 0);
const learned = (u: UserData) => Object.values(u.words).filter(w => isLearned(w.box)).length;
const passed = (u: UserData, level?: string) => LESSONS.filter(l => (!level || l.level === level) && lessonPassed(u, l.id)).length;
const total = (level: string) => LESSONS.filter(l => l.level === level).length;
const claimsTotal = (u: UserData) => Object.values(u.claims ?? {}).reduce((a, l) => a + l.length, 0);
const level = (u: UserData) => levelInfo(totalXp(u)).level;

export const TROPHIES: Trophy[] = [
  { id: 'first-steps', title: 'Перші кроки', desc: 'Пройди перший урок', rarity: 'common', icon: '◆', progress: u => [passed(u), 1] },
  { id: 'a0-clear', title: 'Етап A0 пройдено', desc: 'Пройди всі уроки рівня A0', rarity: 'rare', icon: 'A0', progress: u => [passed(u, 'A0'), total('A0')] },
  { id: 'a1-clear', title: 'Етап A1 пройдено', desc: 'Пройди всі уроки рівня A1', rarity: 'epic', icon: 'A1', progress: u => [passed(u, 'A1'), total('A1')] },
  { id: 'streak-3', title: 'У ритмі', desc: 'Серія 3 дні поспіль', rarity: 'common', icon: '3', progress: u => [streak(u), 3] },
  { id: 'streak-7', title: 'Тиждень вогню', desc: 'Серія 7 днів поспіль', rarity: 'rare', icon: '7', progress: u => [streak(u), 7] },
  { id: 'streak-30', title: 'Незламний', desc: 'Серія 30 днів поспіль', rarity: 'legendary', icon: '30', progress: u => [streak(u), 30] },
  { id: 'words-10', title: 'Колекціонер слів', desc: 'Вивчи 10 слів', rarity: 'common', icon: 'W', progress: u => [learned(u), 10] },
  { id: 'words-50', title: 'Скарбниця слів', desc: 'Вивчи 50 слів', rarity: 'rare', icon: 'W+', progress: u => [learned(u), 50] },
  { id: 'words-150', title: 'Живий словник', desc: 'Вивчи 150 слів', rarity: 'epic', icon: 'W★', progress: u => [learned(u), 150] },
  { id: 'xp-500', title: 'Набирає обертів', desc: 'Набери 500 XP', rarity: 'common', icon: 'XP', progress: u => [totalXp(u), 500] },
  { id: 'xp-3000', title: 'Важковаговик', desc: 'Набери 3000 XP', rarity: 'rare', icon: 'XP', progress: u => [totalXp(u), 3000] },
  { id: 'xp-10000', title: 'Титан навчання', desc: 'Набери 10 000 XP', rarity: 'legendary', icon: 'XP', progress: u => [totalXp(u), 10000] },
  { id: 'level-5', title: 'Рівень 5', desc: 'Досягни 5 рівня гравця', rarity: 'common', icon: '5', progress: u => [level(u), 5] },
  { id: 'level-10', title: 'Рівень 10', desc: 'Досягни 10 рівня гравця', rarity: 'rare', icon: '10', progress: u => [level(u), 10] },
  { id: 'level-20', title: 'Рівень 20', desc: 'Досягни 20 рівня гравця', rarity: 'epic', icon: '20', progress: u => [level(u), 20] },
  { id: 'sharpshooter', title: 'Влучний', desc: 'Дай 500 правильних відповідей', rarity: 'rare', icon: '◎', progress: u => [sum(u, 'ok'), 500] },
  { id: 'perfect', title: 'Бездоганно', desc: 'Склади тест без жодної помилки', rarity: 'rare', icon: '✓', progress: u => [u.tests.some(t => t.total > 0 && t.score === t.total) ? 1 : 0, 1] },
  { id: 'placement', title: 'Розвідка', desc: 'Пройди тест визначення рівня', rarity: 'common', icon: '?', progress: u => [u.placement ? 1 : 0, 1] },
  { id: 'skill-tree', title: 'Дерево навичок', desc: 'Пройди вправи всіх тем граматики на 70%+', rarity: 'epic', icon: '⌘', progress: u => [GRAMMAR.filter(t => (u.done[`g-${t.id}`] ?? 0) >= 70).length, GRAMMAR.length] },
  { id: 'arena-1', title: 'Перша перемога', desc: 'Виграй рейтинговий матч', rarity: 'rare', icon: '⚔', progress: u => [sum(u, 'wins'), 1] },
  { id: 'arena-25', title: 'Гладіатор', desc: 'Виграй 25 рейтингових матчів', rarity: 'epic', icon: '⚔', progress: u => [sum(u, 'wins'), 25] },
  { id: 'missions-10', title: 'Мисливець за місіями', desc: 'Виконай 10 щоденних місій', rarity: 'rare', icon: '!', progress: u => [claimsTotal(u), 10] },
  { id: 'missions-100', title: 'Ветеран місій', desc: 'Виконай 100 щоденних місій', rarity: 'legendary', icon: '!!', progress: u => [claimsTotal(u), 100] },
];

export const trophyDone = (u: UserData, t: Trophy) => { const [v, g] = t.progress(u); return v >= g; };
