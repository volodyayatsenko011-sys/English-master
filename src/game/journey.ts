// ===== Карта навчального шляху: світи → розділи → вузли (уроки, повторення, бос) =====
// Структура будується з наявного змісту (src/data/course), тож новий модуль у даних
// автоматично з'являється на карті. Світи без змісту показуються лише як план (заблоковані).
import { LESSONS, MODULES, ROADMAP } from '../data/course';
import type { Level, Module, Lesson } from '../types';
import type { UserData } from '../lib/store';
import { lessonPassed } from '../lib/progress';

export type NodeKind = 'lesson' | 'review' | 'boss';
export interface JNode { id: string; kind: NodeKind; unit: string; lesson?: Lesson; index: number }
export interface JUnit { module: Module; nodes: JNode[]; n: number }
export interface JWorld { id: string; level: Level; n: number; units: JUnit[]; planned: string[] }

const LEVELS: Level[] = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const WORLDS: JWorld[] = LEVELS.map((level, wi) => {
  const units = MODULES.filter(m => m.level === level).map((m, ui) => {
    const lessons = LESSONS.filter(l => l.module === m.id);
    const nodes: JNode[] = [
      ...lessons.map((l, i) => ({ id: `lesson:${l.id}`, kind: 'lesson' as const, unit: m.id, lesson: l, index: i })),
      { id: `review:${m.id}`, kind: 'review', unit: m.id, index: lessons.length },
      { id: `boss:${m.id}`, kind: 'boss', unit: m.id, index: lessons.length + 1 },
    ];
    return { module: m, nodes, n: ui + 1 };
  });
  return { id: `w${wi + 1}`, level, n: wi + 1, units, planned: units.length ? [] : (ROADMAP as Record<string, string[]>)[level] ?? [] };
});

/** Усі вузли по порядку проходження. */
export const PATH: JNode[] = WORLDS.flatMap(w => w.units.flatMap(u => u.nodes));
export const nodeById = (id: string) => PATH.find(n => n.id === id);
export const unitOf = (id: string) => WORLDS.flatMap(w => w.units).find(u => u.module.id === id);
export const worldOfUnit = (unit: string) => WORLDS.find(w => w.units.some(u => u.module.id === unit))!;

export interface NodeResult { stars: number; best: number; at: string; runs: number }
export const nodeResult = (d: UserData, id: string): NodeResult | undefined => d.game?.nodes?.[id];

/** Вузол пройдено: є результат гри, або урок уже зараховано раніше (сумісність зі старим прогресом). */
export function isDone(d: UserData, n: JNode): boolean {
  if (nodeResult(d, n.id)) return true;
  if (n.kind === 'lesson' && n.lesson) return lessonPassed(d, n.lesson.id);
  if (n.kind === 'boss') return (d.tests ?? []).some(x => x.id === `module-${n.unit}` && x.total > 0 && x.score / x.total >= 0.8);
  return false;
}

/** Зірки вузла: з гри, а для старих уроків — з найкращого результату уроку. */
export function starsOf(d: UserData, n: JNode): number {
  const r = nodeResult(d, n.id);
  if (r) return r.stars;
  if (n.kind === 'lesson' && n.lesson) { const l = d.lessons[n.lesson.id]; if (l && l.total) return starsFor(l.score / l.total); }
  return 0;
}
export const starsFor = (acc: number) => (acc >= 1 ? 3 : acc >= 0.85 ? 2 : acc >= 0.7 ? 1 : 0);

/** Відкритий: перший вузол, уже пройдений, або попередній пройдено. */
export function isOpen(d: UserData, n: JNode): boolean {
  const i = PATH.indexOf(n);
  if (i <= 0 || isDone(d, n)) return true;
  return isDone(d, PATH[i - 1]);
}

/** Наступний вузол для кнопки «Продовжити». */
export const nextNode = (d: UserData): JNode | undefined => PATH.find(n => isOpen(d, n) && !isDone(d, n));

export function unitMastery(d: UserData, u: JUnit) {
  const max = u.nodes.length * 3;
  const got = u.nodes.reduce((a, n) => a + starsOf(d, n), 0);
  return { got, max, pct: Math.round((got / max) * 100), done: u.nodes.filter(n => isDone(d, n)).length };
}
