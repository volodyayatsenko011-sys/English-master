// ===== Ігровий стан: енергія, завершення спроб, тижневі виклики =====
import { store, addXp, finishLesson, finishTest, today, type UserData, type GameState } from '../lib/store';
import { weekStart } from '../lib/league';
import { t } from '../i18n';
import { starsFor, type JNode } from './journey';

export const MAX_HEARTS = 5;
export const HEART_MS = 30 * 60 * 1000; // одна енергія відновлюється за 30 хвилин

const fresh = (): GameState => ({ nodes: {}, hearts: MAX_HEARTS, heartsAt: new Date().toISOString(), runs: [] });
export const game = (d: UserData) => d.game ?? fresh();

/** Поточна енергія з урахуванням відновлення з часом. */
export function hearts(d: UserData, now = Date.now()) {
  const g = game(d);
  if (g.hearts >= MAX_HEARTS) return { n: MAX_HEARTS, nextIn: 0 };
  const since = now - new Date(g.heartsAt || 0).getTime();
  const add = Math.floor(since / HEART_MS);
  const n = Math.min(MAX_HEARTS, g.hearts + add);
  return { n, nextIn: n >= MAX_HEARTS ? 0 : HEART_MS - (since % HEART_MS) };
}

function setHearts(d: UserData, n: number) {
  const g = d.game ?? (d.game = fresh());
  const cur = hearts(d);
  // зберігаємо «залишок» таймера відновлення
  const keep = cur.n >= MAX_HEARTS ? 0 : HEART_MS - cur.nextIn;
  g.hearts = Math.max(0, Math.min(MAX_HEARTS, n));
  g.heartsAt = new Date(Date.now() - (g.hearts >= MAX_HEARTS ? 0 : keep)).toISOString();
}

/** Помилка в уроці/босі коштує одну енергію. Повертає залишок. */
export function loseHeart(): number {
  let left = 0;
  store.update(d => { const h = hearts(d).n; setHearts(d, h - 1); left = Math.max(0, h - 1); });
  return left;
}

export interface RunResult { correct: number; total: number; mistakes: number; outOfHearts: boolean }

/**
 * Завершення спроби. Ідемпотентне: та сама спроба (runId) не може дати нагороду двічі —
 * навіть при подвійному натисканні, повторному рендері чи синхронізації з іншого пристрою.
 * XP: 2 за кожну правильну відповідь нараховується одразу під час уроку (recordAnswer), тут — бонус за завершення.
 */
export function finishRun(runId: string, node: JNode, title: string, r: RunResult): { stars: number; bonus: number; passed: boolean; duplicate: boolean } {
  const acc = r.total ? r.correct / r.total : 0;
  const need = node.kind === 'boss' ? 0.8 : 0.7;
  const passed = !r.outOfHearts && acc >= need;
  const stars = passed ? starsFor(acc) || 1 : 0;
  let duplicate = false, bonus = 0;
  store.update(d => {
    const g = d.game ?? (d.game = fresh());
    if (g.runs.includes(runId)) { duplicate = true; return; }
    g.runs = [...g.runs, runId].slice(-200);
    if (passed) {
      const o = g.nodes[node.id];
      g.nodes[node.id] = { stars: Math.max(o?.stars ?? 0, stars), best: Math.max(o?.best ?? 0, Math.round(acc * 100)), at: new Date().toISOString(), runs: (o?.runs ?? 0) + 1 };
      if (stars === 3) addXp(d, 0, 0, { perfect: 1 });
      if (node.kind === 'review') { addXp(d, 5, 0, { review: 1 }); setHearts(d, hearts(d).n + 1); bonus = 5; }
    }
  });
  if (duplicate) return { stars, bonus: 0, passed, duplicate };
  // Зарахування в наявну систему (історія, лічильники місій, XP): урок → finishLesson (+10 XP), бос → finishTest (+15 XP)
  if (r.outOfHearts) return { stars, bonus, passed, duplicate };
  if (node.kind === 'lesson' && node.lesson) { finishLesson(node.lesson.id, title, r.correct, r.total); bonus += 10; }
  if (node.kind === 'boss') { finishTest(`module-${node.unit}`, title, r.correct, r.total); bonus += 15; if (passed) store.update(d => addXp(d, 0, 0, { boss: 1 })); }
  return { stars, bonus, passed, duplicate };
}

// ---------------- Тижневі виклики й скриня ----------------
export interface Weekly { id: string; title: string; desc: string; goal: number; xp: number; value: number }

export function weekDays(d: UserData) {
  const start = weekStart();
  return Object.entries(d.days).filter(([k]) => k >= start).map(([, v]) => v);
}

export function weeklies(d: UserData): Weekly[] {
  const days = weekDays(d);
  const sum = (f: (x: typeof days[number]) => number) => days.reduce((a, x) => a + f(x), 0);
  return [
    { id: 'w-xp', title: t('gm.week_xp'), desc: t('gm.week_xp_desc', { n: 300 }), goal: 300, xp: 40, value: sum(x => x.xp) },
    { id: 'w-lessons', title: t('gm.week_lessons'), desc: t('gm.week_lessons_desc', { n: 5 }), goal: 5, xp: 50, value: sum(x => x.lessons ?? 0) },
    { id: 'w-perfect', title: t('gm.week_perfect'), desc: t('gm.week_perfect_desc', { n: 2 }), goal: 2, xp: 60, value: sum(x => x.perfect ?? 0) },
  ];
}

const weekKey = () => `week:${weekStart()}`;
export const weekClaims = (d: UserData) => d.claims?.[weekKey()] ?? [];

/** Забрати нагороду тижневого виклику — лише якщо він справді виконаний і ще не забраний. */
export function claimWeekly(id: string) {
  store.update(d => {
    const w = weeklies(d).find(x => x.id === id);
    const got = weekClaims(d);
    if (!w || w.value < w.goal || got.includes(id)) return;
    d.claims = { ...(d.claims ?? {}), [weekKey()]: [...got, id] };
    addXp(d, w.xp);
    d.history.unshift({ at: new Date().toISOString(), text: t('gm.week_claimed', { title: w.title, xp: w.xp }) });
  });
}

export const CHEST_XP = 100;
export const chestReady = (d: UserData) => weeklies(d).every(w => weekClaims(d).includes(w.id)) && !weekClaims(d).includes('chest');
export function openChest(): boolean {
  let ok = false;
  store.update(d => {
    if (!chestReady(d)) return;
    d.claims = { ...(d.claims ?? {}), [weekKey()]: [...weekClaims(d), 'chest'] };
    addXp(d, CHEST_XP);
    d.history.unshift({ at: new Date().toISOString(), text: t('gm.chest_opened', { xp: CHEST_XP }) });
    ok = true;
  });
  return ok;
}

export const todayXp = (d: UserData) => d.days[today()]?.xp ?? 0;
